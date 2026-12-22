import { expect, it } from "vitest";
import { createGame, dispatch, migrateSave, validState, type State } from "../src/core";
import { cultivationMonth, cultivationProjection, incidentalPractice } from "../src/progression";
import { spiritArray } from "../src/progression/spirit-array";
import { arrayRetreat, retreatPlan } from "../src/retreat";
import { journeyCheckpoint } from "../tools/foundation-journey-checkpoint";
import golden from "../docs/tideblade-continuation-20261113/normal-save-month2976.json";
import nascent from "../docs/nascent-after-20261116/normal-save-month3533.json";
import { foundationStep } from "../tools/foundation-playthrough";

function lateQi() {
  let s = createGame("明川", "wood", 42, "insightful", "male");
  for (let n = 0; n < 450; n++) {
    const c = foundationStep(s);
    if (s.qi >= 240 && c.type === "advance" && c.activity === "cultivate") return s;
    s = dispatch(s, { ...c, id: "fund-" + n });
  }
  throw Error("未到炼气后期");
}

function retreat(s: State, months: number, id = "paid") {
  return dispatch(s, { type: "advance", activity: "cultivate", months, id, spiritArray: true });
}
it("各境布阵按月扣款，预估、整段与逐月读档结算相同，出关不续费", () => {
  const samples = [lateQi(), journeyCheckpoint(), migrateSave(golden), migrateSave(nascent)];
  for (const [realm, s] of samples.entries()) {
    expect(s.realm).toBe(realm);
    s.stones = 36 * spiritArray(s).cost;
    const before = structuredClone(s);
    const q = arrayRetreat(s, "long");
    expect(q.plan.batchMonths).toBeGreaterThan(0);
    expect(q.plan.batchMonths).toBeLessThanOrEqual(36);
    const months = q.plan.batchMonths;
    const one = retreat(s, months);
    expect(one.month).toBe(s.month + months);
    expect(one.age).toBe(q.plan.exitAge);
    expect(one.stones).toBe(s.stones - q.total);
    expect(cultivationProjection(one).current).toBe(q.plan.current + q.plan.batchGain);
    expect(q.plan.batchGain).toBeGreaterThan(retreatPlan(s, "long", undefined, months).batchGain);
    expect(validState(one)).toBe(true);
    expect(retreat(one, months)).toBe(one);
    let split = s;
    for (let n = 0; n < months; n++) split = migrateSave(retreat(split, 1, "one-" + n));
    for (const key of ["age", "seed", "stones", "cultivationRemainder", "qi", "foundationJourney", "outerSea", "nascentJourney"] as const)
      expect(one[key]).toEqual(split[key]);
    const free = dispatch(one, { type:"advance", activity:"cultivate", months:1, id:"free" });
    expect(free.stones).toBe(one.stones);
    expect(s).toEqual(before);
  }
});

it("按真实余额与余寿复核报价，禁止伪造、未决事件和死亡后布阵", () => {
  const s = journeyCheckpoint();
  s.stones = spiritArray(s).cost;
  expect(retreat(s, 2)).toBe(s);
  expect(retreat(s, 1).stones).toBe(0);
  expect(dispatch(s, {type:"advance",activity:"work",months:1,id:"bad",spiritArray:true})).toBe(s);
  expect(retreat(Object.assign(s, {age:s.limit-1}), 1)).toBe(s);
  const dead = dispatch(s, {type:"advance",activity:"cultivate",months:1,id:"end"});
  expect(dead.status).toBe("dead");
  expect(retreat(dead, 1)).toBe(dead);
  const start = lateQi();
  start.stones = 100;
  start.story.stage = "waiting";
  start.story.deadline = start.month + 2;
  const n = retreat(start, 12);
  expect(n.month - start.month).toBe(2);
  expect(n.pending?.kind).toBe("departure");
  expect(n.stones).toBe(98);
  expect(retreat(n, 1, "blocked")).toBe(n);
});

it("根基节省阵费、剑意增加阵效，创伤压低御阵收益，晚期劳作不取代吐纳", () => {
  const s = journeyCheckpoint();
  s.foundation = 24;
  const wood = spiritArray(s);
  const sword = spiritArray({ ...s, path: "sword", mastery: 12 });
  expect(wood.cost).toBeLessThan(sword.cost);
  expect(sword.bonus).toBeGreaterThan(wood.bonus);
  expect(spiritArray({...s,sense:24,spirit:{...s.spirit,trauma:2}}).bonus)
    .toBeLessThan(spiritArray({...s,sense:24}).bonus);
  const q = lateQi();
  q.cultivationRemainder = 0;
  q.journey.main = "breath";
  const work = incidentalPractice(q, "work");
  expect(work.remainder).toBeGreaterThan(0);
  const rate = (n:State) => cultivationMonth(n).gain * 240 + cultivationMonth(n).remainder;
  expect(work.gain * 240 + work.remainder).toBeLessThan(rate(q));
  expect(rate({...q, foundationSetback:{streak:1}})).toBeGreaterThan(rate(q));
});

it("金丹根基降低整关开支，剑意同时提高阵速与阵费", () => {
  const base = migrateSave(golden);
  expect(base.realm).toBe(2);
  const wood = { ...base, path: "wood" as const };
  const sword = { ...base, path: "sword" as const };
  const rooted = spiritArray({ ...wood, foundation: 24 });
  const basic = spiritArray({ ...wood, foundation: 0 });
  expect(rooted.cost).toBeLessThan(basic.cost * 0.6);
  const sharp = spiritArray({ ...sword, mastery: 12 });
  const dull = spiritArray({ ...sword, mastery: 0 });
  expect(sharp.cost).toBeGreaterThan(dull.cost);
  expect(sharp.bonus).toBeGreaterThan(dull.bonus);
});

import { arrayReserve } from "../src/progression/array-reserve";
it("两关阵费按已有灵石抵扣，筹款不能跨预留日或透支余寿", () => {
  const s = migrateSave(nascent);
  const q = arrayRetreat(s, "long");
  const months = Math.min(q.full.duration * 2, q.full.monthsToTarget!);
  s.stones = months * q.cost - 10 * q.wage;
  const plan = () => arrayReserve(s, arrayRetreat(s, "long"));
  expect(plan()).toEqual({ work: 10, months, balance: 0 });
  expect(arrayReserve(s, arrayRetreat(s, "long"), months + 9)).toBeUndefined();
  s.limit = s.age + months + 10;
  expect(plan()).toBeUndefined();
});
