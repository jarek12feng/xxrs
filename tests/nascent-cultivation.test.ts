import { expect, it } from "vitest";
import normalMiddle from "../docs/nascent-journey-20261120/normal-month3853.json";
import normalCrossing from "../docs/nascent-after-20261116/normal-save-month3533.json";
import { dispatch, migrateSave, validState, actionError } from "../src/core";
import { nascentJourneyQuote } from "../src/nascent-journey/rules";
import { cultivationProjection, realmStageLabel } from "../src/progression";
import { retreatPlan } from "../src/retreat";
import { awardNascentInsight, confirmNascentMiddle, confirmNascentLate, nascentGateAction, nascentBaseGain, nascentEvidenceCount, freshNascentGrowth, nascentCap, nascentPracticeMonth, nascentStage } from "../src/nascent-journey/growth";

it("从真实护渡档开始修婴，批量和逐月重载结算相同，前境修为独立", () => {
  const start = migrateSave(normalCrossing);
  expect(start.nascentSoul.ability).toBe("done");
  expect(start.nascentJourney.growth).toEqual(freshNascentGrowth());
  expect(actionError(start, "cultivate")).toBe("");
  const forecast = retreatPlan(start, "short");
  const command = { id: "first-nascent-retreat", type: "advance", activity: "cultivate", months: forecast.batchMonths } as const;
  const after = dispatch(start, command);
  expect(forecast.batchMonths).toBe(12);
  expect(nascentBaseGain(start, 0)).toBeCloseTo(0.32, 3);
  expect(after.nascentJourney.growth).toEqual({ cultivation: 3, remainder: 840, insight: 0 });
  expect(after.nascentJourney.growth.cultivation).toBe(forecast.batchGain);
  expect(after.age).toBe(forecast.exitAge);
  expect(after.month - start.month).toBe(12);
  expect(after.stones).toBe(start.stones);
  expect(after.outerSea.cultivation).toBe(start.outerSea.cultivation);
  expect(after.qi).toBe(start.qi);
  expect(after.cultivationRemainder).toBe(start.cultivationRemainder);
  let byMonth = start;
  for (let i = 0; i < 12; i++) {
    byMonth = migrateSave(dispatch(byMonth, { ...command, id: 'split-' + i, months: 1 }));
  }
  expect(after.nascentJourney.growth).toEqual(byMonth.nascentJourney.growth);
  expect(after.seed).toBe(byMonth.seed);
  expect(validState(after)).toBe(true);
  expect(dispatch(after, command)).toBe(after);
});

it("先积累等实证，抵达599的成长不自动突破且月数当场停止", () => {
  const s = migrateSave(normalCrossing);
  s.nascentJourney.growth.cultivation = 598;
  const plan = retreatPlan(s, 'long');
  expect(plan).toMatchObject({ batchMonths: 4, batchGain: 1, target: 599 });
  const n = dispatch(s, { id: 'cap', type: 'advance', activity: 'cultivate', months: 120 });
  expect(n.month).toBe(s.month + 4);
  expect(actionError(n, 'cultivate')).toContain('天炉');
  expect(n.nascentJourney.growth).toEqual({ cultivation: 599, remainder: 0, insight: 0 });
  expect(realmStageLabel(n)).toBe('元婴前期');
  expect(confirmNascentMiddle(n.nascentJourney.growth, false)).toBe(false);
  expect(cultivationProjection(n).batchMonths).toBe(0);
});

it("首证超过关前上限的部分储为心得，开关以后逐月消化", () => {
  const g = { cultivation: 550, remainder: 431, insight: 0 };
  awardNascentInsight(g, 180);
  expect(g).toEqual({ cultivation: 599, remainder: 0, insight: 131 });
  expect(confirmNascentMiddle(g, true)).toBe(true);
  expect(confirmNascentMiddle(g, true)).toBe(false);
  expect(nascentPracticeMonth(g, 0.3, 1)).toEqual({ cultivation: 601, insight: 130, remainder: 300 });
  const early = freshNascentGrowth();
  awardNascentInsight(early, 180);
  expect(early).toEqual({ cultivation: 180, remainder: 0, insight: 0 });
  expect(confirmNascentMiddle(early, true)).toBe(false);
  expect([0, 600, 1200, 1800, 2400].map(nascentStage)).toEqual([0, 1, 2, 2, 3]);
  expect([0, 600, 1200, 1800, 2400].map(nascentCap)).toEqual([599, 1199, 1799, 2399, 2400]);
});

it("保留寿终前的最后一个月并禁止在未返回的行旅闭关", () => {
  const s = migrateSave(normalCrossing);
  s.age = s.limit - 3;
  expect(retreatPlan(s, "long")).toMatchObject({ batchMonths: 2, remainingAtExit: 1, monthsToTarget: null });
  const away = structuredClone(s);
  away.nascentJourney.location = "ferry";
  expect(retreatPlan(away, "long").batchMonths).toBe(0);
  expect(dispatch(away, { id: "at-boat", type: "advance", activity: "cultivate", months: 120 })).toBe(away);
});

it("中期后仍能积累到1199，第二实践与两岸试航无法靠闭关跳过", () => {
  let s = migrateSave(normalCrossing);
  for (const kind of ["visitFerry", "rubNames", "flyFurnace", "readVein", "turnSea", "traceRune", "recall", "returnFerry", "returnHome"] as const)
    s = dispatch(s, { id: "route-" + kind, type: "nascentJourney", action: { kind } });
  function practiceUntilGate() {
    for (let i = 0; i < 10; i++) {
      const plan = retreatPlan(s, "long");
      if (!plan.batchMonths) return;
      const before = s.nascentJourney.growth.cultivation;
      s = migrateSave(dispatch(s, { id: "practice-" + s.month, type: "advance", activity: "cultivate", months: plan.batchMonths }));
      expect(s.nascentJourney.growth.cultivation - before).toBe(plan.batchGain);
    }
    throw Error("十次长关仍未到达关口");
  }
  practiceUntilGate();
  expect(s.nascentJourney.growth.cultivation).toBe(599);
  s = migrateSave(dispatch(s, { id: 'attain', type: 'nascentJourney', action: { kind: 'advanceMiddle' } }));
  expect(realmStageLabel(s)).toBe('元婴中期');
  practiceUntilGate();
  expect(s.nascentJourney.growth.cultivation).toBe(1199);
  expect(actionError(s, "cultivate")).toContain("两岸试航");
  expect(dispatch(s, {id:'closed',type:'advance',activity:'cultivate',months:120})).toBe(s);
});

it('古渡与行前居可安顿养婴，药庄和会馆即使未出发新章也不能就地闭关或收功', () => {
  const s = migrateSave(normalCrossing);
  s.nascentJourney.growth.cultivation = 599;
  s.nascentJourney.furnace.recalled = true;
  for (const [sea, inland, allowed] of [
    ["home", "estate", false], ["guild", "home", false], ["ferry", "home", true], ["home", "home", true],
  ] as const) {
    s.outerSea.location = sea;
    s.foundationJourney.location = inland;
    expect(!nascentJourneyQuote(s, "advanceMiddle").error).toBe(allowed);
    const training = structuredClone(s);
    training.nascentJourney.growth.cultivation = 598;
    expect(!actionError(training, "cultivate")).toBe(allowed);
    expect(retreatPlan(training, "long").batchMonths > 0).toBe(allowed);
    expect(cultivationProjection(training)).toMatchObject({ monthlyGain: 0, batchGain: allowed ? 1 : 0 });
    const first = dispatch(training, {id:"remote-retreat",type:"advance",activity:"cultivate",months:1});
    expect(first !== training).toBe(allowed);
    expect(first.nascentJourney.growth.remainder).toBe(allowed ? 340 : 0);
  }
});

it("中期正常档的两份不同实证与初次融合缩短闭关，第二证不会再次乘月率", () => {
  let s = migrateSave(normalMiddle);
  expect(s.nascentJourney.growth).toEqual({ cultivation: 600, remainder: 0, insight: 0 });
  expect(cultivationProjection(s).monthsToTarget).toBe(1469);
  for (const kind of ["visitFerry", "flySteles", "turnStone", "tieCord", "enterStone", "readStars",
    "recallStone", "returnFerry", "pairSteleForge", "chooseOrchard", "readNear", "launchBoat",
    "followBoat", "readFar", "guardReach", "workCurrent", "receiveBoat", "returnFerry", "returnHome"] as const) {
    expect(nascentJourneyQuote(s, kind).error, kind).toBe("");
    s = migrateSave(dispatch(s, {id: "ledger-" + kind + s.month, type: "nascentJourney", action: {kind}}));
  }
  expect(s.nascentJourney.growth.cultivation).toBe(900);
  expect(nascentBaseGain(s, 900)).toBeCloseTo(0.408, 3);
  expect(cultivationProjection(s).monthsToTarget).toBe(733);
  expect(retreatPlan(s, 'regular')).toMatchObject({batchMonths: 120, batchGain: 48});
  expect(retreatPlan(s, 'long')).toMatchObject({batchMonths: 600, batchGain: 244});
  const after = dispatch(s, {id: 'middle-ledger-first', type: 'advance', activity: 'cultivate', months: 600});
  expect(after.nascentJourney.growth).toEqual({cultivation: 1144, remainder: 800, insight: 0});
  expect(retreatPlan(after, 'long')).toMatchObject({batchMonths: 133, batchGain: 55});
  const gate = dispatch(after, {id: 'middle-ledger-last', type: 'advance', activity: 'cultivate', months: 600});
  expect(gate.month - s.month).toBe(733);
  expect(gate.stones).toBe(s.stones);
  expect(gate.nascentJourney.growth).toEqual({cultivation: 1199, remainder: 0, insight: 0});
  expect(nascentGateAction(gate)).toBe("advanceLate");
  const late = migrateSave(dispatch(gate, {id: "late-room", type: "nascentJourney", action: {kind: "advanceLate"}}));
  expect(late.nascentJourney.growth.cultivation).toBe(1200);
  expect(validState(late)).toBe(true);
});

it("先修满再探索可把第二证与融合带入后期，三种实证的月率只加一次", () => {
  const s = migrateSave(normalMiddle);
  const j = s.nascentJourney;
  j.growth.cultivation = 1199;
  j.valley.outcome = "seed";
  awardNascentInsight(j.growth, 180);
  awardNascentInsight(j.growth, 120);
  expect(j.growth.insight).toBe(300);
  expect(confirmNascentLate(j.growth, false)).toBe(false);
  expect(nascentGateAction(s)).toBeNull();
  j.voyage.returned = true;
  expect(nascentGateAction(s)).toBe("advanceLate");
  expect(confirmNascentLate(j.growth, true)).toBe(true);
  expect(confirmNascentLate(j.growth, true)).toBe(false);
  expect(realmStageLabel(s)).toBe("元婴后期");
  expect(nascentBaseGain(s, 1200)).toBeCloseTo(0.51, 3);
  expect(nascentPracticeMonth(j.growth, 0.51, 1)).toEqual({cultivation: 1201, remainder: 510, insight: 299});
  j.steles.recalled = true;
  expect(nascentBaseGain(s, 1200)).toBeCloseTo(0.51, 3);
  j.furnace.recalled = false;
  expect(nascentBaseGain(s, 1200)).toBeCloseTo(0.51, 3);
  expect(nascentEvidenceCount(j)).toBe(2);
  j.growth.cultivation = 1799;
  expect(nascentGateAction(s)).toBeNull();
  expect(retreatPlan(s, 'long').batchMonths).toBe(0);
  expect(actionError(s, 'cultivate')).toContain('去旧界闸半开天门');
});

it("低资质散修与将尽寿元仍可用两份实证减轻后期积累，但不会预支寿终当月收益", () => {
  const s = migrateSave(normalMiddle);
  s.root = 4;
  s.journey.main = null;
  s.stones = 0;
  awardNascentInsight(s.nascentJourney.growth, 180);
  awardNascentInsight(s.nascentJourney.growth, 120);
  expect(nascentBaseGain(s, 900)).toBeCloseTo(0.312, 3);
  expect(cultivationProjection(s).monthsToTarget).toBe(959);
  s.age = s.limit - 121;
  const projection = cultivationProjection(s, undefined, 120);
  expect(projection.monthsToTarget).toBeNull();
  expect(projection.batchGain).toBe(16);
  expect(retreatPlan(s, 'long')).toMatchObject({batchMonths: 120, remainingAtExit: 1, batchGain: 16});
});
