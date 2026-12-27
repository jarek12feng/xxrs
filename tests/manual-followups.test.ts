import { it, expect } from "vitest";
import { createGame } from "../src/core";
import { applyCombatArt, combatArtError, knownCombatArts, type ArtContext } from "../src/combat/arts";
import { manualCast, prepareManual } from "../src/combat/manual-arts";
import { duelCast, duelExchange } from "../src/combat/duel";
import { ordinary } from "../src/combat/ordinary";
import { spar, sparTurn, sparView } from "../src/combat/spar";
import { openingProblem } from "../src/combat/auto-plan";
const base: ArtContext = {
  main: "blade",
  mainActive: true,
  opponent: "human",
  tools: [],
  herbs: 1,
  previous: "strike",
  tell: "discern",
  dueling: { playerMana: 6, focus: 0, mana: 4, uses: 2 },
};
const moves = [
  ["blade", "blade", "strike", "discern", "pineVolley", "松针穿隙", "needles"],
  ["spring", "renew", "guard", "strike", "springBloom", "枯木抽青", "bloom"],
  ["breath", "spell", "discern", "guard", "returnWave", "归元返震", "rebound"],
] as const;
it.each(moves)("%s 只在主修生效的双边斗法中接招，手排同样检查前式", (main, _, previous, tell, id, name, effect) => {
  const c = { ...base, main, previous, tell };
  expect(combatArtError(c, id)).toBe("");
  expect(openingProblem([id], "")).not.toBe("");
  expect(openingProblem([previous, id], "")).toBe("");
  expect(combatArtError({ ...c, previous: "none" }, id)).not.toBe("");
  expect(
    knownCombatArts({ ...c, mainActive: false, tools: ["sword"], storedBreath: true, borrowed: "springBind" }),
  ).not.toContain(id);
  expect(knownCombatArts({ ...c, dueling: undefined })).not.toContain(id);
  expect(combatArtError({ ...c, dueling: { ...base.dueling!, playerMana: 1 } }, id)).toContain("灵力不足");
  expect(manualCast(main, tell, id)).toMatchObject({ name, effect });
  const p = applyCombatArt(c, id, 20, 16);
  const npc = prepareManual(id, c, 20, 16);
  expect([p.damage, p.incoming, p.healing]).toEqual([20 + npc.power, 16 - npc.block!, npc.heal ?? 0]);
  expect(p.note).toContain(name);
});
it("追剑辨虚，守后借草续脉，辨后返还重劲，各有错招代价", () => {
  const use = (id: "pineVolley" | "springBloom" | "returnWave", tell: ArtContext["tell"]) =>
    applyCombatArt({ ...base, tell }, id, 20, 16);
  expect(use("pineVolley", "discern").damage).toBeGreaterThan(20);
  expect(use("pineVolley", "guard").incoming).toBeGreaterThan(16);
  expect(use("springBloom", "strike")).toMatchObject({ herbs: 1, healing: 9 });
  expect(use("springBloom", "guard").healing).toBe(0);
  expect(combatArtError({ ...base, main: "spring", previous: "guard", herbs: 0 }, "springBloom")).toContain("灵草");
  expect(use("returnWave", "guard")).toMatchObject({ damage: 28, incoming: 8 });
  expect(use("returnWave", "discern").damage).toBeLessThan(20);
  expect(applyCombatArt({ ...base, tell: "guard" }, "returnWave", 20, 0).damage).toBe(20);
});
it.each(moves)("同境散修 %s 按自己的起手接招，演出与主角同源", (main, school, _previous, tell, id, name, effect) => {
  const game = createGame("林昭", "wood", 42, "insightful", "male");
  game.journey.main = main;
  game.qi = 300;
  game.foundation = 24;
  const foe = ordinary({ realm: 0, stage: 2, school, sect: "散修", temper: "bold" });
  let p = spar(game, foe);
  const actions = [];
  for (let n = 0; n < 3; n++) {
    const { plan } = sparView(game, p);
    actions.push(plan.skill.name);
    if (plan.skill.name === name) {
      expect(duelCast(plan)).toMatchObject({ effect, technique: manualCast(main, tell, id)!.technique });
      if (main === "breath") {
        // Remove gear to isolate the counter. The caster has the same attack in all four exchanges.
        const bare = { ...plan, style: { ...plan.style, armor: 0 }, pools: { ...plan.pools, uses: 0 } };
        const hit = (damage: number, answered = false) =>
          duelExchange(
            bare,
            p.battle,
            { move: answered ? "strike" : "guard", answered, intercept: false },
            ({ power, armor }) => ({ damage: damage - armor, incoming: 5 + power, healing: 0, herbs: 0, note: "" }),
          )!;
        expect(hit(0)).toMatchObject({ damage: 0, incoming: 5 });
        expect(hit(6)).toMatchObject({ damage: 3, incoming: 8 });
        expect(hit(30)).toMatchObject({ damage: 22, incoming: 13 });
        expect(hit(30, true)).toMatchObject({ damage: 30, incoming: 5 });
      }
      if (main === "spring") {
        const hit = (damage: number, answered: boolean) =>
          duelExchange(plan, p.battle, { move: "strike", answered, intercept: false }, () => ({
            damage,
            incoming: 2,
            healing: 0,
            herbs: 0,
            note: "",
          }))!;
        expect(hit(12, false).damage).toBe(3);
        expect(hit(12, true).damage).toBe(12);
        expect(hit(p.battle.enemy, false).damage).toBe(p.battle.enemy);
        expect(hit(12, false).dueling.uses).toBe(0);
      }
      break;
    }
    p = sparTurn(game, p, plan.skill.response)!.practice;
  }
  expect(actions.slice(-2)).toEqual([{ blade: "追风连剑", spring: "青木缚形", breath: "归元气刃" }[main], name]);
});
