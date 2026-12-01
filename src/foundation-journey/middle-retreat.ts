import { earlyRetreatSchedule } from "../early-retreat-schedule";
import { cultivationProjection, foundationCap } from "../progression";
import { activityInterruption } from "../scene-activity";
import { limitBySchedule } from "../timeline";
import type { State } from "../world";

export const foundationMiddleTarget = 200;

/** A single monthly advance plan for the gap between leaving the ferry and middle foundation. */
export function foundationMiddleRetreat(s: State) {
  const q = s.foundationJourney;
  if (s.realm !== 1 || s.status !== "alive" || q.ferry < 4 ||
    q.cultivation >= foundationMiddleTarget || foundationCap(s) < foundationMiddleTarget) return null;

  const contest = s.sectContest;
  const events = earlyRetreatSchedule(s);
  if (!contest.reminded && (contest.stage === "invited" || contest.stage === "preparing"))
    events.push({ id: "sect-contest", month: Math.max(s.month + 1, contest.starts), handled: false });
  const safeMonths = Math.max(0, s.limit - s.age - 1);
  const schedule = limitBySchedule(s.month, safeMonths, events);
  const forecast = cultivationProjection(s, foundationMiddleTarget, schedule.months);

  const occupied = activityInterruption(s) || (contest.stage === "entered" ? "先离开宗门内比" : "");
  const stopsForStory = !!schedule.event && forecast.batchMonths === schedule.months;
  const error = occupied || (contest.stage === "invited" && contest.reminded && s.month < contest.starts + 12
    ? "内比已经开场，请先决定赴会或暂不参加。"
    : forecast.monthsToTarget === null
      ? "按当前功法与余寿，闭关无法修至中期。"
      : "");
  return { ...forecast, stopsForStory, error, target: foundationMiddleTarget };
}
