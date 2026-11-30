// @vitest-environment happy-dom
import { createApp, h, nextTick } from "vue";
import { afterEach, expect, it, vi } from "vitest";
import TravelJourneyScene from "../src/wayfaring/TravelJourneyScene.vue";
import { provideFlightAudio } from "../src/wayfaring/flight-audio";
import { travelScenery } from "../src/wayfaring/travel-scenery";
import { journeyCheckpoint } from "../tools/foundation-journey-checkpoint";
const game = journeyCheckpoint();
let cleanup = () => {};
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});
async function mount(
  mode: "walk" | "flight" | "sail",
  startProgress = 0,
  reduced = false,
) {
  let serial = 0,
    now = 0;
  const callbacks = new Map<number, FrameRequestCallback>();
  vi.spyOn(performance, "now").mockImplementation(() => now);
  vi.stubGlobal("requestAnimationFrame", (cb: FrameRequestCallback) => {
    callbacks.set(++serial, cb);
    return serial;
  });
  vi.stubGlobal("cancelAnimationFrame", (id: number) => callbacks.delete(id));
  vi.stubGlobal(
    "Image",
    class {
      onload: (() => void) | null = null;
      onerror: (() => void) | null = null;
      set src(_: string) {
        queueMicrotask(() => this.onload?.());
      }
    },
  );
  vi.spyOn(window, "matchMedia").mockReturnValue({
    matches: reduced,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  } as unknown as MediaQueryList);
  const host = document.createElement("div"),
    finished = vi.fn(),
    close = vi.fn(),
    cue = vi.fn(),
    stop = vi.fn();
  let onStage!: ReturnType<typeof provideFlightAudio>;
  const scenery = {
    ...travelScenery({ domain: "inland", from: "estate", to: "snow", mode }),
    duration: 2000,
  };
  const app = createApp({
    setup() {
      onStage = provideFlightAudio(cue, stop);
      return () => h(TravelJourneyScene, {
        game,
        scenery,
        routePoints: [{ x: 10, y: 50, name: '药庄' }, { x: 30, y: 50, name: '河口' }, { x: 30, y: 10, name: '雪线' }],
        startProgress,
        fromName: "药庄",
        toName: "雪线",
        onFinished: finished,
        onClose: close,
      });
    },
  });
  app.mount(host);
  cleanup = () => app.unmount();
  await new Promise((r) => setTimeout(r, 0));
  const tick = async (t: number) => {
    now = t;
    const list = [...callbacks.values()];
    callbacks.clear();
    list.forEach((cb) => cb(t));
    await nextTick();
  };
  const click = async (label: string) => {
    const b = [...host.querySelectorAll("button")].find(
      (b) => b.textContent === label,
    );
    expect(b).toBeTruthy();
    b!.click();
    await nextTick();
  };
  return { host, finished, close, tick, click, callbacks, cue, stop, onStage };
}
it("步行使用对应行走图集且落地停止；只通知表现完成不改游戏", async () => {
  const before = JSON.stringify(game),
    s = await mount("walk");
  expect(
    s.host.querySelector(".journey-walker image")?.getAttribute("href"),
  ).toContain("foundation-walk");
  expect(s.host.querySelector(".flight-sword")).toBeNull();
  expect(s.host.querySelector(".journey-vessel")).toBeNull();
  expect(s.host.querySelector('.journey-inset')).toBeNull();
  await s.tick(600);
  const pose = s.host.querySelector(".journey-walker")?.getAttribute("viewBox");
  await s.click("暂停");
  await s.tick(1500);
  expect(s.host.querySelector(".journey-walker")?.getAttribute("viewBox")).toBe(
    pose,
  );
  await s.click("继续行旅");
  await s.tick(2900);
  expect(s.finished).toHaveBeenCalledOnce();
  expect(s.callbacks.size).toBe(0);
  expect(s.cue).not.toHaveBeenCalled();
  expect(s.onStage.value).toBe(false);
  expect(s.host.querySelector(".journey-walker image")).toBeNull();
  expect(JSON.stringify(game)).toBe(before);
  expect(s.close).not.toHaveBeenCalled();
});
it("乘舟人物位于船中，略过保留目的地，完成不重复通知", async () => {
  const s = await mount("sail");
  expect(
    s.host.querySelector(".journey-vessel .vessel-passenger"),
  ).toBeTruthy();
  expect(s.host.querySelector(".vessel-hull")).toBeTruthy();
  const marker = s.host.querySelector('.locator')!;
  const position = () => [marker.getAttribute('cx'), marker.getAttribute('cy')];
  const first = position();
  await s.tick(900);
  expect(position()).not.toEqual(first);
  await s.click('暂停');
  const stopped = position();
  await s.tick(1400);
  expect(position()).toEqual(stopped);
  expect(s.host.querySelector(".flight-sword")).toBeNull();
  await s.click("继续行旅");
  await s.tick(10000);
  const last = s.host.querySelectorAll('.journey-inset circle:not(.locator)')[2]!;
  expect(position()).toEqual([last.getAttribute('cx'), last.getAttribute('cy')]);
  await s.tick(10000);
  expect(s.finished).toHaveBeenCalledOnce();
  expect(s.host.querySelector("section")?.dataset.phase).toBe("arrived");
  expect(s.close).not.toHaveBeenCalled();
  await s.click("步入雪线");
  expect(s.close).toHaveBeenCalledOnce();
});
it("恢复剩余行程缩短表现但从起行开始，减少动态只发一次完成", async () => {
  const s = await mount("flight", 0.5);
  expect(s.host.querySelector("section")?.dataset.phase).toBe("takeoff");
  await s.tick(1000);
  expect(s.finished).toHaveBeenCalledOnce();
  cleanup();
  const r = await mount("flight", 0, true);
  expect(r.finished).toHaveBeenCalledOnce();
  expect(r.callbacks.size).toBe(0);
  expect(r.cue).not.toHaveBeenCalled();
  await r.tick(2000);
  expect(r.finished).toHaveBeenCalledOnce();
});

it("御剑音效跟随动作，暂停不重播起飞，进场后结束飞行声场", async () => {
  const s = await mount("flight");
  expect(s.onStage.value).toBe(true);
  expect(s.cue.mock.calls).toEqual([["sword-lift"]]);
  await s.tick(500);
  await s.click("暂停");
  expect(s.stop).toHaveBeenCalledOnce();
  await s.tick(1000);
  await s.click("继续飞行");
  expect(s.cue.mock.calls).toEqual([["sword-lift"]]);
  await s.tick(2600);
  expect(s.host.querySelector("section")?.dataset.phase).toBe("arrived");
  expect(s.cue.mock.calls).toEqual([["sword-lift"], ["sword-touchdown"]]);
  expect(s.onStage.value).toBe(true);
  cleanup();
  cleanup = () => {};
  expect(s.onStage.value).toBe(false);
  expect(s.stop).toHaveBeenCalledTimes(2);
});
