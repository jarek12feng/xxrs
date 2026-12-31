import { expect, it } from "vitest";
import { dispatch, migrateSave, validState, type Intent, type State } from "../src/core";
import { combatArts } from "../src/combat";
import { gameArts } from "../src/combat/game";

import { caveBattleCheckpoint, qiBattleCheckpoint } from "../tools/early-combat-checkpoint";

import { contestCheckpoint } from "../tools/sect-contest-checkpoint";

import { qiArts, qiRound } from "../src/qi-journey/rules";
import { springHarvestRoute } from "../src/qi-journey/valley-trial";
import { qiNarrativeArts, qiNarrativeRound } from "../src/qi-journey/narrative";

import { contestArtContext, contestRound } from "../src/sect-contest/rules";
import { valleyStart } from "./scenario-fixtures";

let serial = 0;
function play(s: State, intent: Intent) {
  const cmd = { ...intent, id: "regular-chain-" + ++serial };
  const next = dispatch(s, cmd);
  expect(next).not.toBe(s);
  expect(validState(next)).toBe(true);
  expect(dispatch(next, cmd)).toBe(next);
  expect(dispatch(migrateSave(JSON.parse(JSON.stringify(s))), cmd)).toEqual(next);
  return next;
}
const path = ["drawEdge", "bankEdge", "releaseEdge"] as const;

it("古阵铜卫反击能逼出背水，未到险境不能提前放招", () => {
  let s = qiBattleCheckpoint();
  const { month, seed } = s;
  for (const art of ["offerBlood", "shedForce", "releaseEdge"] as const) {
    expect(qiRound(s, "strike", "backlash")).toBeNull();
    const action = combatArts[art].move;
    const preview = qiRound(s, action, art)!;
    s = play(s, { type: "qiJourney", action, art });
    expect(s.qiJourney.duel).toMatchObject({ hp: preview.battle.hp, enemy: preview.battle.enemy, effect: action });
  }
  expect(qiArts(s).map(a => a.id)).toContain("backlash");
  s = play(s, { type: "qiJourney", action: "strike", art: "backlash" });
  expect(s.month).toBe(month);
  expect(s.seed).toBe(seed);
  expect(s.qiJourney.duel).toBeNull();
  expect(s.qiJourney.preparations[0].wander).toBe(3);
});

it("药谷第三合截中颈鳞才有抢采机会，接招不能夹带采摘", () => {
  let s = migrateSave(valleyStart());
  for (const art of path) {
    expect(springHarvestRoute(s)).toBeNull();
    s = play(s, { type: "qiJourney", action: combatArts[art].move, art });
  }
  expect(springHarvestRoute(s)).toBe("press");
  expect(dispatch(s, { type: "qiJourney", action: "valley:harvest", art: "shedForce", id: "fake" })).toBe(s);
  const next = play(s, { type: "qiJourney", action: "valley:harvest" });
  expect(next.qiJourney.preparations[1]!.medicine).toBe(3);
  expect(next.herbs).toBe(s.herbs + 4);
});

it("药窟三合连招与实扣一致，越过前招和硬闯药床都被拒绝", () => {
  let s = caveBattleCheckpoint();
  expect(dispatch(s, { type: "qiJourney", action: "narrative:strike", art: "releaseEdge", id: "fake" })).toBe(s);
  for (const art of path) {
    expect(qiNarrativeArts(s).find(a => a.id === art)?.error).toBe("");
    const move = combatArts[art].move;
    const forecast = qiNarrativeRound(s, move, art)!;
    s = play(s, { type: "qiJourney", action: `narrative:${move}`, art });
    expect(s.qiJourney.narrative.duel).toMatchObject({ hp: forecast.battle.hp, enemy: forecast.battle.enemy, effect: move });
  }
  expect(dispatch(s, { type: "qiJourney", action: "cave:apply", id: "premature" })).toBe(s);
});

it("内比依来势决定反斩成败，虚影落空比追入空隙更危险", () => {
  const type = "sectContest";
  const entered = play(contestCheckpoint(true), { type, action: { kind: "enter" } });
  let s = play(entered, { type, action: { kind: "fight" } });
  const hits = [];
  for (const art of [...path, "shedForce", "releaseEdge"] as const) {
    const ctx = contestArtContext(s);
    expect(gameArts(ctx).find(a => a.id === art)?.error).toBe("");
    const move = combatArts[art].move;
    const quote = contestRound(s, move, art)!;
    if (art === "releaseEdge") hits.push(quote);
    s = play(s, { type, action: { kind: "move", move, art } });
    expect(s.sectContest.duel).toMatchObject({ hp: quote.battle.hp, enemy: quote.battle.enemy, effect: move });
  }
  expect(hits[0].damage).toBeLessThan(hits[1].damage);
  expect(hits[0].incoming).toBeGreaterThan(hits[1].incoming);
});
