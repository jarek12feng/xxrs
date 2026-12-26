import { actionError, type State } from "../world";
import { activityInterruption } from "../scene-activity";
import { commitmentRetreatLimit } from "../correspondence/retreat-planning";
import { retreatPlan } from "../retreat";

// The planner has already applied the selected pace, goal and any extra reserve.
// A quick repeat can only shorten it. A fresh click still sends a normal monthly advance.
export function nextRetreat(s: State, planned: number | null) {
  if (!s.realm || activityInterruption(s)) return {};
  const contest = s.sectContest;
  const beforeContest = s.realm === 1 && ["invited", "preparing"].includes(contest.stage);
  if (beforeContest && contest.reminded && s.month < contest.starts + 12)
    return { stop: "青岳宗内比已开场，先决定是否赴会。" };
  // Pause on the invitation itself. Choosing to meditate again later leaves the shortcut available.
  if (
    s.realm === 2 &&
    s.outerSea.reminded &&
    s.outerSea.notice !== null &&
    s.month === s.outerSea.notice + 600 &&
    s.conclave.stage === 1 &&
    s.conclave.location === "away"
  )
    return { stop: "诸宗会谷已来信，可回古渡赴会。" };

  const error = actionError(s, "cultivate");
  if (error) return { stop: error };
  if (!planned || planned < 0) return {};
  const appointment = commitmentRetreatLimit(s, 1);
  if (appointment.months === 0) return { stop: appointment.warning };

  const contestLimit = beforeContest && !contest.reminded ? Math.max(1, contest.starts - s.month) : Infinity;
  const limit = Math.min(planned, appointment.months ?? Infinity, contestLimit);
  const plan = retreatPlan(s, "long", undefined, limit);
  if (!plan.batchMonths) return {};
  const reason =
    plan.batchMonths === appointment.months && appointment.next
      ? "为" + appointment.next.commitment.title + "留出路程与整备"
      : plan.batchMonths === contestLimit || plan.stopsForMeeting
        ? "会期来信即停"
        : plan.reachesTarget
          ? "到目标即停"
          : "遇事即停";
  return { plan, reason };
}
