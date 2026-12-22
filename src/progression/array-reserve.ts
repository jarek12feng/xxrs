import type { State } from "../world";
import { commitmentRetreatLimit } from "../correspondence/retreat-planning";
import { retreatRisks } from "../correspondence/retreat-risks";
import { remainingWatch } from "../nascent-journey/gate-witness";
import type { arrayRetreat } from "../retreat";
import { maxFundraisingMonths } from "./lineage-practice";

// Quote two consecutive batches at today's rate. Only the paid work is
// submitted. Each later retreat still has its own forecast and exit checks.
export function arrayReserve(
  s: State,
  q: ReturnType<typeof arrayRetreat>,
  maximum?: number,
) {
  const { full, cost, wage } = q;
  if (
    s.realm < 2 ||
    !full.batchMonths ||
    full.batchMonths !== full.duration ||
    full.monthsToTarget === null ||
    full.reachesTarget ||
    full.stopsForMeeting ||
    full.stopsForStory
  )
    return;
  const months = Math.min(2 * full.batchMonths, full.monthsToTarget);
  const work = Math.ceil((months * cost - s.stones) / wage);
  if (work <= q.work || work > maxFundraisingMonths) return;
  const total = months + work;
  const limit = Math.min(
    maximum ?? Infinity,
    s.limit - s.age - 1,
    remainingWatch(s) ?? Infinity,
    commitmentRetreatLimit(s, 3).months ?? Infinity,
  );
  if (
    total > limit ||
    retreatRisks(s, total).length ||
    retreatRisks(s, work, { type: "advance", activity: "work", months: work })
      .length
  )
    return;
  return { work, months, balance: s.stones + work * wage - months * cost };
}
