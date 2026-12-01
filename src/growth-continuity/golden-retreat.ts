import { seaSchedule } from "../outer-sea/calendar";
import { cultivationProjection, goldenCap } from "../progression";
import { activityInterruption } from "../scene-activity";
import { limitBySchedule } from "../timeline";
import { nascentRiteMonths } from "../nascent-soul/state";
import type { State } from "../world";

export type GoldenRetreatGoal = "goldenMiddle" | "conclaveMeeting" | "nascentPreparation";

/** Long plans are offered only for these three established milestones. */
export function goldenRetreat(s: State, goal: GoldenRetreatGoal) {
  if (s.realm !== 2 || s.status !== "alive" || !s.outerSea.met || s.conclave.location !== "away" ||
    !["home", "ferry", "guild"].includes(s.outerSea.location)) return null;
  const sea = s.outerSea;
  const stage = s.conclave.stage;
  const opening = sea.notice === null ? null : sea.notice + 600;
  const target = goldenCap(s);
  if (sea.cultivation >= target) return null;
  switch (goal) {
    case "goldenMiddle":
      if (stage !== 0 || sea.cleared !== 2) return null;
      break;
    case "conclaveMeeting":
      if (stage !== 1 || opening === null || opening <= s.month || sea.reminded) return null;
      break;
    case "nascentPreparation":
      if (stage !== 3 || !s.nascentSoul.trialWon || !s.lizhao.recipeVerified) return null;
      break;
    default:
      return null;
  }

  const reserve = goal === "nascentPreparation" ? nascentRiteMonths : 0;
  const limit = Math.max(0, s.limit - s.age - 1 - reserve);
  const schedule = limitBySchedule(s.month, limit, seaSchedule(s));
  const forecast = cultivationProjection(s, target, schedule.months);
  const stopsForMeeting = !!schedule.event && schedule.months === forecast.batchMonths;
  const reachesTarget = forecast.batchGain >= forecast.missing;
  const error = activityInterruption(s) || (reserve && !reachesTarget && !stopsForMeeting
    ? `按当前吐纳效率，余寿无法同时满足丹元积累与正式叩关所需的 ${reserve} 个月。`
    : !forecast.batchMonths || (!reachesTarget && !stopsForMeeting)
      ? "按当前吐纳效率与余寿，无法完成这项修行安排。"
      : "");
  return { ...forecast, reachesTarget, stopsForMeeting, opening, error };
}
