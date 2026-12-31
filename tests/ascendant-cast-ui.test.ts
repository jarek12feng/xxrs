// @vitest-environment happy-dom
import { nascentFighter } from "./realm-fixtures";
import { openShadow, shadowStroke } from "../src/field-signs/shadow-duel";
import ShadowImprint from "../src/field-signs/ShadowImprint.vue";
import { ascendantSoundKey } from "../src/scene2d/combat/imprint-sound";
import { createApp, h, nextTick, shallowRef } from "vue";
import { expect, it, vi } from "vitest";
import { migrateSave } from "../src/core";
import CombatField from "../src/scene2d/combat/CombatField.vue";
import type { CombatSnapshot } from "../src/scene2d/combat/sequence";
const late = nascentFighter();

it.each([
  ["jade", "strike", "guard", "山河砚 · 镇岳回澜"],
  ["sky", "guard", "strike", "太虚梭 · 裂隙穿星"],
] as const)("%s 出手以落定前招为准，跳过和重复动作不留残影", async (active, previous, effect, label) => {
  vi.useFakeTimers();
  const game = migrateSave(late);
  game.treasures.ascendant = { won: ["jade", "sky"], active };
  const state = shallowRef<CombatSnapshot>({
    id: "ancient",
    turn: 1,
    player: 82,
    enemy: 110,
    enemyName: "石卫",
    effect: previous,
  });
  const host = document.createElement("div");
  const app = createApp({
    render: () =>
      h(CombatField, { equipment: game, snapshot: state.value, hero: "hero-male-qi", heroName: "行者", realm: 3 }),
  });
  app.mount(host);
  try {
    expect(host.querySelector("[data-ascendant]")).toBeNull();
    state.value = { ...state.value, turn: 2, player: 72, enemy: 87, effect };
    await nextTick();
    await vi.advanceTimersByTimeAsync(204);
    const shown = host.querySelector('[data-ascendant="' + active + '"]');
    expect(shown?.textContent).toContain(label);
    expect(shown?.querySelector("svg")).toBeTruthy();
    host.querySelector<HTMLButtonElement>("[data-combat-skip]")!.click();
    await nextTick();
    expect(host.querySelector("[data-ascendant]")).toBeNull();
    state.value = { ...state.value, turn: 3, player: 60, enemy: 64 };
    await nextTick();
    await vi.advanceTimersByTimeAsync(204);
    expect(host.querySelector("[data-ascendant]")).toBeNull();
  } finally {
    app.unmount();
    vi.useRealTimers();
  }
});

it.each([
  [30, true, "veil-slip"],
  [31, true, "star-pierce"],
  [30, false, "star-pierce"],
] as const)("太虚梭按出招前气势 %i 和破招 %s 选落点音，跳过不再发声", async (hp, answered, cue) => {
  vi.useFakeTimers();
  const game = migrateSave(late);
  game.treasures.ascendant = { won: ["jade", "sky"], active: "sky" };
  const state = shallowRef<CombatSnapshot>({
    id: "gate", turn: 1, player: hp, playerMax: 100, enemy: 100,
    enemyName: "阵枢", effect: "guard", tell: "strike",
  });
  const play = vi.fn(), stop = vi.fn();
  const host = document.createElement("div");
  const app = createApp({
    render: () => h(CombatField, {
      equipment: game, snapshot: state.value, hero: "hero-male-qi", heroName: "行者", realm: 3,
      quickBasics: true, art: state.value.turn === 2 ? "tideCut" : undefined,
    }),
  });
  app.provide(ascendantSoundKey, { play, stop });
  app.mount(host);
  try {
    state.value = { ...state.value, turn: 2, player: 20, enemy: 40, effect: "strike", answered };
    await nextTick();
    expect(host.querySelector(".shuttle")).toBeTruthy();
    expect(play).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(300);
    expect(play.mock.calls).toEqual([["rift-draw", true]]);
    await vi.advanceTimersByTimeAsync(270);
    expect(play.mock.calls[1]).toEqual([cue, true]);
    expect(!!host.querySelector("[data-slip]")).toBe(cue === "veil-slip");
    host.querySelector<HTMLButtonElement>("[data-combat-skip]")!.click();
    await nextTick();
    expect(stop).toHaveBeenCalledOnce();
    await vi.runAllTimersAsync();
    expect(play).toHaveBeenCalledTimes(2);
  } finally {
    app.unmount();
    vi.useRealTimers();
  }
});

it("阵影试招保留实际起手，收阵后不再播放回震", async () => {
  vi.useFakeTimers();
  const game = migrateSave(late);
  game.treasures.ascendant = { won: ["jade"], active: "jade" };
  const opening = shadowStroke(game, openShadow(game, "seal", true), "strike")!;
  const bout = shadowStroke(game, opening, "guard")!;
  expect(bout.cast).toMatchObject({ high: "jade", setup: "strike", before: opening.battle.hp });
  const play = vi.fn(), stop = vi.fn();
  const host = document.createElement("div");
  const app = createApp({ render: () => h(ShadowImprint, { game, bout }) });
  app.provide(ascendantSoundKey, { play, stop });
  try {
    app.mount(host);
    await vi.advanceTimersByTimeAsync(285);
    expect(host.querySelector(".inkstone")).toBeTruthy();
    expect(host.querySelector(".surge")).toBeNull();
    expect(play.mock.calls).toEqual([["ink-rise", false]]);
    app.unmount();
    await vi.runAllTimersAsync();
    expect(play).toHaveBeenCalledOnce();
    expect(stop).toHaveBeenCalledOnce();
  } finally {
    if (host.firstChild) app.unmount();
    vi.useRealTimers();
  }
});
