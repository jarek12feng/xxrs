// @vitest-environment happy-dom
import { createApp, h, nextTick, shallowRef } from "vue";
import { afterEach, expect, it, vi } from "vitest";
import { combatArts, type CombatArt } from "../src/combat";
import { createGame } from "../src/core";
import { itemArt } from "../src/presentation/art";
import CombatField from "../src/scene2d/combat/CombatField.vue";
import { provideBattleTempo } from "../src/scene2d/combat/battle-tempo";
import type { CombatSnapshot } from "../src/scene2d/combat/sequence";

afterEach(() => vi.useRealTimers());

function duel(art?: CombatArt, rate = 1) {
  vi.useFakeTimers();
  const host = document.createElement("div");
  const equipment = createGame("行者", "wood", 42);
  equipment.journey.equipped = "vial";
  equipment.journey.relics.vial = 2;
  const snapshot = shallowRef<CombatSnapshot>({
    id: "test", turn: 0, player: 80, enemy: 100, enemyName: "阵石", effect: "none",
  });
  const app = createApp({
    setup() {
      provideBattleTempo().rate.value = rate;
      return () => h(CombatField, {
        hero: "hero-male-qi", heroName: "行者", snapshot: snapshot.value, art, equipment,
        healing: art === "vialStream" ? 6 : 0,
      });
    },
  });
  app.mount(host);
  vi.runAllTimers();
  return {
    host,
    commit: async () => {
      snapshot.value = {
        ...snapshot.value, turn: 1, player: art === "vialStream" ? 82 : 76,
        enemy: 92, effect: art ? combatArts[art].move : "guard",
      };
      await nextTick();
    },
    close: () => app.unmount(),
  };
}

it.each([
  ["vialStream", "vial", "vial"],
  ["windSnare", "cord", "cord"],
  ["bellWard", "bell", "bell"],
  ["mirrorRay", "mirror", "mirror"],
  ["tideCut", "tideBlade", "sword"],
  ["sealAnchor", "tideSeal", "seal"],
  ["pearlReflect", "spiritPearl", "pearl"],
] as const)("%s 显形与器身相随，落招不重播，跳过即清场", async (art, id, shape) => {
  const { host, commit, close } = duel(art);
  try {
    expect(host.querySelector(".relic-entrance")).toBeNull();
    await commit();
    const entrance = host.querySelector(`.relic-entrance[data-shape="${shape}"]`);
    expect(entrance?.querySelector("svg path")).toBeTruthy();
    const body = entrance!.parentElement!;
    expect(body.querySelectorAll("img")).toHaveLength(1);
    expect(body.querySelector("img")!.getAttribute("src")).toBe(itemArt(id, 2));
    for (const ms of [180, 240, 300]) {
      await vi.advanceTimersByTimeAsync(ms);
      expect(host.querySelector(".relic-entrance")).toBe(entrance);
    }
    host.querySelector<HTMLButtonElement>("[data-combat-skip]")!.click();
    await nextTick();
    expect(host.querySelector(".relic-entrance")).toBeNull();
    expect(vi.getTimerCount()).toBe(0);
  } finally { close(); }
});

it.each([1, 2, 4])("%s 倍归元灵瓶先显形再出水，落定才回气", async rate => {
  const { host, commit, close } = duel("vialStream", rate);
  try {
    await commit();
    expect(host.querySelector(".vial-stream")).toBeNull();
    await vi.advanceTimersByTimeAsync(180 / rate);
    expect(host.querySelector(".vial-drops")).not.toBeNull();
    expect(host.querySelector(".vial-recovery")).toBeNull();
    await vi.advanceTimersByTimeAsync(240 / rate);
    expect(host.querySelector(".vial-recovery")).not.toBeNull();
    expect(host.querySelector(".combat-healing")?.textContent).toContain("+6");
    await vi.advanceTimersByTimeAsync(520 / rate);
    expect(host.querySelector(".tool-cast")).toBeNull();
  } finally { close(); }
  expect(vi.getTimerCount()).toBe(0);
});

it("普通守势只显示手中器物", async () => {
  const { host, commit, close } = duel();
  try {
    await commit();
    await vi.advanceTimersByTimeAsync(180);
    expect(host.querySelector(".hand-tool")).not.toBeNull();
    expect(host.querySelector(".relic-entrance, .vial-drops")).toBeNull();
  } finally { close(); }
});

it("演出中离场，器身与显形一起卸载", async () => {
  const { host, commit, close } = duel("sealAnchor");
  try {
    await commit();
    expect(host.querySelector(".relic-entrance")).not.toBeNull();
  } finally { close(); }
  expect(vi.getTimerCount()).toBe(0);
  expect(host.querySelector(".relic-entrance, .relic")).toBeNull();
});

it("减少动态时不挂载器物演出", async () => {
  const media = window.matchMedia("(prefers-reduced-motion: reduce)");
  Object.defineProperty(media, "matches", { value: true });
  const query = vi.spyOn(window, "matchMedia").mockReturnValue(media);
  try {
    const { host, commit, close } = duel("vialStream");
    try {
      await commit();
      expect(host.querySelector(".tool-cast, .relic-entrance")).toBeNull();
    } finally { close(); }
  } finally { query.mockRestore(); }
});
