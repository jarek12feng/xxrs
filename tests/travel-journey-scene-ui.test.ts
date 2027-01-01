// @vitest-environment happy-dom
import { createApp, h, nextTick } from "vue";
import { afterEach, expect, it, vi } from "vitest";
import TravelJourneyScene from "../src/wayfaring/TravelJourneyScene.vue";
import { provideTravelAudio, travelSounds } from "../src/wayfaring/travel-audio";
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
  route: { domain: string; from: string; to: string; firstLandfall?: boolean } = { domain: "inland", from: "estate", to: "snow" },
  options: { realm?: typeof game.realm; failStride?: boolean; firstSwordFlight?: boolean; swordPractice?: boolean } = {},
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
      set src(url: string) {
        queueMicrotask(() => options.failStride && url.includes("-stride") ? this.onerror?.() : this.onload?.());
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
    stop = vi.fn(),
    cut = vi.fn();
  let onStage!: ReturnType<typeof provideTravelAudio>;
  const scenery = {
    ...travelScenery({ ...route, mode }),
    ...(mode === "walk" && { landing: { x: 22, y: 80 } }),
    duration: 2000,
  };
  const app = createApp({
    setup() {
      onStage = provideTravelAudio(cue, stop, () => ({ music: "foundation", ambient: "waterside" }), cut);
      return () => h(TravelJourneyScene, {
        firstSwordFlight: options.firstSwordFlight,
        swordPractice: options.swordPractice,
        game: options.realm === undefined ? game : { ...game, realm: options.realm },
        scenery,
        matchEntry: mode === "walk",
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
  return { host, finished, close, tick, click, callbacks, cue, stop, cut, onStage };
}
it("归山时船随石台显现淡出，随后由登岸人物接续", async () => {
  const s = await mount("sail", 0, false, { domain: "sea", from: "ferry", to: "home" });
  const vessel = () => Number(s.host.querySelector<HTMLElement>(".journey-vessel")!.style.opacity);
  await s.tick(1200);
  expect(vessel()).toBe(1);
  await s.tick(1540);
  expect(vessel()).toBeCloseTo(0.5);
  await s.tick(1780);
  expect(vessel()).toBe(0);
  await s.tick(1950);
  expect(s.host.querySelector(".voyage-landing")).not.toBeNull();
});
it("步行使用对应行走图集且落地停止；只通知表现完成不改游戏", async () => {
  const before = JSON.stringify(game),
    s = await mount("walk");
  expect(
    s.host.querySelector(".journey-walker image")?.getAttribute("href"),
  ).toContain("foundation-walk");
  expect(s.host.querySelector(".flight-sword")).toBeNull();
  expect(s.host.querySelector(".journey-vessel")).toBeNull();
  expect(s.host.querySelector('.journey-inset')).toBeNull();
  const path = () => s.host.querySelector<HTMLElement>(".flight-panorama")!;
  const walker = () => path().querySelector<HTMLElement>(".trail-actor");
  const start = parseFloat(walker()!.style.left);
  await s.tick(600);
  const mid = walker()!.style.left;
  const pan = path().style.transform;
  expect(parseFloat(mid)).toBeGreaterThan(start);
  const pose = s.host.querySelector(".journey-walker")?.getAttribute("viewBox");
  await s.click("暂停");
  await s.tick(1500);
  expect(walker()!.style.left).toBe(mid);
  expect(path().style.transform).toBe(pan);
  expect(s.host.querySelector(".journey-walker")?.getAttribute("viewBox")).toBe(
    pose,
  );
  await s.click("继续行旅");
  await s.tick(2400);
  expect(parseFloat(walker()!.style.left)).toBeGreaterThan(parseFloat(mid));
  expect(s.host.querySelector(".flight-grounded")).toBeNull();
  await s.tick(2700);
  expect(walker()).toBeNull();
  const arrival = s.host.querySelector<HTMLElement>(".flight-grounded")!;
  expect(arrival.style.getPropertyValue("--entry-x")).toBe("22%");
  expect(arrival.style.getPropertyValue("--entry-y")).toBe("80%");
  await s.tick(2900);
  expect(s.finished).toHaveBeenCalledOnce();
  expect(s.callbacks.size).toBe(0);
  expect(s.cue.mock.calls).toEqual([["trail-step"]]);
  expect(s.onStage.value).toMatchObject({ music: "foundation", ambient: "snow-wind", score: false });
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
  expect(s.host.textContent).not.toContain("步入雪线");
  expect(s.host.querySelector(".travel-playback-actions button")).toBeNull();
});
it("恢复余程从原进度继续，减少动态只发一次完成", async () => {
  const s = await mount("flight", 0.5, false, undefined, { firstSwordFlight: true });
  expect(s.onStage.value?.music).toBe("sword-road");
  expect(s.host.querySelector("section")?.dataset.phase).toBe("cruise");
  const travelled = s.host.querySelector('.journey-inset polyline[stroke="#edcd87"]');
  expect(Number(travelled?.getAttribute("stroke-dasharray")?.split(" ")[0])).toBeCloseTo(0.5, 1);
  expect(s.cue).not.toHaveBeenCalled();
  await s.tick(1000);
  expect(s.finished).toHaveBeenCalledOnce();
  cleanup();
  const arrived = await mount("sail", 1);
  expect(arrived.finished).toHaveBeenCalledOnce();
  expect(arrived.cue).not.toHaveBeenCalled();
  cleanup();
  const r = await mount("flight", 0, true, undefined, { firstSwordFlight: true });
  expect(r.finished).toHaveBeenCalledOnce();
  expect(r.callbacks.size).toBe(0);
  expect(r.cue).not.toHaveBeenCalled();
  expect(r.onStage.value).toBeUndefined();
  await r.tick(2000);
  expect(r.finished).toHaveBeenCalledOnce();
});

it("御剑配乐可暂停续播，飞行以轻风衬底，进场后结束声场", async () => {
  const s = await mount("flight");
  expect(s.onStage.value).toMatchObject({ music: travelSounds.sword.music, score: true, ambient: "mountain-wind", quietAmbience: true });
  await s.tick(500);
  await s.click("暂停");
  expect(s.stop).toHaveBeenCalledOnce();
  expect(s.onStage.value?.paused).toBe(true);
  await s.tick(1000);
  await s.click("继续飞行");
  expect(s.onStage.value?.paused).toBe(false);
  await s.tick(2600);
  expect(s.host.querySelector("section")?.dataset.phase).toBe("arrived");
  expect(s.cue).not.toHaveBeenCalled();
  expect(s.onStage.value).toMatchObject({ music: travelSounds.sword.music, landing: true });
  cleanup();
  cleanup = () => {};
  expect(s.onStage.value).toBeUndefined();
  expect(s.stop).toHaveBeenCalledTimes(2);
});

it.each([1, 2, 3] as const)("境界 %i 的旅行收乐跟随画面，暂停不提前收尾", async realm => {
  const s = await mount("flight", 0, false, undefined, { realm });
  const level = s.onStage.value!.scoreLevel!;
  await s.tick(1000);
  expect(level()).toBe(1);
  await s.tick(1800);
  const tail = level();
  expect(tail).toBeGreaterThan(0);
  expect(tail).toBeLessThan(realm === 1 ? .6 : .25);
  await s.click("暂停");
  await s.tick(2300);
  expect(level()).toBe(tail);
  await s.click("继续飞行");
  await s.tick(2600);
  expect(level()).toBe(0);
});
it("金丹穿云壁由配乐和轻风贯穿起落", async () => {
  const s = await mount("flight", 0, false, {domain: "golden", from: "home", to: "wall"}, { realm: 2 });
  expect(s.onStage.value).toMatchObject({ music: "grand-flight", ambient: "mountain-wind", quietAmbience: true });
  await s.tick(2000);
  expect(s.cue).not.toHaveBeenCalled();
  cleanup();
  const ordinary = await mount("flight", 0, false, undefined, { realm: 2 });
  expect(ordinary.onStage.value?.music).toBe("cloud-road");
});

it("初航船头绕礁，暂停不漂移，近岸收乐，登岸后移除前景", async () => {
  const s = await mount("sail", 0, false, { domain: "sea", from: "home", to: "ferry", firstLandfall: true });
  await s.tick(800);
  const reef = s.host.querySelector<HTMLElement>(".first-landfall .reef")!;
  const level = s.onStage.value?.scoreLevel!;
  expect(level()).toBe(1);
  const before = reef.style.transform;
  await s.click("暂停");
  await s.tick(1200);
  expect(reef.style.transform).toBe(before);
  await s.click("继续行旅");
  await s.tick(2000);
  expect(reef.style.transform).not.toBe(before);
  expect(level()).toBeLessThan(.5);
  await s.tick(2450);
  expect(s.host.querySelector(".first-landfall")).toBeNull();
  expect(s.host.querySelector(".voyage-landing")).not.toBeNull();
  expect(s.cue.mock.calls).toEqual([["boat-cast-off"], ["boat-dock"]]);
});

it("外海船先靠岸再下船，最终落点贴合古渡入口", async () => {
  const s = await mount("sail", 0, false, {domain: "sea", from: "home", to: "ferry"});
  expect(s.host.querySelector(".first-landfall")).toBeNull();
  expect(s.onStage.value).toMatchObject({ music: travelSounds.coast.music, ambient: "open-sea", quietAmbience: false });
  expect(s.cue.mock.calls).toEqual([["boat-cast-off"]]);
  expect(s.host.querySelector(".voyage-landing")).toBeNull();
  await s.tick(1740);
  expect(s.cue.mock.calls).toEqual([["boat-cast-off"], ["boat-dock"]]);
  expect(s.host.querySelector(".voyage-landing")).toBeNull();
  await s.tick(2000);
  const ashore = s.host.querySelector<HTMLElement>(".voyage-landing")!;
  expect([ashore.style.left, ashore.style.top]).toEqual(["24%", "87%"]);
  expect(s.cue.mock.calls).toEqual([["boat-cast-off"], ["boat-dock"]]);
});

it("正式首飞和试剑坡各有独立配乐", async () => {
  const first = await mount("flight", 0, false, undefined, { firstSwordFlight: true });
  expect(first.onStage.value).toMatchObject({ music: "grand-first-flight", ambient: "mountain-wind", quietAmbience: true });
  await first.tick(500);
  await first.click("跳过演出");
  cleanup();
  expect(first.cut.mock.calls).toEqual([["grand-first-flight"]]);
  expect(first.onStage.value).toBeUndefined();
  const lesson = await mount("flight", 0, false, undefined, { swordPractice: true });
  expect(lesson.onStage.value).toMatchObject({ music: "sword-lesson", score: true, ambient: "mountain-wind", quietAmbience: true });
  expect(lesson.cue).not.toHaveBeenCalled();
  window.dispatchEvent(new KeyboardEvent('keydown', {key:'Escape'}));
  await nextTick();
  expect(lesson.finished).toHaveBeenCalledOnce();
  expect(lesson.callbacks.size).toBe(0);
  expect(lesson.host.querySelector('.river-flight')?.getAttribute('data-phase')).toBe('arrived');
});

it("元婴踏虚以独立配乐和轻风播放，提前进入现场时收掉旅行配乐", async () => {
  const natural = await mount("flight", 0, false, undefined, { realm: 3 });
  expect(natural.onStage.value).toMatchObject({ music: "void-road", ambient: "mountain-wind", quietAmbience: true });
  await natural.tick(2000);
  expect(natural.cue).not.toHaveBeenCalled();
  cleanup();
  const skipped = await mount("flight", 0, false, undefined, { realm: 3 });
  await skipped.tick(500);
  await skipped.click("跳过演出");
  expect(skipped.close).toHaveBeenCalledOnce();
  cleanup();
  cleanup = () => {};
  expect(skipped.onStage.value).toBeUndefined();
  expect(skipped.cut.mock.calls).toEqual([["void-road"]]);
  expect(skipped.cue).not.toHaveBeenCalled();
});

it("元婴男主踏虚随行程换步，暂停保持姿态，落地收势", async () => {
  const s = await mount("flight", 0.25, false, undefined, { realm: 3 });
  const actor = s.host.querySelector<HTMLElement>(".void-stride")!;
  expect(actor?.style.backgroundImage).toContain("/art/hero-life/nascent-stride.webp");
  const first = actor.style.backgroundPosition;
  await s.tick(310);
  expect(actor.style.backgroundPosition).not.toBe(first);
  const pose = actor.style.cssText;
  await s.click("暂停");
  await s.tick(700);
  expect(actor.style.cssText).toBe(pose);
  await s.click("继续飞行");
  await s.tick(2500);
  expect(s.host.querySelector(".void-stride")).toBeNull();
  expect(s.host.querySelector(".flight-grounded img")).toBeTruthy();
});

it("踏虚图集读取失败时沿用元婴飞行立绘", async () => {
  const s = await mount("flight", 0.4, false, undefined, { realm: 3, failStride: true });
  expect(s.host.querySelector(".void-stride")).toBeNull();
  expect(s.host.querySelector(".upright-flight")?.getAttribute("src")).toContain("/nascent-flight.webp");
});

it("金丹负手凌空时衣发随风，暂停与收势跟随行程", async () => {
  const s = await mount("flight", 0.3, false, undefined, { realm: 2 });
  const field = s.host.querySelector(".golden-wind feColorMatrix");
  expect(field).toBeTruthy();
  const pose = () => field!.getAttribute("values");
  const initial = pose();
  await s.tick(300);
  expect(pose()).not.toBe(initial);
  const held = pose();
  await s.click("暂停");
  await s.tick(800);
  expect(pose()).toBe(held);
  await s.click("继续飞行");
  await s.tick(2100);
  expect(s.host.querySelector(".golden-wind")).toBeNull();
  expect(s.host.querySelector(".flight-grounded img")?.getAttribute("src")).toContain("golden-idle");
});

it("筑基试飞先压膝再抬剑，迎风后回稳，暂停定住人和剑", async () => {
  const s = await mount("flight", 0, false, undefined, { realm: 1, swordPractice: true });
  const rider = s.host.querySelector(".sword-rider feColorMatrix");
  const sprite = s.host.querySelector<HTMLElement>(".flight-sprite")!;
  expect(rider).toBeTruthy();
  const pose = () => rider!.getAttribute("values");
  const level = sprite.style.transform;
  await s.tick(120);
  expect(sprite.style.transform).toBe(level);
  const pressed = pose();
  await s.tick(360);
  expect(sprite.style.transform).not.toBe(level);
  await s.tick(650);
  expect(pose()).not.toBe(pressed);
  await s.tick(860);
  const gust = sprite.style.transform;
  const braced = pose();
  await s.click("暂停");
  await s.tick(1190);
  expect([sprite.style.transform, pose()]).toEqual([gust, braced]);
  await s.click("继续飞行");
  await s.tick(1700);
  expect(sprite.style.transform).toBe(level);
  await s.tick(2400);
  expect(s.host.querySelector(".sword-rider")).toBeNull();
  expect(s.finished).toHaveBeenCalledOnce();
});
