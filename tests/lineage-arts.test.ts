import { expect, it } from "vitest";
import { createGame } from "../src/core";
import { gameArtContext, gameArts } from "../src/combat/game";
import { combatArtError, applyCombatArt, combatArts, knownCombatArts } from "../src/combat/arts";
import { openingProblem, reservedHerbs } from "../src/combat/auto-plan";
import { manualCast } from "../src/combat/manual-arts";
import { duelCast, duelExchange, planDuel, startDuelPools } from "../src/combat/duel";
import { ordinary } from "../src/combat/ordinary";
import { rivalStyles } from "../src/combat/rivals";
import { contestStyles } from "../src/sect-contest/styles";
import { spar, sparTurn } from "../src/combat/spar";

const rows = [
  ["hallSword", "blade", "guard", "strike", "太白剑经", "unite"],
  ["hallFlow", "spring", "discern", "guard", "双流养息诀", "twins"],
  ["wellSword", "blade", "discern", "strike", "剑经分流", "divide"],
  ["wellRoot", "spring", "strike", "guard", "长春续脉", "vein"],
  ["wellAxis", "breath", "strike", "discern", "归元定枢", "axis"],
  ["coreSword", "blade", "guard", "discern", "剑意金丹", "frost"],
  ["coreSeed", "spring", "discern", "strike", "生生金丹", "lotus"],
  ["coreOrbit", "breath", "strike", "guard", "混元金丹", "orbit"],
] as const;
it.each(rows)(
  "%s 只凭已取得的师门、井痕或丹纹出招，检查前式、耗材与动效",
  (id, main, previous, tell, source, effect) => {
    const s = createGame("云霄", "sword", 42, "insightful", "male");
    s.realm = 1;
    s.journey.main = main;
    s.herbs = 1;
    const ctx = () =>
      gameArtContext(s, {
        previous,
        tell,
        opponent: "human",
        dueling: { playerMana: 2, mana: 4, uses: 1, focus: 0 },
      });
    const known = () => knownCombatArts(ctx()).includes(id);
    expect(known()).toBe(false);
    if (id.startsWith("hall")) {
      s.journey.branch = main === "blade" ? "jian" : "dan";
      expect(known()).toBe(false);
      s.journey.rank = 1;
    } else if (id.startsWith("well")) {
      s.foundationJourney.inheritance = main;
    } else {
      s.daoLineage = { form: main, temperedAt: 1, formedAt: 2 };
      expect(known()).toBe(false);
      s.realm = 2;
    }
    expect(known()).toBe(true);
    expect(knownCombatArts({ ...ctx(), dueling: undefined })).not.toContain(id);
    expect(combatArtError(ctx(), id)).toBe("");
    expect(combatArtError({ ...ctx(), previous: "none" }, id)).toBeTruthy();
    expect(combatArtError({ ...ctx(), dueling: { ...ctx().dueling!, playerMana: 1 } }, id)).toContain("灵力");
    expect(openingProblem([previous, id], "")).toBe("");
    expect(openingProblem([tell, id], "")).toBeTruthy();
    expect(manualCast(main, tell, id)).toMatchObject({ technique: source, effect, intensity: "burst" });
    expect(gameArts(ctx()).find((a) => a.id === id)?.hint).toContain(source);
    const hit = applyCombatArt(ctx(), id, 20, 20);
    const miss = applyCombatArt({ ...ctx(), tell: previous }, id, 20, 20);
    expect(hit.damage - hit.incoming + hit.healing).toBeGreaterThan(miss.damage - miss.incoming + miss.healing);
    expect(hit.herbs).toBe(reservedHerbs([id]));
    expect(miss.herbs).toBe(hit.herbs);
    if (hit.herbs) expect(combatArtError({ ...ctx(), herbs: 0 }, id)).toContain("灵草");
    expect(hit.note).toContain(combatArts[id].name);
    if (id === "coreOrbit") expect(applyCombatArt(ctx(), id, 20, 0).damage).toBeLessThan(hit.damage);
    if (id === "wellAxis")
      expect(applyCombatArt({ ...ctx(), opponent: "array" }, id, 20, 20).damage).toBeGreaterThan(hit.damage);
    s.journey.main = main === "blade" ? "spring" : "blade";
    expect(known()).toBe(id.startsWith("core"));
  },
);
it.each([
  ["温序", 1, "hallFlow"],
  ["沈砺", 2, "hallSword"],
] as const)("%s 内比与玩家沿用同一门派招式", (_, index, id) => {
  const style = contestStyles[index]!;
  const skill = style.skills.find((a) => a.name === combatArts[id].name)!;
  expect(duelCast({ style, skill })).toMatchObject({
    effect: manualCast(null, "", id)!.effect,
    technique: style.technique,
  });
});
it.each([
  ["纪闻霜", "照霜门", "blade", "gg", "frost"],
  ["顾沧遥", "澄渊宗", "body", "ss", "orbit"],
  ["程砚舟", "衡璇院", "array", "dd", "axis"],
  ["叶问苓", "衡璇院", "renew", "gg", "lotus"],
] as const)("%s 与同门按已提交的招式判断，截招能破势", (key, sect, school, history, effect) => {
  for (const style of [rivalStyles[key], ordinary({ school, sect, realm: 2, temper: "patient" })]) {
    const pools = { ...startDuelPools(style), focus: style.focus };
    const view = { pools, remaining: 0.8, preferred: "strike" as const, turn: 3, history, cornered: false };
    const plan = planDuel(style, view);
    expect(duelCast(plan)).toMatchObject({ effect, technique: style.technique });
    expect(duelCast(planDuel(style, { ...view, history: "sd" })).effect).not.toBe(effect);
    expect(duelCast(planDuel(style, { ...view, pools: { ...pools, focus: 0 } })).effect).not.toBe(effect);
    const hit = duelExchange(
      plan,
      { hp: 80, enemy: 80, turn: 3 },
      { move: plan.skill.response, answered: true, intercept: false },
      () => ({ incoming: 4, damage: 11, herbs: 0, healing: 0, note: "" }),
    )!;
    expect(hit.impact).toBe("break");
    expect(hit.dueling.focus).toBe(0);
    expect(hit.dueling.mana).toBe(pools.mana - 2);
  }
});
it("金丹切磋按双方法力和境界结算，主角更换主修仍能引动本命丹纹", () => {
  const s = createGame("陆和", "sword", 42, "insightful", "male");
  s.realm = 2;
  s.foundation = 24;
  s.conclave.stage = 2;
  s.journey.main = "blade";
  s.daoLineage = { form: "breath", temperedAt: 1, formedAt: 2 };
  const foe = ordinary({ school: "blade", sect: "照霜门", realm: 2, temper: "bold" });
  const p = spar(s, foe);
  expect(sparTurn(s, p, "guard", "coreOrbit")).toBeNull();
  const a = sparTurn(s, p, "strike")!.practice;
  const b = sparTurn(s, a, "guard", "coreOrbit")!;
  expect(b.practice.battle.rival.pools.playerMana).toBe(4);
  expect(b.exchange.note).toContain(combatArts.coreOrbit.name);
  expect(sparTurn(s, a, "guard", "coreOrbit")).toEqual(b);
});
