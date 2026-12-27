import { expect, it } from "vitest";
import { dispatch, migrateSave, validState, type Intent, type State } from "../src/core";
import { combatArts, isChainArt } from "../src/combat";
import { gameArts } from "../src/combat/game";
import { expeditionSession } from "../tools/expedition-simulation";
import { caveBattleCheckpoint, qiBattleCheckpoint } from "../tools/early-combat-checkpoint";
import { journeyCheckpoint, journeyPlayer } from "../tools/foundation-journey-checkpoint";
import { contestCheckpoint } from "../tools/sect-contest-checkpoint";
import { expeditionArts, expeditionRound } from "../src/expedition/combat";
import { qiArts, qiRound } from "../src/qi-journey/rules";
import { springHarvestRoute } from "../src/qi-journey/valley-trial";
import { qiNarrativeArts, qiNarrativeRound } from "../src/qi-journey/narrative";
import { foundationArts } from "../src/foundation-journey/combat-arts";
import { foundationTurn } from "../src/foundation-journey/combat";
import { practiceExchange, practiceView, startZhouPractice } from "../src/foundation-journey/zhou-sparring";
import { contestArtContext, contestRound } from "../src/sect-contest/rules";
import valley from "../docs/agency-review-20261118/valley-start.json";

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

it("护车首合弃篓会有后果，基础动作失手也能接招，旧档受创不凭空补招", () => {
  const p = expeditionSession(42, "sword");
  p.send({ type: "expedition", action: "accept" });
  p.send({ type: "expedition", action: "enter" });
  const s = p.state;
  expect(expeditionArts(s).filter(a => isChainArt(a.id)).map(a => a.id)).toEqual(["drawEdge", "offerBlood"]);
  expect(expeditionRound(s, "strike", "releaseEdge")).toBeNull();
  const drawn = play(s, { type: "expedition", action: "discern", art: "drawEdge" });
  expect(drawn.expedition).toMatchObject({ cargo: "scattered", effect: "discern" });
  expect(drawn.expedition.last).toContain("引锋入鞘");
  const banked = play(drawn, { type: "expedition", action: "guard", art: "bankEdge" });
  expect(banked.expedition.last).toContain("账页");
  const guard = play(s, { type: "expedition", action: "guard" });
  const miss = play(guard, { type: "expedition", action: "guard" });
  expect(miss.expedition).toMatchObject({ cargo: "guarded", effect: "guard" });
  expect(expeditionRound(miss, "strike", "releaseEdge")).not.toBeNull();
  miss.expedition.effect = "hurt";
  // A current encounter cannot contradict its recorded guard. Real pre-duel
  // saves only persisted the hurt effect and have no inferred stance history.
  expect(validState(miss)).toBe(false);
  delete miss.expedition.duel!.rival;
  expect(expeditionRound(migrateSave({ ...miss, version: 161 }), "strike", "releaseEdge")).toBeNull();
});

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
  let s = migrateSave(valley);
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

it("筑基沉井按本场气势触发背水，周雁回切磋只改练习副本", () => {
  const p = journeyPlayer(journeyCheckpoint());
  p.act({ kind: "travel", destination: "ferry" });
  p.act({ kind: "journeyPurpose", purpose: "longevity" });
  let s = play(p.state, { type: "foundationJourney", action: { kind: "battle", battle: "well" } });
  for (const art of path) {
    const move = combatArts[art].move;
    const forecast = foundationTurn(s, move, art)!;
    expect(foundationArts(s).find(a => a.id === art)?.hint).not.toMatch(/^ · /);
    s = play(s, { type: "foundationJourney", action: { kind: "move", move, art } });
    expect(s.foundationJourney.duel).toMatchObject({ hp: forecast.battle.hp, enemy: forecast.battle.enemy, effect: move });
  }
  const fake = { kind: "withdraw", art: "shedForce" } as const;
  expect(dispatch(s, { type: "foundationJourney", action: fake, id: "fake" })).toBe(s);
  const duel = s.foundationJourney.duel!;
  duel.hp = Math.floor(duel.maxHp! * 0.3);
  expect(foundationTurn(s, "strike", "backlash")).not.toBeNull();
  duel.hp++;
  expect(foundationTurn(s, "strike", "backlash")).toBeNull();
  const idle = p.state;
  let practice = startZhouPractice(idle);
  for (const art of path) practice = practiceExchange(practiceView(idle, practice), combatArts[art].move, art)!.practice;
  expect(practice.duel).toMatchObject({ turn: 3, effect: "strike" });
  expect(idle.foundationJourney.duel).toBeNull();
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
