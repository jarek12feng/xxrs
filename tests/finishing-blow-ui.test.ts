// @vitest-environment happy-dom
import { createApp, h, nextTick, shallowRef } from "vue";
import { afterEach, expect, it, vi } from "vitest";
import type { CombatArt } from "../src/combat";
import CombatField from "../src/scene2d/combat/CombatField.vue";
import { provideBattleTempo } from "../src/scene2d/combat/battle-tempo";
import type { CombatSnapshot } from "../src/scene2d/combat/sequence";

afterEach(() => vi.useRealTimers());

function field({ rate = 1, art, enemy = 15 }: { rate?: number; art?: CombatArt; enemy?: number } = {}) {
  vi.useFakeTimers();
  const host = document.createElement("div");
  const snapshot = shallowRef<CombatSnapshot>({
    id: "duel", turn: 3, player: 20, enemy, effect: "guard", enemyName: "巩砚",
  });
  const app = createApp({
    setup() {
      provideBattleTempo().rate.value = rate;
      return () => h(CombatField, {
        snapshot: snapshot.value, art, hero: "hero-male-qi", heroName: "行者",
      });
    },
  });
  app.mount(host);
  vi.runAllTimers();
  return {
    host,
    finish: () => host.querySelector(".combat-field > [data-finishing-blow]"),
    async commit(player = 18, enemy = 0) {
      snapshot.value = { ...snapshot.value, turn: 4, player, enemy, effect: "strike" };
      await nextTick();
    },
    close: () => app.unmount(),
  };
}

it.each([1, 4])("%i 倍速在命中才起笔，收势沿用同一层，原招式结束即移除", async rate => {
  const duel = field({ rate });
  try {
    await duel.commit();
    await vi.advanceTimersByTimeAsync(420 / rate - 1);
    expect(duel.finish()).toBeNull();
    await vi.advanceTimersByTimeAsync(1);
    const wake = duel.finish();
    expect(wake?.getAttribute("data-finishing-blow")).toBe("strike");
    expect(wake?.getAttribute("aria-hidden")).toBe("true");
    expect(duel.host.querySelector(".combat-enemy .combat-loss")?.textContent).toBe("−15");
    await vi.advanceTimersByTimeAsync(300 / rate);
    expect(duel.finish()).toBe(wake);
    await vi.advanceTimersByTimeAsync(220 / rate);
    expect(duel.finish()).toBeNull();
    expect(vi.getTimerCount()).toBe(0);
  } finally { duel.close(); }
});

it("青木缚形以守势收招，跳过当即清场", async () => {
  const duel = field({ art: "springBind" });
  try {
    await duel.commit();
    await vi.advanceTimersByTimeAsync(420);
    expect(duel.finish()?.getAttribute("data-finishing-blow")).toBe("guard");
    duel.host.querySelector<HTMLButtonElement>("[data-combat-skip]")!.click();
    await nextTick();
    expect(duel.finish()).toBeNull();
    expect(vi.getTimerCount()).toBe(0);
  } finally { duel.close(); }
});

it("辨势命中后卸载不留下动画或计时器", async () => {
  const duel = field({ art: "qiWave" });
  try {
    await duel.commit();
    await vi.advanceTimersByTimeAsync(420);
    expect(duel.finish()?.getAttribute("data-finishing-blow")).toBe("discern");
  } finally { duel.close(); }
  expect(duel.finish()).toBeNull();
  expect(vi.getTimerCount()).toBe(0);
});

it("减少动态效果时直接停在已保存的结果", async () => {
  const media = vi.spyOn(window, "matchMedia").mockReturnValue({ matches: true } as MediaQueryList);
  const duel = field();
  try {
    await duel.commit();
    expect(duel.host.querySelector(".combat-field")?.getAttribute("data-phase")).toBe("ready");
    expect(duel.finish()).toBeNull();
    expect(vi.getTimerCount()).toBe(0);
  } finally { duel.close(); media.mockRestore(); }
});

it.each([
  ["余一线", 15, 18, 1],
  ["同归", 15, 0, 0],
  ["败退", 15, 0, 6],
  ["已归零", 0, 18, 0],
] as const)("%s 不触发最后一击", async (_, before, player, enemy) => {
  const duel = field({ enemy: before });
  try {
    await duel.commit(player, enemy);
    await vi.advanceTimersByTimeAsync(420);
    expect(duel.finish()).toBeNull();
    expect(duel.host.querySelector('[data-impact="finish"]')).toBeNull();
    await vi.advanceTimersByTimeAsync(300);
    expect(duel.finish()).toBeNull();
  } finally { duel.close(); }
});
