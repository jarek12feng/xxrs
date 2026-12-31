// @vitest-environment happy-dom
import { nascentFighter } from "./realm-fixtures";
import { createApp, h, nextTick, shallowRef } from "vue";
import { expect, it, vi } from "vitest";
import { migrateSave } from "../src/core";
import CombatField from "../src/scene2d/combat/CombatField.vue";
import type { CombatSnapshot } from "../src/scene2d/combat/sequence";
const late = nascentFighter();

it.each([
  ["mirror", "guard", "discern", "pearlReflect", ".mirror"],
  ["lamp", "discern", "guard", "vialStream", ".flame"],
  ["bell", "guard", "strike", "swordRush", ".chime"],
] as const)(
  "%s 灵契认前招、破招以落定战果为准，跳过无残留",
  async (bonded, previous, move, art, shape) => {
    vi.useFakeTimers();
    const game = migrateSave(late);
    game.treasures.rare = { found: [bonded], bonded, misses: 0 };
    const state = shallowRef<CombatSnapshot>({
      id: "exchange",
      turn: 1,
      player: 82,
      enemy: 110,
      enemyName: "石卫",
      effect: previous,
      tell: move,
    });
    const host = document.createElement("div");
    const app = createApp({
      render: () =>
        h(CombatField, {
          equipment: game,
          snapshot: state.value,
          hero: "hero-male-qi",
          heroName: "行者",
          realm: 3,
          art,
        }),
    });
    app.mount(host);
    try {
      expect(host.querySelector("[data-bond]")).toBeNull();
      state.value = {
        ...state.value,
        turn: 2,
        player: 72,
        enemy: 87,
        effect: move,
        answered: false,
      };
      await nextTick();
      await vi.advanceTimersByTimeAsync(630);
      expect(
        host.querySelector('[data-bond="' + bonded + '"] ' + shape),
      ).toBeTruthy();
      expect(host.querySelector("[data-break]")).toBeNull();
      host.querySelector<HTMLButtonElement>("[data-combat-skip]")!.click();
      await nextTick();
      expect(host.querySelector("[data-bond]")).toBeNull();
      state.value = { ...state.value, turn: 3, enemy: 44, answered: true };
      await nextTick();
      await vi.advanceTimersByTimeAsync(630);
      expect(host.querySelector("[data-bond]")).toBeNull();
      expect(host.querySelector("[data-break]")).toBeTruthy();
    } finally {
      app.unmount();
      vi.useRealTimers();
    }
  },
);

it("蓄势反击显示专属招名，破招从实际交锋读取", async () => {
  vi.useFakeTimers();
  const state = shallowRef<CombatSnapshot>({
    id: "tide",
    turn: 2,
    player: 2600,
    enemy: 12400,
    enemyName: "沉井石傀",
    effect: "guard",
    tell: "guard",
  });
  const host = document.createElement("div");
  const app = createApp({
    render: () =>
      h(CombatField, {
        snapshot: state.value,
        hero: "hero-male-qi",
        heroName: "行者",
      }),
  });
  app.mount(host);
  try {
    state.value = {
      ...state.value,
      turn: 3,
      enemy: 1600,
      player: 2500,
      effect: "strike",
      answered: true,
      technique: "截势断流",
    };
    await nextTick();
    await vi.advanceTimersByTimeAsync(500);
    expect(host.querySelector('[data-link="release"]')?.textContent).toContain(
      "截势断流",
    );
    expect(host.textContent).not.toContain("卸力反击");
    expect(host.querySelector("[data-break]")).toBeTruthy();
  } finally {
    app.unmount();
    vi.useRealTimers();
  }
});
