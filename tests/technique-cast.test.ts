// @vitest-environment happy-dom
import { createApp, h, nextTick, shallowRef } from "vue";
import { expect, it, vi } from "vitest";
import { manualCast } from "../src/combat/manual-arts";
import { createGame } from "../src/core";
import { openRival, rivalCast } from "../src/combat/rivals";
import { ordinary, schools } from "../src/combat/ordinary";
import { echoCreature, echoNames } from "../src/combat/creatures";
import { startDuelPools } from "../src/combat/duel";
import { heroArt } from "../src/presentation/art";
import type { CombatSnapshot } from "../src/scene2d/combat/sequence";
import CombatField from "../src/scene2d/combat/CombatField.vue";
import { styleSoundKey } from "../src/scene2d/combat/style-sound";

it("八派与三类异物的出手都能独立重放，不把评分函数和灵力池交给演出", () => {
  const enemies = [
    ...schools.map((school) => ordinary({ realm: 2, sect: "散修", school, temper: "bold" })),
    ...echoNames.map((name) => echoCreature(name, 2)),
  ];
  const effects = enemies.map((enemy) => {
    const battle = { turn: 0, hp: 100, enemy: 100, rival: { pools: startDuelPools(enemy), history: "" } };
    const rival = rivalCast(battle, "", 100, enemy)!;
    expect(rival.cast).toMatchObject({ technique: enemy.technique, name: rival.skill.name });
    expect(structuredClone(rival)).toEqual(rival);
    expect(rival.cast).not.toHaveProperty("pools");
    return rival.cast.effect;
  });
  expect(new Set(effects).size).toBe(enemies.length);
});

it.each([
  ["blade", "strike", "hallSword", "unite", "太白剑经"],
  ["spring", "guard", "hallFlow", "twins", "双流养息诀"],
  ["blade", "strike", "wellSword", "divide", "剑经分流"],
  ["spring", "guard", "wellRoot", "vein", "长春续脉"],
  ["breath", "discern", "wellAxis", "axis", "归元定枢"],
  ["blade", "discern", "coreSword", "frost", "剑意金丹"],
  ["spring", "strike", "coreSeed", "lotus", "生生金丹"],
  ["breath", "guard", "coreOrbit", "orbit", "混元金丹"],
  ["blade", "guard", "foldWard", "shell", "护身诀"],
  ["spring", "discern", "nightSight", "lantern", "照夜篇"],
  ["breath", "strike", "pulseNeedle", "pollen", "辨草录"],
  ["blade", "discern", "pineVolley", "needles", "听松剑经"],
  ["spring", "strike", "springBloom", "bloom", "长春诀"],
  ["breath", "guard", "returnWave", "rebound", "归元息"],
  ["blade", "strike", "swordRush", "sword", "听松剑经"],
  ["spring", "guard", "springBind", "vine", "长春诀"],
  ["breath", "discern", "qiWave", "wave", "归元息"],
] as const)("已交手的 %s 与对手起手各自锁定，下一招不抢先露出", async (main, move, art, effect, manual) => {
  vi.useFakeTimers();
  const game = createGame("行者", "wood", 42, "insightful", "male");
  game.journey.main = main;
  const name = "周雁回";
  const d = { hp: 100, enemy: 100, turn: 0, ...openRival(game.version, name) };
  const rival = rivalCast(d, name, 100)!;
  const release = manualCast(main, move, art);
  const special = release?.intensity === "burst";
  if (special) rival.cast = release;
  const broken: Partial<Record<typeof effect, string>> = {
    shell: "罡气已破", lantern: "灯影已散", pollen: "药针已断",
    unite: "双锋已分", twins: "双流已散", divide: "剑路已偏", vein: "续脉已断",
    frost: "霜影已破", lotus: "露莲已散", axis: "墨线已断", orbit: "潮劲已卸",
  };
  const interrupted = broken[effect];
  if (interrupted) rival.skill.interruptible = true;
  const state = shallowRef<CombatSnapshot>({
    id: "match",
    player: 100,
    enemy: 100,
    enemyName: name,
    turn: 0,
    effect: "none",
    rival,
    tell:move,
  });
  const host = document.createElement("div");
  const chosen = shallowRef<typeof art | undefined>(art);
  const app = createApp({
    render: () =>
      h(CombatField, {
        snapshot: state.value,
        hero: heroArt(game),
        heroName: game.name,
        equipment: game,
        art: chosen.value,
      }),
  });
  const play = vi.fn();
  const stop = vi.fn();
  app.provide(styleSoundKey, { play, stop });
  try {
    app.mount(host);
    expect(host.querySelector("[data-technique-cast]")).toBeNull();
    state.value = { ...state.value, turn: 1, effect: move, enemy: 82, player: 90, rival: undefined };
    await nextTick();
    const cast = (side: string) => host.querySelector<SVGElement>('[data-technique-cast="' + side + '"]');
    expect(cast("player")?.dataset.effect).toBe(effect);
    expect(cast("player")?.dataset.technique).toBe(manual);
    expect(cast("enemy")?.dataset.skill).toBe(rival.cast.name);
    chosen.value = undefined;
    await vi.advanceTimersByTimeAsync(235);
    expect(host.querySelector(".combat-art")?.textContent).toContain(cast("player")?.dataset.skill);
    expect(cast("player")?.dataset.phase).toBe("strike");
    expect(cast("enemy")?.dataset.skill).toBe(rival.cast.name);
    if (special) {
      const traces = host.querySelectorAll("[data-manual-flight]");
      expect(Array.from(traces, f => f.getAttribute("data-manual-flight"))).toEqual([effect, effect]);
      expect(Array.from(traces, f => f.getAttribute("data-side"))).toEqual(["player", "enemy"]);
      if (["unite","twins","divide","vein","axis","frost","lotus","orbit"].includes(effect)) {
        expect(host.querySelectorAll("[data-lineage-flight="+effect+"]")).toHaveLength(2);
        expect(host.querySelector(".combat-field[data-lineage]")).toBeTruthy();
        const cue = { unite: "blade-pass", twins: "pearl-ward", divide: "tide-recall", vein: "vine-return",
          axis: "mirror-ray", frost: "blade-ring", lotus: "spring-return", orbit: "breath-draw" };
        expect(play).toHaveBeenCalledWith(cue[effect as keyof typeof cue]);
      }
    }
    await vi.advanceTimersByTimeAsync(240);
    if (interrupted) expect(host.textContent).toContain(interrupted);
    await vi.advanceTimersByTimeAsync(760);
    expect(host.querySelector("[data-manual-flight]")).toBeNull();
    expect(host.querySelector("[data-technique-cast]")).toBeNull();
  } finally {
    app.unmount();
    vi.useRealTimers();
  }
});
