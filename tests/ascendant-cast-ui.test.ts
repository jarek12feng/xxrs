// @vitest-environment happy-dom
import { createApp, h, nextTick, shallowRef } from "vue";
import { expect, it, vi } from "vitest";
import { migrateSave } from "../src/core";
import CombatField from "../src/scene2d/combat/CombatField.vue";
import type { CombatSnapshot } from "../src/scene2d/combat/sequence";
import late from "../docs/nascent-journey-20261120/normal-month3853.json";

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
