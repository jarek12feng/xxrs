// @vitest-environment happy-dom
import { createApp, h, nextTick } from "vue";
import { afterEach, it, expect, vi } from "vitest";
import RiverSnowFlight from "../src/wayfaring/RiverSnowFlight.vue";
import { flightFrame, hasRiverSnowFlight } from "../src/wayfaring/flight-scene";
import { journeyCheckpoint } from "../tools/foundation-journey-checkpoint";
const game = journeyCheckpoint();
let cleanup = () => {};
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});
async function mount(reduced = false) {
  const callbacks = new Map<number, FrameRequestCallback>();
  let serial = 0,
    now = 0;
  vi.spyOn(performance, "now").mockImplementation(() => now);
  vi.stubGlobal("requestAnimationFrame", (cb: FrameRequestCallback) => {
    callbacks.set(++serial, cb);
    return serial;
  });
  vi.stubGlobal("cancelAnimationFrame", (id: number) => callbacks.delete(id));
  vi.stubGlobal(
    "Image",
    class {
      onload?: () => void;
      set src(_: string) {
        queueMicrotask(() => this.onload?.());
      }
    },
  );
  const media = {
    matches: reduced,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  };
  vi.spyOn(window, "matchMedia").mockReturnValue(
    media as unknown as MediaQueryList,
  );
  const close = vi.fn(),
    host = document.createElement("div");
  const app = createApp({
    render: () =>
      h(RiverSnowFlight, {
        game,
        to: "snow",
        fromName: "晴川药庄",
        toName: "雪线旧门",
        onClose: close,
      }),
  });
  app.mount(host);
  cleanup = () => app.unmount();
  await new Promise((resolve) => setTimeout(resolve, 0));
  const tick = async (time: number) => {
    now = time;
    const list = [...callbacks.values()];
    callbacks.clear();
    list.forEach((cb) => cb(time));
    await nextTick();
  };
  const click = async (text: string) => {
    const button = [...host.querySelectorAll("button")].find(
      (b) => b.textContent === text,
    );
    expect(button).toBeTruthy();
    button!.click();
    await nextTick();
  };
  return { host, close, callbacks, tick, click };
}
it("只匹配河谷雪线御剑往返，四阶段抵达时落稳且不残留云幕", () => {
  expect(hasRiverSnowFlight("estate", "snow", "flight")).toBe(true);
  expect(hasRiverSnowFlight("snow", "estate", "flight")).toBe(true);
  expect(hasRiverSnowFlight("estate", "snow", "land")).toBe(false);
  expect(hasRiverSnowFlight("home", "snow", "flight")).toBe(false);
  expect([0, 0.3, 0.7, 0.9, 1].map((p) => flightFrame(p).phase)).toEqual([
    "takeoff",
    "cruise",
    "approach",
    "landing",
    "arrived",
  ]);
  expect(flightFrame(1)).toMatchObject({
    destination: 1,
    departure: 0,
    landed: 1,
    y: 78,
  });
});
it("完整飞行、暂停、后台恢复与略过均不改变领域状态，退出仅一次UI通知", async () => {
  const before = JSON.stringify(game),
    s = await mount();
  await s.tick(2700);
  expect(s.host.querySelector("section")?.dataset.phase).toBe("cruise");
  expect(s.host.querySelector(".caption-left")).toBeNull();
  await s.click("暂停");
  const style = s.host.querySelector(".flight-rider")?.getAttribute("style");
  await s.tick(6000);
  expect(s.host.querySelector(".flight-rider")?.getAttribute("style")).toBe(
    style,
  );
  await s.click("继续飞行");
  vi.spyOn(document, "hidden", "get").mockReturnValue(true);
  document.dispatchEvent(new Event("visibilitychange"));
  await s.tick(20000);
  expect(s.host.querySelector("section")?.dataset.phase).toBe("cruise");
  vi.spyOn(document, "hidden", "get").mockReturnValue(false);
  document.dispatchEvent(new Event("visibilitychange"));
  await s.tick(23900);
  expect(s.host.querySelector("section")?.dataset.phase).toBe("approach");
  await s.tick(25300);
  expect(s.host.querySelector("section")?.dataset.phase).toBe("landing");
  expect(s.host.querySelector(".caption-left")).not.toBeNull();
  await s.tick(29000);
  expect(s.host.querySelector("section")?.dataset.phase).toBe("arrived");
  expect(s.callbacks.size).toBe(0);
  expect(s.host.textContent).not.toContain("步入雪线旧门");
  expect(s.close).toHaveBeenCalledOnce();
  expect(JSON.stringify(game)).toBe(before);
});
it("减少动态直接显示终点；卸载后迟到帧不推进", async () => {
  const s = await mount(true);
  expect(s.close).toHaveBeenCalledOnce();
  expect(s.host.querySelector("section")?.dataset.phase).toBe("arrived");
  expect(s.callbacks.size).toBe(0);
  cleanup();
  const moving = await mount();
  const late = [...moving.callbacks.values()][0]!;
  cleanup();
  cleanup = () => {};
  late(10000);
  expect(moving.callbacks.size).toBe(0);
  expect(moving.close).not.toHaveBeenCalled();
});

it("三境飞行素材保持对应衣装，非专用人物不借用男主素材", async () => {
  const { heroFlightAppearance } = await import("../src/presentation/art");
  expect(
    ["hero-male", "hero-male-golden", "hero-male-nascent"].map(
      (id) =>
        heroFlightAppearance(id as Parameters<typeof heroFlightAppearance>[0])
          .kind,
    ),
  ).toEqual(["foundation", "golden", "nascent"]);
  expect(heroFlightAppearance("hero-female").dedicated).toBe(false);
});

it("收势提前渐变，落地位置精确对齐现场且最后一帧不跳跃", () => {
  const foot = {x:24,y:88};
  expect(flightFrame(.94, foot).landed).toBeGreaterThan(.5);
  expect(flightFrame(.94, foot).landed).toBeLessThan(1);
  expect(flightFrame(1, foot)).toMatchObject({...foot,landed:1,grounded:1});
  expect(Math.abs(flightFrame(.999, foot).x-foot.x)).toBeLessThan(.01);
  expect(Math.abs(flightFrame(.999, foot).y-foot.y)).toBeLessThan(.01);
});
