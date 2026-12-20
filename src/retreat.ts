import { nascentRetreatAvailable } from "./nascent-journey/growth";
import { earlyRetreatSchedule, type EarlyRetreatState } from "./early-retreat-schedule";
import { limitBySchedule } from "./timeline";
import { seaSchedule } from "./outer-sea/calendar";
import type { State } from "./world";
import { spiritArray } from "./progression/spirit-array";
import {
  cultivationProjection,
  cultivationStageIndex,
  incidentalPractice,
  qiCap,
  type Cultivator,
} from "./progression";

export type RetreatPace = "short" | "regular" | "long";
/** Player-facing durations only. The world clock and fractional gains remain monthly. */
export function retreatDurations(
  s: Cultivator,
): { pace: RetreatPace; label: string; months: number }[] {
  if (s.realm < 0 || s.realm > 3 || (s.realm === 3 && !nascentRetreatAvailable(s))) return [];
  const early = cultivationStageIndex(s) === 0;
  const months =
    s.realm === 3 ? [12, 120, 600] :
    s.realm >= 2
      ? [12, 60, 120]
      : s.realm === 0
        ? early
          ? [1, 6, 12]
          : s.qi >= 240 ? [3, 36, 120] : [3, 12, 36]
        : early
          ? [6, 24, 60]
          : [12, 36, 120];
  return (["short", "regular", "long"] as const).map((pace, i) => ({
    pace,
    label: ["短修", "常规闭关", early && s.realm === 0 ? "潜心修行" : "长关"][
      i
    ]!,
    months: months[i]!,
  }));
}

/** Up-front work advances age and can add fractional Qi. Use the new age when
 * pricing a second action. Never dispatch commands or change the original save. */
function afterWork(s: State, months: number) {
  if (!months) return s;
  const future = { ...s, month: s.month + months, age: s.age + months };
  if (!s.realm) {
    const cap = qiCap(s);
    for (let i = 1; i <= months; i++) {
      future.age = s.age + i;
      const gain = incidentalPractice(future, "work");
      future.cultivationRemainder = gain.remainder;
      future.qi = Math.min(cap, future.qi + gain.gain);
    }
  }
  return future;
}

/** Compare equal whole points, including time to earn the array fee. The
 * estimate assumes uninterrupted work and practice, possibly in several batches. */
export function practiceCosts(s: State, target: number, reserve = 0) {
  const { cost, wage, bonus } = spiritArray(s);
  const available = s.limit - s.age - 1;
  const plainWork = Math.max(0, Math.ceil((reserve - s.stones) / wage));
  const plainPlan = cultivationProjection(afterWork(s, plainWork), target, 0);
  const plain = plainPlan.monthsToTarget === null || plainPlan.target < target || plainWork > available
    ? null : plainWork + plainPlan.monthsToTarget;
  let work = plainWork;
  let best: { work: number; months: number; fee: number; total: number } | null = null;
  // A nearly exhausted character can require a longer retreat after working.
  // In early cultivation the opposite is also possible: incidental practice
  // may leave one or more months of wages unneeded. Check that lower bound.
  while (work <= available) {
    const plan = cultivationProjection(afterWork(s, work), target, 0, bonus);
    const months = plan.monthsToTarget;
    if (months === null || plan.target < target) break;
    const fee = months * cost;
    const required = Math.max(0, Math.ceil((reserve + fee - s.stones) / wage));
    if (required <= work) {
      best = { work, months, fee, total: work + months };
      if (s.realm || required === work) break;
      work--;
    } else {
      if (best) break;
      work = required;
    }
  }
  return { plain, plainWork, array: best };
}
export function retreatPlan(
  s: Cultivator & EarlyRetreatState & Partial<Pick<State, "sectContest">>,
  pace: RetreatPace = "regular",
  target?: number,
  maximumMonths?: number,
  bonus = 0,
) {
  const duration = retreatDurations(s).find((x) => x.pace === pace);
  const dates = s.realm === 2 && s.month !== undefined ? seaSchedule(s) : earlyRetreatSchedule(s);
  const contest = s.sectContest;
  if (s.realm === 1 && contest && !contest.reminded && ["invited", "preparing"].includes(contest.stage))
    dates.push({ id: "sect-contest", month: Math.max((s.month ?? 0) + 1, contest.starts), handled: false });
  const schedule = limitBySchedule(s.month ?? 0, duration?.months ?? 0, dates);
  if (maximumMonths !== undefined && (!Number.isSafeInteger(maximumMonths) || maximumMonths < 0))
    throw new RangeError("Invalid retreat limit");
  const limit = Math.min(schedule.months, maximumMonths ?? schedule.months);
  const forecast = cultivationProjection(s, target, limit, bonus);
  return {
    ...forecast,
    duration: duration?.months ?? 0,
    stopsForMeeting: schedule.event?.id === "conclave" && forecast.batchMonths === schedule.months,
    stopsForStory: !!schedule.event && schedule.event.id !== "conclave" && forecast.batchMonths === schedule.months,
    exitAge: s.age + forecast.batchMonths,
    remainingAtExit: forecast.remainingMonths - forecast.batchMonths,
    reachesTarget:
      forecast.monthsToTarget !== null &&
      forecast.batchMonths >= forecast.monthsToTarget,
  };
}

export function arrayRetreat(s: State, pace: RetreatPace, target?: number, maximumMonths?: number) {
  const terms = spiritArray(s);
  const full = retreatPlan(s, pace, target, maximumMonths, terms.bonus);
  const plan = full.batchMonths <= terms.affordable ? full : retreatPlan(s, pace, target, terms.affordable, terms.bonus);
  const cost = plan.batchMonths * terms.cost;
  const equivalent = cultivationProjection(s, plan.current + plan.batchGain);
  const deficit = Math.max(0, full.batchMonths * terms.cost - s.stones);
  return {
    ...terms, plan, full, deficit, work: Math.ceil(deficit / terms.wage), total: cost,
    savedMonths: equivalent.monthsToTarget === null ? null : Math.max(0, equivalent.monthsToTarget - plan.batchMonths),
  };
}
