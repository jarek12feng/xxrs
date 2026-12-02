// @vitest-environment happy-dom
import { createApp, h, nextTick, shallowRef } from "vue";
import { expect, it, vi } from "vitest";
import { createGame } from "../src/core";
import GoldenWorld from "../src/golden-scene/GoldenWorld.vue";
import type { GoldenBattleSnapshot } from "../src/golden-scene/battle-presentation";

it("keeps the same array monument before and during the duel and extinguishes its light on a committed defeat", async () => {
  vi.useFakeTimers();
  const game = createGame("行者", "wood", 42, "insightful", "male");
  game.conclave.location = "vault";
  game.conclave.depth = 1;
  const first: GoldenBattleSnapshot = {
    id: "conclave-vault-1", turn: 0, player: 100, playerMax: 100,
    enemy: 92, enemyMax: 92, enemyName: "照神阵枢", enemyImage: undefined,
    tell: "discern", effect: "none", array: true,
  };
  const battle = shallowRef<GoldenBattleSnapshot | null>(null);
  const host = document.createElement("div");
  const app = createApp({ render: () => h(GoldenWorld, { game, domain: "conclave", terminal: battle.value }) });
  app.mount(host);
  try {
    const stone = () => host.querySelector(".reflection-monument img")?.getAttribute("src");
    const source = stone();
    expect(source).toBe("/art/conclave/spirit-array-stone-v1.webp");
    battle.value = first;
    await nextTick();
    expect(stone()).toBe(source);
    expect(host.querySelectorAll(".reflection-monument")).toHaveLength(1);
    battle.value = { ...first, turn: 1, effect: "strike", enemy: 0 };
    await nextTick();
    expect(host.querySelector(".reflection-monument")?.hasAttribute("data-quiet")).toBe(false);
    vi.advanceTimersByTime(420);
    await nextTick();
    expect(host.querySelector(".reflection-monument")?.hasAttribute("data-hit")).toBe(true);
    vi.advanceTimersByTime(300);
    await nextTick();
    expect(host.querySelector(".reflection-monument")?.hasAttribute("data-quiet")).toBe(true);
  } finally {
    app.unmount();
    vi.useRealTimers();
  }
});
