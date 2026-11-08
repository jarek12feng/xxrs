import { expect, it } from "vitest";
import {
  battleMargin,
  grantMarginReward,
  MARGIN_STUDY_CAP,
} from "../src/battle-margin";
import { dispatch } from "../src/core";
import { expeditionSession } from "../tools/expedition-simulation";
import { foundationCombatFixture } from "../tools/foundation-combat-fixture";
import { foundationPower } from "../src/foundation-journey/combat";
import { createCultivator as createGame } from "../tools/cultivator-fixture";
import { startBattle } from "../src/combat";
import { encounters } from "../src/expedition/content";

it("grades a settled battle by remaining vigor and turns, never by win/loss", () => {
  expect(battleMargin({ hp: 14, turn: 5 }, 20, 12)).toBe("clean");
  expect(battleMargin({ hp: 8, turn: 5 }, 20, 12)).toBe("steady");
  // Late but unhurt enough: the tempo check keeps it steady.
  expect(battleMargin({ hp: 6, turn: 8 }, 20, 12)).toBe("steady");
  // Spent and slow: no extra reward, the battle still counts as won elsewhere.
  expect(battleMargin({ hp: 5, turn: 11 }, 20, 12)).toBeNull();
  expect(battleMargin({ hp: 0, turn: 2 }, 20, 12)).toBeNull();
  // Healing can push vigor past the entry value; the ratio is clamped.
  expect(battleMargin({ hp: 30, turn: 3 }, 20, 12)).toBe("clean");
});

it("pays one study point only on a clean win, and nothing once knowledge is full", () => {
  const draft = { study: 2 };
  expect(grantMarginReward(draft, { hp: 18, turn: 3 }, 20, 12)).toContain("心得 +1");
  expect(draft).toEqual({ study: 3 });
  const full = { study: MARGIN_STUDY_CAP };
  expect(grantMarginReward(full, { hp: 18, turn: 3 }, 20, 12)).toBe("");
  expect(full).toEqual({ study: MARGIN_STUDY_CAP });
  // A long, bruising win still counts as a win; it just teaches nothing extra.
  expect(grantMarginReward({ study: 2 }, { hp: 8, turn: 6 }, 20, 12)).toBe("");
  expect(grantMarginReward({ study: 2 }, { hp: 4, turn: 11 }, 20, 12)).toBe("");
});

it("an unhurried escort clear returns the margin in the same result line", () => {
  const p = expeditionSession();
  p.prepare();
  p.send({ type: "expedition", action: "accept" });
  p.send({ type: "expedition", action: "enter" });
  const duel = p.state.expedition.duel!;
  duel.enemy = 1;
  duel.hp = 999;
  const study = p.state.study;
  const pattern = encounters[0]!.pattern;
  p.send({ type: "expedition", action: pattern[duel.turn % pattern.length] });
  expect(p.state.expedition.cleared).toBe(1);
  // The session helper immediately records the escort reward, so the margin is read from study.
  expect(p.state.study).toBe(Math.min(MARGIN_STUDY_CAP, study + 1));
});

it("only the first foundation clear pays a margin; a rematch does not", () => {
  const base = foundationCombatFixture("well", "spring", "vial");
  base.study = 2;
  base.foundationJourney.duel!.enemy = 1;
  base.foundationJourney.duel!.hp = foundationPower(base).hp;
  const first = dispatch(base, {
    type: "foundationJourney",
    action: { kind: "move", move: "guard" },
    id: "margin-first",
  });
  expect(first.foundationJourney.duel).toBeNull();
  expect(first.foundationJourney.last).toContain("收势干净");
  expect(first.study).toBe(3);
  const again = foundationCombatFixture("well", "spring", "vial");
  again.study = 2;
  again.foundationJourney.duel!.enemy = 1;
  again.foundationJourney.duel!.hp = foundationPower(again).hp;
  again.foundationJourney.won = ["well"];
  const second = dispatch(again, {
    type: "foundationJourney",
    action: { kind: "move", move: "guard" },
    id: "margin-again",
  });
  expect(second.foundationJourney.duel).toBeNull();
  expect(second.foundationJourney.last).not.toContain("收势干净");
  expect(second.study).toBe(2);
  // The challenge's own clear reward still lands; only the margin line is withheld.
  expect(second.foundationJourney.last).not.toContain("余势");
});

it("a qi trial settled without chasing the blocker still reads the margin", () => {
  const s = createGame("余势验收", "wood", 42);
  s.qi = 130;
  s.qiJourney.trial = "wander";
  s.qiJourney.trialProgress = 2;
  s.qiJourney.node = 1;
  s.qiJourney.preparations[0]!.wander = 2;
  s.qiJourney.duel = { ...startBattle(999, 1), effect: "none" };
  const study = s.study;
  const out = dispatch(s, {
    type: "qiJourney",
    action: "discern",
    id: "margin-trial",
  });
  expect(out.qiJourney.trial).toBeNull();
  expect(out.qiJourney.last).toContain("收势干净");
  expect(out.study).toBe(Math.min(MARGIN_STUDY_CAP, study + 1));
});
