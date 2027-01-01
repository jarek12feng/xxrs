// @vitest-environment happy-dom
import { createApp, nextTick } from "vue";
import { expect, it } from "vitest";
import { play } from "../docs/verification/first-volume-1228/play";
import { dispatch, type State } from "../src/core";
import { offers } from "../src/first-volume/rules";
import { volumeEffect } from "../src/presentation/volume-effect";
import { volumeFinish } from "../src/presentation/volume-result";
import VolumeHero from "../src/presentation/VolumeHero.vue";

function arena(main: string) {
  let start!: State;
  play(main, 7553, "cold", s => {
    if (s.qiJourney.volume!.scene === "lamp") start = s;
  });
  return take(start, "fight");
}
function take(s: State, action: string) {
  return dispatch(s, { type: "volume", id: "duel-" + s.seen.length,
    step: s.qiJourney.volume!.step, action });
}

it("自动选到归元气刃时用与手动同一放术姿势，辨影仍按原招结算", async () => {
  const game = take(arena("breath"), "auto");
  const list = offers(game);
  const automatic = list.find(a => a.id === "auto")!;
  const manual = list.find(a => a.id === "qiWave")!;
  expect(automatic.motion).toBe("discern");
  expect(automatic.motionArt).toBe("qiWave");
  expect(manual.motionArt).toBe(automatic.motionArt);
  const host = document.createElement("div");
  const app = createApp(VolumeHero, { game });
  const actor = app.mount(host) as InstanceType<typeof VolumeHero>;
  let finish!: () => void;
  const finished = new Promise<void>(resolve => { finish = resolve; });
  const original = Object.getOwnPropertyDescriptor(HTMLElement.prototype, "getAnimations");
  Object.defineProperty(HTMLElement.prototype, "getAnimations", {
    configurable: true, value: () => [{ finished }],
  });
  try {
    const played = actor.exchange(automatic, true);
    await nextTick();
    expect(host.querySelector('[data-hero-move="discern"].quick')?.getAttribute("data-hero-form")).toBe("breath");
    finish();
    await played;
    await nextTick();
    expect(host.querySelector("[data-hero-move]")).toBeNull();
    expect(take(game, "auto").qiJourney.volume!.last).toContain("归元气刃");
  } finally {
    if (original) Object.defineProperty(HTMLElement.prototype, "getAnimations", original);
    else Reflect.deleteProperty(HTMLElement.prototype, "getAnimations");
    app.unmount();
  }
});

it("主动撤出不奏落败音，未破足两招仍按落败反馈", () => {
  const game = arena("blade");
  expect(volumeEffect(game, take(game, "run"), "run", undefined, false)?.cue).toBe("stone-echo");
  const last = take(take(game, "guard"), "guard");
  expect(volumeEffect(last, take(last, "guard"), "guard", undefined, false)?.cue).toBe("failure");
});

it("同场末招的收势与战果一致，普通交锋、撤出和重载不演胜败", () => {
  const game = arena("spring");
  expect(volumeFinish(game, take(game, "auto"), "auto")).toBeUndefined();
  expect(volumeFinish(game, take(game, "run"), "run")).toBeUndefined();
  for (const action of ["auto", "strike"]) {
    const last = take(take(game, action), action);
    const after = take(last, action);
    expect(volumeFinish(last, after, action)).toBe(action === "auto" ? "win" : "loss");
    expect(volumeFinish(after, after, action)).toBeUndefined();
  }
});

it("快速斗法与跳过收势只到战果，确认后才放行下一幕", async () => {
  const { useVolumeFinish } = await import("../src/presentation/use-volume-finish");
  const game = arena("spring");
  const last = take(take(game, "auto"), "auto");
  const after = take(last, "auto");
  let stage!: ReturnType<typeof useVolumeFinish>;
  const app = createApp({ setup() {
    stage = useVolumeFinish();
    return () => null;
  } });
  app.mount(document.createElement("div"));
  try {
    const closing = stage.hold(last, after, "auto", true);
    stage.skip();
    await nextTick();
    expect(stage.finish.value?.before).toBe(last);
    expect(stage.finish.value?.result).toBe(after);
    stage.confirm();
    await closing;
    expect(stage.finish.value).toBeUndefined();
  } finally {
    app.unmount();
  }
});
