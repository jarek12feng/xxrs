import { createCultivator as createGame } from "../tools/cultivator-fixture";
import { expect, it } from "vitest";
import { actionReceipt } from "../src/action-feedback";
import { dispatch, migrateSave, actionError, validState } from "../src/core";
import {
  retreatDurations,
  retreatPlan,
  type RetreatPace,
} from "../src/retreat";
import { journeyCheckpoint, journeyPlayer } from "../tools/foundation-journey-checkpoint";
import { conclaveCheckpoint } from "../tools/conclave-checkpoint";
import { foundationMiddleRetreat } from "../src/foundation-journey/middle-retreat";

function departedFerry() {
  const p = journeyPlayer(journeyCheckpoint());
  p.act({ kind: "travel", destination: "ferry" });
  p.fight("well");
  p.act({ kind: "inherit", technique: "spring" });
  p.fight("exit");
  p.act({ kind: "ferryOutcome", outcome: "escort" });
  expect(p.state.foundationJourney.cultivation).toBeLessThan(200);
  return p.state;
}

it("reaches middle foundation in one planned advance with the same monthly results as ordinary batches", () => {
  const s = departedFerry();
  const plan = foundationMiddleRetreat(s)!;
  expect(plan.error).toBe("");
  expect(plan.batchMonths).toBeGreaterThan(120);
  const ordinary = { id: "unbounded", type: "advance", activity: "cultivate", months: plan.batchMonths } as const;
  const toMiddle = { ...ordinary, until: "foundationMiddle" } as const;
  expect(dispatch(s, ordinary)).toBe(s);
  expect(dispatch(s, { ...toMiddle, months: plan.batchMonths + 1 })).toBe(s);
  expect(dispatch(s, { ...toMiddle, activity: "work" })).toBe(s);
  const next = dispatch(s, toMiddle);
  let batches = s;
  for (let done = 0; done < plan.batchMonths; done += 60)
    batches = dispatch(batches, { ...ordinary, id: `batch-${done}`, months: Math.min(60, plan.batchMonths - done) });
  expect(next.foundationJourney.cultivation).toBe(200);
  expect(next).toEqual({ ...batches, seen: next.seen });
  expect(validState(next)).toBe(true);
  expect(foundationMiddleRetreat(next)).toBeNull();
  expect(dispatch(next, toMiddle)).toBe(next);
});

it("stops at an upcoming mandatory event and preserves the other time boundaries", () => {
  const s = departedFerry();
  s.sectContest = { ...s.sectContest, stage: "preparing", starts: s.month + 2, reminded: false };
  const plan = foundationMiddleRetreat(s)!;
  expect(plan).toMatchObject({ batchMonths: 2, stopsForStory: true, error: "" });
  const command = { id: "open-contest", type: "advance", activity: "cultivate", until: "foundationMiddle", months: 2 } as const;
  const interrupted = dispatch(s, command);
  expect(interrupted.month).toBe(s.month + 2);
  expect(interrupted.foundationJourney.cultivation).toBe(s.foundationJourney.cultivation + plan.batchGain);
  expect(interrupted.sectContest.reminded).toBe(true);
  expect(dispatch(interrupted, { ...command, id: "past-opening" })).toBe(interrupted);
  const veryOld = { ...s, age: s.limit - 2 };
  expect(foundationMiddleRetreat(veryOld)).toMatchObject({ monthsToTarget: null });
  expect(dispatch(veryOld, { ...command, months: 1 })).toBe(veryOld);
  const beforeLeaving = { ...s, foundationJourney: { ...s.foundationJourney, ferry: 3 as const } };
  expect(dispatch(beforeLeaving, command)).toBe(beforeLeaving);
});

it("forecasts the known gathering letter interruption instead of the full retreat", () => {
  const s = conclaveCheckpoint();
  s.month = s.outerSea.notice! + 559;
  s.outerSea.reminded = false;
  const p = retreatPlan(s, 'regular');
  expect(p.batchMonths).toBe(41);
  expect(p.stopsForMeeting).toBe(true);
  const next = dispatch(s, {id:'letter-retreat',type:'advance',activity:'cultivate',months:p.batchMonths});
  expect(next.age).toBe(p.exitAge);
  expect(next.outerSea.cultivation - s.outerSea.cultivation).toBe(p.batchGain);
  expect(next.outerSea.reminded).toBe(true);
  expect(retreatPlan(next, 'regular').batchMonths).toBe(60);
});

it("stops the default late-foundation retreat at the circulation milestone", () => {
  const s = journeyCheckpoint('male', true);
  s.foundationJourney.cultivation = 492;
  s.foundationJourney.condensation = false;
  s.foundationJourney.won = s.foundationJourney.won.filter(x => x !== 'culmination');
  const plan = retreatPlan(s, 'long');
  expect(plan.target).toBe(500);
  const next = dispatch(s, { id:'circulation-retreat', type:'advance', activity:'cultivate', months:plan.batchMonths });
  expect(next.foundationJourney.cultivation).toBe(500);
  expect(next.age).toBe(plan.exitAge);
  expect(retreatPlan(s, 'long', 599).target).toBe(599);
});

it("scales player choices by realm and stage including golden early practice", () => {
  const s = createGame("闭关", "wood");
  expect(retreatDurations(s).map((x) => x.months)).toEqual([1, 6, 12]);
  s.qi = 120;
  expect(retreatDurations(s).map((x) => x.months)).toEqual([3, 12, 36]);
  s.realm = 1;
  expect(retreatDurations(s).map((x) => x.months)).toEqual([6, 24, 60]);
  s.foundationJourney.cultivation = 200;
  expect(retreatDurations(s).map((x) => x.months)).toEqual([12, 36, 120]);
  expect(retreatDurations({ ...s, realm: 2 }).map(x=>x.months)).toEqual([12,60,120]);
});
it("shortens to the earned cap and reports actual exit age without spending the unused years", () => {
  const s = journeyCheckpoint();
  s.foundationJourney.cultivation = 198;
  const p = retreatPlan(s, "long");
  expect(p.target).toBe(199);
  expect(p.batchMonths).toBeLessThan(p.duration);
  const intent = { id: "retreat", type: "advance", activity: "cultivate", months: p.batchMonths } as const;
  const n = dispatch(s, intent);
  expect(actionReceipt(s, n, intent)).toMatchObject({
    spotlight: true, months: p.batchMonths, next: actionError(n, "cultivate"),
  });
  expect(n.foundationJourney.cultivation).toBe(199);
  expect(n.age).toBe(p.exitAge);
  expect(n.limit - n.age).toBe(p.remainingAtExit);
  expect(n.stones).toBe(s.stones);
  expect(n.herbs).toBe(s.herbs);
  expect(retreatPlan(n).batchMonths).toBe(0);
});
it("all durations use the same monthly gains, seed and saved remainder", () => {
  for (const pace of ["short", "regular", "long"] as RetreatPace[]) {
    const s = journeyCheckpoint();
    const p = retreatPlan(s, pace);
    const n = dispatch(s, {
      id: "batch",
      type: "advance",
      activity: "cultivate",
      months: p.batchMonths,
    });
    let monthly = s;
    for (let i = 0; i < p.batchMonths; i++)
      monthly = migrateSave(
        dispatch(monthly, {
          id: `m${i}`,
          type: "advance",
          activity: "cultivate",
          months: 1,
        }),
      );
    expect(n.foundationJourney).toEqual(monthly.foundationJourney);
    expect(n.cultivationRemainder).toBe(monthly.cultivationRemainder);
    expect(n.seed).toBe(monthly.seed);
    expect(n.age).toBe(monthly.age);
    expect(
      n.foundationJourney.cultivation - s.foundationJourney.cultivation,
    ).toBe(p.batchGain);
  }
});
it("a planned retreat reserves the final month and pending events interrupt a long request", () => {
  const old = journeyCheckpoint();
  old.age = old.limit - 4;
  const p = retreatPlan(old, "long");
  expect(p.batchMonths).toBe(3);
  expect(p.remainingAtExit).toBe(1);
  const n = dispatch(old, {
    id: "old",
    type: "advance",
    activity: "cultivate",
    months: p.batchMonths,
  });
  expect(n.status).toBe("alive");
  expect(retreatPlan(n).batchMonths).toBe(0);
  const fresh = createGame("来信", "wood");
  fresh.adventure.step = "done";
  const plan = retreatPlan(fresh, "long");
  const stop = dispatch(fresh, {
    id: "event",
    type: "advance",
    activity: "cultivate",
    months: plan.batchMonths,
  });
  expect(stop.pending?.kind).toBe("meeting");
  expect(stop.month).toBe(3);
  expect(stop.month).toBe(plan.batchMonths);
  expect(stop.qi - fresh.qi).toBe(plan.batchGain);
  expect(plan.stopsForStory).toBe(true);
  expect(
    dispatch(stop, {
      id: "again",
      type: "advance",
      activity: "cultivate",
      months: plan.batchMonths,
    }),
  ).toBe(stop);
});
