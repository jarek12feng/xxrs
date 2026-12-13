// @vitest-environment happy-dom
import { createApp, h, nextTick, shallowRef } from "vue";
import { afterEach, expect, it, vi } from "vitest";
import { createGame } from "../src/core";
import type { EquipmentContext } from "../src/equipment";
import type { CombatArt } from "../src/combat";
import CombatField from "../src/scene2d/combat/CombatField.vue";
import { provideBattleTempo } from "../src/scene2d/combat/battle-tempo";
import type { CombatSnapshot } from "../src/scene2d/combat/sequence";

afterEach(() => vi.useRealTimers());

function loadout(relic: "sword" | "vial", rank = 2) {
  const game = createGame("试器", "wood", 29);
  game.realm = 2;
  game.journey.relics[relic] = rank;
  game.journey.equipped = relic;
  return game;
}

async function strike(equipment: EquipmentContext, effect: "guard" | "strike" | "discern",
  options: { art?: CombatArt; pursuit?: "short"; healing?: number } = {}) {
  vi.useFakeTimers();
  const host = document.createElement("div");
  const snapshot = shallowRef<CombatSnapshot>({
    id: "test", turn: 0, effect: "none", tell: effect, player: 80, enemy: 90, enemyName: "守阵人",
  });
  const app = createApp({
    setup() {
      provideBattleTempo().rate.value = 4;
      return () => h(CombatField, { ...options, equipment, hero: "hero-male-qi", heroName: "试器", snapshot: snapshot.value });
    },
  });
  app.mount(host);
  vi.runAllTimers();
  snapshot.value = { ...snapshot.value, effect, turn: 1, player: 78, enemy: 80 };
  await nextTick();
  await vi.advanceTimersByTimeAsync(180 / 4);
  return { host, close: () => app.unmount() };
}

it.each(["sword", "vial"] as const)("%s 一阶原纹沿用原演出，已刻纹不冒充精炼", async tool => {
  const game = loadout(tool, 1);
  const effect = tool === "sword" ? "strike" : "guard";
  const plain = await strike(game, effect);
  try {
    expect(plain.host.querySelector(tool === "sword" ? ".sword-edge" : ".vial-stream")).toBeTruthy();
    expect(plain.host.querySelector(".cast-inlay")).toBeNull();
  } finally { plain.close(); }
  game.workshop.temper = { sword: "array", vial: "flow" };
  const etched = await strike(game, effect);
  try {
    expect(etched.host.querySelector(".cast-inlay .etching")).toBeTruthy();
    expect(etched.host.querySelector(".honed-edge, .water-screen, .tide-inlay")).toBeNull();
  } finally { etched.close(); }
});

it.each(["sword", "vial"] as const)("%s 二阶原纹只增强普通招式，不带刻纹、重铸或主动招式", async tool => {
  const game = loadout(tool);
  const { host, close } = await strike(game, tool === "sword" ? "strike" : "guard");
  try {
    expect(host.querySelector(tool === "sword" ? ".honed-edge" : ".water-screen")).toBeTruthy();
    expect(host.querySelector(".etching, .tide-inlay, .vial-water, .pursuit-blades")).toBeNull();
    await vi.advanceTimersByTimeAsync((240 + 300) / 4);
    expect(host.querySelector(".cast-inlay")).toBeNull();
  } finally { close(); }
});

it("追风连剑可来自功法，背包里的重铸剑不显形，出战也不补第二击", async () => {
  const game = loadout("sword");
  game.itemGrowth.reforged.sword = true;
  game.workshop.temper.sword = "keen";
  game.journey.equipped = null;
  const art = { art: "swordRush", pursuit: "short" } as const;
  const stored = await strike(game, "strike", art);
  try {
    expect(stored.host.querySelector(".pursuit-blades .first")).toBeTruthy();
    expect(stored.host.querySelector(".cast-inlay")).toBeNull();
  } finally { stored.close(); }
  game.journey.equipped = "sword";
  const { host, close } = await strike(game, "strike", art);
  try {
    for (const name of ["honed-edge", "etching", "tide-inlay"]) expect(host.querySelector("." + name)).toBeTruthy();
    expect(host.querySelector(".sword-edge")).toBeNull();
    await vi.advanceTimersByTimeAsync(240 / 4);
    expect(host.querySelector(".pursuit-blades .short")).toBeTruthy();
    expect(host.querySelector(".cast-inlay, .sword-edge")).toBeNull();
    expect(host.querySelectorAll(".combat-enemy .combat-loss")).toHaveLength(1);
  } finally { close(); }
});

it.each([undefined, 0, 6])("灵瓶护幕独立于回气记录 %s，四倍速中跳过即收", async healing => {
  const game = loadout("vial");
  game.itemGrowth.reforged.vial = true;
  game.workshop.temper.vial = "shell";
  const { host, close } = await strike(game, "guard", healing === undefined ? {} : { art: "vialStream", healing });
  try {
    for (const name of ["water-screen", "etching", "tide-inlay"]) expect(host.querySelector("." + name)).toBeTruthy();
    expect(host.querySelector(".vial-recovery")).toBeNull();
    await vi.advanceTimersByTimeAsync(240 / 4);
    expect(host.querySelector(".water-screen")).toBeTruthy();
    expect(host.querySelectorAll(".vial-recovery")).toHaveLength(healing ? 1 : 0);
    expect(host.querySelectorAll(".combat-healing")).toHaveLength(healing ? 1 : 0);
    host.querySelector<HTMLButtonElement>("[data-combat-skip]")!.click();
    await nextTick();
    expect(host.querySelector(".cast-inlay")).toBeNull();
    expect(vi.getTimerCount()).toBe(0);
  } finally { close(); }
});

it.each([
  ["bell", "bellWard", "guard"],
  ["mirror", "mirrorRay", "discern"],
  ["cord", "windSnare", "strike"],
] as const)("%s 只为实装的二阶辅器显纹，不借主器重铸", async (tool, art, effect) => {
  const game = loadout("vial");
  game.itemGrowth.reforged.vial = true;
  game.treasures.owned[tool] = 2;
  const stored = await strike(game, effect, { art });
  try { expect(stored.host.querySelector(".cast-inlay")).toBeNull(); }
  finally { stored.close(); }
  game.treasures.equipped = [tool];
  const { host, close } = await strike(game, effect, { art });
  try {
    expect(host.querySelector(".cast-inlay path")).toBeTruthy();
    expect(host.querySelector(".tide-inlay, .water-screen")).toBeNull();
  } finally { close(); }
});
