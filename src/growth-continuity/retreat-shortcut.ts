import { commitmentRetreatLimit } from "../correspondence/retreat-planning";
import { retreatRisks } from "../correspondence/retreat-risks";
import { tideLetter } from "../progression/tide-letters";
import { retreatPlan } from "../retreat";
import type { State } from "../world";

// Offered only beside an enabled repeat. A single ordinary advance keeps all monthly interruptions.
export function retreatShortcut(s: State, regular: number, longLimit = 0) {
  if (regular <= 0 || (!s.realm && !s.qiJourney.cultivation.middle)) return;
  const limit = s.realm ? longLimit : commitmentRetreatLimit(s, 1).months;
  const tide = s.realm && tideLetter(s);
  if (tide && tide.ready) return;
  const target = tide ? tide.at : undefined;
  let plan = retreatPlan(s, "long", target, limit);
  const risk = retreatRisks(s, Math.max(regular, plan.batchMonths))[0];
  if (risk && risk.last - s.month < plan.batchMonths)
    plan = retreatPlan(s, "long", target, risk.last - s.month);
  if (!plan.batchMonths || !plan.batchGain || plan.batchMonths === regular) return;
  if (plan.batchMonths < regular && !risk && !(tide && plan.reachesTarget)) return;
  const label =
    risk && plan.batchMonths <= risk.last - s.month
      ? "留期续修"
      : tide && plan.reachesTarget
        ? "修至潮讯"
        : "改入长关";
  return { ...plan, label };
}
