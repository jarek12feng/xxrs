import { expect, it } from "vitest";
import { foundationCombatFixture } from "../tools/foundation-combat-fixture";
import { fixedCombatRoute, simulateMove } from "../tools/foundation-tactics-audit";
import { foundationBattleHint, foundationMoveSetup } from "../src/foundation-journey/battle-cues";
import { foundationExchange } from "../src/foundation-journey/combat";
import { expectedMove, tacticalAdjustment } from "../src/foundation-journey/tactics";

it("沉井读招保住六种搭配，强修为仍可硬闯，普通准备不能都靠连辨", () => {
  const bruteWins: string[] = [];
  for (const main of ["blade", "spring", "breath"] as const)
    for (const gear of ["sword", "vial"] as const) {
      const s = foundationCombatFixture("well", main, gear);
      const read = fixedCombatRoute(s, "read");
      expect(read.won).toBe(true);
      expect(read.moves.length).toBeLessThanOrEqual(5);
      const brute = fixedCombatRoute(s, "discern");
      if (brute.won) bruteWins.push(main);
      expect(brute.hp).toBeLessThan(read.hp);
      expect(fixedCombatRoute(foundationCombatFixture("well", main, gear, "strong"), "discern").won).toBe(true);
    }
  expect(bruteWins).toEqual(["breath", "breath"]);
});

it("阵纹熄灭后才会扑空，预告与结算一致，旧式交锋不受影响", () => {
  const s = simulateMove(foundationCombatFixture("well", "spring", "sword"), "discern")!;
  const d = s.foundationJourney.duel!;
  expect(foundationMoveSetup(s, "discern")).toContain("伤害 −40、承伤 +30");
  expect(foundationExchange(s, "discern")!.note).toContain("伤害 −40、承伤 +30");
  expect(foundationMoveSetup(s, "guard")).not.toContain("阵纹已暗");
  expect(tacticalAdjustment(s, "discern")).toMatchObject({ damage: -4, incoming: 3 });
  d.turn = 3;
  expect(tacticalAdjustment(s, "discern")).toMatchObject({ damage: 0, incoming: 0 });
  d.turn = 2;
  d.ruleset = 1;
  expect(foundationMoveSetup(s, "discern")).not.toContain("阵纹已暗");
  expect(tacticalAdjustment(s, "discern")).toMatchObject({ damage: 0, incoming: 0 });
});

it("归流阵三重来势随阵力切换，守后反击与辨后借势各有提示", () => {
  const s = foundationCombatFixture("culmination", "blade", "sword");
  const d = s.foundationJourney.duel!;
  expect(foundationBattleHint(s)).toContain("守势化劲");
  d.enemy = 1500;
  d.effect = "guard";
  expect(foundationBattleHint(s)).toContain("凝神辨影");
  d.enemy = 750;
  expect(foundationBattleHint(s)).toContain("蓄");
  d.effect = "discern";
  expect(foundationBattleHint(s)).toContain("借");
  expect(foundationBattleHint(s)).toContain("伤害 −60、承伤 +30");
});

it("归流阵按三重风势交替出招，普通准备的六种搭配都能收功", () => {
  for (const main of ["blade", "spring", "breath"] as const)
    for (const gear of ["sword", "vial"] as const) {
      let s = foundationCombatFixture("culmination", main, gear);
      for (let i = 0; i < 12 && s.foundationJourney.duel!.enemy; i++) {
        const wind = expectedMove(s);
        const repeat = s.foundationJourney.duel!.effect === wind;
        const move = !repeat ? wind : wind === "strike" ? "guard" : "strike";
        const hint = foundationBattleHint(s);
        expect(hint).toContain({ guard: "守势化劲", discern: "凝神辨影", strike: "反击" }[move]);
        s = simulateMove(s, move)!;
        expect(s, main + "/" + gear).toBeTruthy();
      }
      expect(s.foundationJourney.duel!.enemy).toBe(0);
    }
});
