// @vitest-environment happy-dom

import { expect, it } from "vitest";
import { createGame, dispatch, validState, type Intent, type State } from "../src/core";
import { arrayRetreat } from "../src/retreat";
import { journeyPlayer, replayJourney } from "../tools/foundation-journey-checkpoint";
import { foundationStep } from "../tools/foundation-playthrough";
import { seekerStep } from "../tools/initiation-policy";
import { originDeadline } from "../src/origin-road/window";
import { originEncounter } from "../src/foundation-journey/origin-encounter";
import { growthQuote } from "../src/foundation-journey/growth";

type Player = ReturnType<typeof journeyPlayer>;
function until(p: Player, done: (s: State) => boolean, step: (s: State) => Intent) {
  for (let i = 0; !done(p.state); i++) {
    const before = p.state, intent = step(before);
    if (i > 450 || p.send(intent) === before)
      throw Error(`第 ${before.month} 月未能继续 ${JSON.stringify(intent)}`);
  }
}

// Walk the same fresh game up to the moment the player can spend the guide.
function approach(path: State["path"]) {
  const p = journeyPlayer(createGame("归舟", path, 42, "sturdy", "male"));
  until(p, s => s.adventure.step === "done", s => foundationStep(s));
  until(p, s => !seekerStep(s), s => seekerStep(s)!);
  for (const action of ["thanks", "market", "talk", "accept"] as const) p.send({ type: "road", action });
  p.send({ type: "supplies" });
  for (const action of ["deliver", "invite", "pass", "inspect", "camp", "friend"] as const)
    p.send({ type: "road", action });
  until(p, s => s.qiJourney.gates === 2, s => foundationStep(s));
  until(p, s => s.qi >= 320, s => {
    const q = arrayRetreat(s, "long", 320);
    return q.work ? { type:"advance", activity:"work", months: Math.min(12, q.work) }
      : { type:"advance", activity:"cultivate", months: q.plan.batchMonths, spiritArray: true };
  });
  until(p, s => s.stones >= 40, () => ({ type:"advance", activity:"work", months:1 }));
  expect(p.state.month).toBeLessThanOrEqual(originDeadline(p.state.qiJourney.originRoad!));
  return p.state;
}

function arrival(start: State, decision: "save" | "cash" | "pass") {
  const p = journeyPlayer(start);
  const estate = start.path === "wood";
  if (decision !== "pass") p.send({
    type: "qiJourney", action: decision === "cash" ? "road:cash" : estate ? "road:root" : "road:chase",
  });
  until(p, s => s.journey.settled, s => foundationStep(s));
  until(p, s => s.sense >= 12, () => ({ type:"advance", activity:"meditate", months:3 }));
  until(p, s => s.study >= 4, () => ({ type:"advance", activity:"study", months:2 }));
  until(p, s => s.stones >= 100, () => ({ type:"advance", activity:"work", months:12 }));
  until(p, s => s.foundation >= 24, () => ({ type:"prepare", kind:"retreat" }));
  until(p, s => s.herbs >= 12, () => ({ type:"supplies" }));
  for (const action of ["pass", "challenge", "lookout", "survey"] as const) p.send({ type:"road", action });
  p.act({ kind:"meetHeroine", method:"insight" });
  const q = journeyPlayer(replayJourney(p.state, false, "spring"), true);
  q.act({ kind:"travel", destination:"ferry" });
  q.fight("well");
  q.act({ kind:"inherit", technique:"spring" });
  q.fight("exit");
  q.act({ kind:"ferryOutcome", outcome:"escort" });
  q.cultivate(200);
  q.act({ kind:"travel", destination: estate ? "estate" : "frontier" });
  return q.state;
}

it.each(["cash", "pass"] as const)("%s 未救人不能冒领旧人接应，行商与轮值各有代价", decision => {
  const s = arrival(approach(decision === "cash" ? "wood" : "sword"), decision);
  const encounter = originEncounter(s)!, route = encounter.route;
  expect(encounter.offers).toHaveLength(1);
  const method = decision === "cash" ? "hireCart" : "restoreWay";
  expect(encounter.offers[0].method).toBe(method);
  const action = { kind:"routePrepare", route, method } as const;
  const quote = growthQuote(s, action);
  expect(quote.error).toBe("");
  expect(quote.months).toBe(decision === "cash" ? 0 : 3);
  expect(quote.stones).toBe(decision === "cash" ? 80 : 0);
  if (decision === "cash") expect(growthQuote({ ...s, stones:79 }, action).error).toContain("还缺");
  else expect(encounter.observation).toContain("旧约已过");
  const n = dispatch(s, { id:"road-payoff", type:"foundationJourney", action });
  expect(n.month).toBe(s.month + quote.months);
  expect(n.stones).toBe(s.stones - quote.stones);
  expect(n.foundationJourney.growth.routes[route].choice).toBe(decision === "cash" ? "swift" : "careful");
  expect(originEncounter(n)).toBeUndefined();
  expect(validState(n)).toBe(true);
  expect(growthQuote(s, { ...action, method:route === "estate" ? "divideBed" : "doubleLine" }).error).toBeTruthy();
}, 30000);
