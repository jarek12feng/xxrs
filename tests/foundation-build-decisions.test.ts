import { expect, it } from "vitest";
import { dispatch, type State } from "../src/core";
import type { Move } from "../src/combat";
import {
  foundationPower,
  foundationTurn,
} from "../src/foundation-journey/combat";
import { combatFeedback } from "../src/foundation-journey/feedback";
import { expectedMove } from "../src/foundation-journey/tactics";
import { foundationCombatFixture } from "../tools/foundation-combat-fixture";
import { findCombatRoute } from "../tools/foundation-tactics-audit";

const encounters = ["well", "rank5", "culmination"] as const;
const mains = ["spring", "blade", "breath"] as const;
const preparations = [
  "low",
  "normal",
  "strong",
  "no-grass",
  "injured",
] as const;
const strategies = ["read", "counter", "guard", "strike", "discern"] as const;
type Strategy = (typeof strategies)[number];

function choose(s: State, strategy: Strategy): Move {
  const d = s.foundationJourney.duel!;
  if (strategy === "counter")
    return d.effect === "discern" ? "strike" : "discern";
  if (strategy !== "read") return strategy;
  const response = expectedMove(s);
  // At the last gate the field warns about repeating a move in a sustained wind.
  if (d.id === "culmination" && d.effect === response)
    return response === "strike" ? "guard" : "strike";
  return response;
}

function fight(start: State, strategy: Strategy | Move[]) {
  let s = start;
  const path: Move[] = [];
  while (s.foundationJourney.duel && path.length < 12) {
    const move =
      typeof strategy === "string"
        ? choose(s, strategy)
        : strategy[path.length]!;
    path.push(move);
    const command = {
      type: "foundationJourney",
      id: "build-" + path.length,
      action: { kind: "move", move },
    } as const;
    const preview = foundationTurn(s, move)!;
    const after = dispatch(s, command);
    const turn = combatFeedback(s, after, command);
    if (!turn) throw Error("未结算交锋 " + path.join("/"));
    expect(turn.outcome).toBe(preview.outcome);
    expect(turn.player.after).toBe(preview.battle.hp);
    expect(turn.enemy.after).toBe(preview.battle.enemy);
    expect(after.herbs).toBe(preview.remainingHerbs);
    if (turn.outcome !== "ongoing")
      return {
        win: turn.outcome === "win",
        hp: turn.player.after,
        turns: path.length,
        injury: after.injury - start.injury,
        grass: start.herbs - after.herbs,
        path,
        after,
      };
    s = after;
  }
  throw Error("十二合后仍未结算");
}

it.each(["rank1", "rank2", "rank3", "rank4", "rank5"] as const)(
  "%s 等投入三主修两主器不能只靠同一基础招式过榜", id => {
    for (const main of mains) for (const gear of ["vial", "sword"] as const) {
      const start = foundationCombatFixture(id, main, gear);
      const ranks = ["rank1", "rank2", "rank3", "rank4", "rank5"] as const;
      start.foundationJourney.board.wins = ranks.slice(0, ranks.indexOf(id));
      for (const move of ["guard", "strike", "discern"] as const)
        expect(fight(start, move).win, [main, gear, move].join("/")).toBe(false);
      if (id === "rank3") expect(fight(start, "read").win, [main, gear].join("/")).toBe(true);
    }
  },
);

it.each(encounters)(
  "%s 等投入三主修均有制胜路线，断草或受伤时仍按实际消耗结算",
  (encounter) => {
    for (const gear of ["sword", "vial"] as const)
      for (const main of mains)
        for (const prep of preparations) {
          const controlled = prep === "low" || prep === "injured";
          const start = foundationCombatFixture(
            encounter,
            main,
            gear,
            controlled ? "normal" : prep,
          );
          if (encounter === "rank5")
            start.foundationJourney.board.wins = [
              "rank1",
              "rank2",
              "rank3",
              "rank4",
            ];
          if (prep === "low") start.growth.training[main]--;
          if (prep === "injured") start.injury = 2;
          const duel = start.foundationJourney.duel!;
          duel.hp = duel.maxHp = foundationPower(start).hp;
          const plan =
            prep === "normal" ? findCombatRoute(start)?.moves : undefined;
          if (prep === "normal") expect(plan).toBeDefined();
          for (const strategy of [...strategies, ...(plan ? [plan] : [])]) {
            const label = [
              encounter,
              gear,
              main,
              prep,
              Array.isArray(strategy) ? "plan" : strategy,
            ].join("/");
            const { after, ...result } = fight(start, strategy);
            if (process.env.P1_MATRIX)
              console.log(label, JSON.stringify(result));
            expect(result.grass, label).toBeGreaterThanOrEqual(0);
            expect(result.grass, label).toBeLessThanOrEqual(start.herbs);
            expect(result.injury, label).toBe(result.win ? 0 : 2);
            if (prep !== "normal") continue;
            if (Array.isArray(strategy)) {
              expect(result.win, label).toBe(true);
              expect(fight(start, strategy).after, label).toEqual(after);
            } else if (strategy === "read" && encounter !== "rank5") {
              expect(result.win, label).toBe(true);
            } else if (
              encounter !== "well" &&
              ["guard", "strike", "discern"].includes(strategy)
            ) {
              expect(result.win, label).toBe(false);
            }
          }
        }
  },
);

it("沉井长春诀同样五合，换一次守势能用灵草换更多余势", () => {
  const start = foundationCombatFixture("well", "spring", "vial");
  const direct = fight(start, "read");
  const protect = fight(start, [
    "discern",
    "guard",
    "strike",
    "guard",
    "strike",
  ]);
  expect(direct).toMatchObject({ win: true, grass: 0 });
  expect(protect).toMatchObject({ win: true, grass: 1, turns: direct.turns });
  expect(protect.hp).toBeGreaterThan(direct.hp);
});
