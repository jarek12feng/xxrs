// @vitest-environment happy-dom
import { createApp, h, nextTick, shallowRef } from "vue";
import { beforeAll, expect, it, vi } from "vitest";
import { contestCheckpoint } from "../tools/sect-contest-checkpoint";
import { dispatch, type State, type Intent } from "../src/core";
import { contestPressure } from "../src/sect-contest/last-stand";
import type { ContestAction } from "../src/sect-contest/rules";
import Scene from "../src/sect-contest/SectContestScene.vue";
import { styleSoundKey } from "../src/scene2d/combat/style-sound";

const bouts: State[] = [];
let serial = 0;
const act = (s: State, action: ContestAction) =>
  dispatch(s, { type: "sectContest", action, id: "cue-" + ++serial });
beforeAll(() => {
  let s = act(contestCheckpoint(true), { kind: "enter" });
  for (let i = 0; i < 3; i++) {
    let b = act(s, { kind: "fight" });
    s = act(b, { kind: "withdraw" });
    for (let j = 0; j < i; j++) b = act(b, { kind: "move", move: contestPressure(b.sectContest)!.response });
    bouts.push(b);
  }
});
it.each([
  [0, "strike", "ward", "守关钟", "vault-bronze"],
  [1, "guard", "heal", "凝露瓶", "water-drop"],
  [1, "strike", "break", "打断", "breath-cut"],
  [2, "guard", "burst", "剑气归一", "blade-ring"],
  [2, "strike", "break", "打断", "breath-cut"],
] as const)("第 %i 场 %s 的招式与落点同步，跳过只消除演出", async (i, move, kind, label, cue) => {
  const game = shallowRef(bouts[i]!);
  const host = document.createElement("div");
  const audio = { play: vi.fn(), stop: vi.fn() };
  const app = createApp({
    render: () =>
      h(Scene, {
        game: game.value,
        busy: false,
        onAct: (intent: Intent) => {
          game.value = dispatch(game.value, { ...intent, id: "played-" + ++serial });
        },
      }),
  });
  app.provide(styleSoundKey, audio);
  vi.useFakeTimers();
  app.mount(host);
  try {
    expect(host.querySelector(".duel-pools")?.textContent).toContain("灵力");
    host
      .querySelectorAll<HTMLButtonElement>(".contest-moves button")
      [["guard", "strike", "discern"].indexOf(move)]!.click();
    await nextTick();
    const settled = structuredClone(game.value);
    const cast = host.querySelector<SVGElement>('[data-technique-cast="enemy"]');
    expect(cast?.dataset.skill).toBe(contestPressure(bouts[i]!.sectContest)!.plan!.skill.name);
    expect(cast?.dataset.effect).toBe(["palm","vine","unite"][i]);
    expect(host.querySelector("[data-duel-impact]")).toBeNull();
    await vi.advanceTimersByTimeAsync(300);
    const bell = host.querySelector(".combat-enemy .guard-bell");
    if (kind === "ward") expect(bell).toBeTruthy();
    else expect(bell).toBeNull();
    await vi.advanceTimersByTimeAsync(135);
    if (kind === "ward") {
      expect(host.querySelector(".combat-enemy .guard-bell")).toBe(bell);
      expect(bell?.querySelector(".bell-contact")).toBeTruthy();
    }
    expect(host.querySelector("[data-duel-impact]")?.getAttribute("data-duel-impact")).toBe(kind);
    expect(audio.play).toHaveBeenCalledWith(cue, "rival");
    expect(game.value.sectContest.last).toContain(label);
    host.querySelector<HTMLButtonElement>(".combat-skip button")!.click();
    await nextTick();
    expect(host.querySelector("[data-duel-impact]")).toBeNull();
    expect(audio.stop).toHaveBeenCalledWith("rival");
    expect(host.querySelector(".duel-result")?.textContent).toContain(label);
    expect(game.value).toEqual(settled);
  } finally {
    app.unmount();
    vi.useRealTimers();
  }
});

it("减少动态效果时不播声光，仍保留断剑结果与灵力余量", async () => {
  const media = window.matchMedia.bind(window);
  const match = vi.spyOn(window, "matchMedia").mockImplementation(query => {
    const m = media(query);
    if (query.includes("prefers-reduced-motion")) Object.defineProperty(m, "matches", { value: true });
    return m;
  });
  const game = shallowRef(bouts[2]!);
  const host = document.createElement("div");
  const audio = { play: vi.fn(), stop: vi.fn() };
  const app = createApp({
    render: () => h(Scene, {
      game: game.value,
      busy: false,
      onAct: (intent: Intent) => {
        game.value = dispatch(game.value, { ...intent, id: "reduced-duel" });
      },
    }),
  });
  app.provide(styleSoundKey, audio);
  try {
    app.mount(host);
    host.querySelectorAll<HTMLButtonElement>(".contest-moves button")[1]!.click();
    await nextTick();
    expect(host.querySelector(".combat-skip,.duel-cast")).toBeNull();
    expect(audio.play).not.toHaveBeenCalled();
    expect(host.querySelector(".duel-result")?.textContent).toContain("打断剑气归一");
    expect(host.querySelector(".duel-pools")?.textContent).toContain("对方 1/6");
  } finally {
    app.unmount();
    match.mockRestore();
  }
});
