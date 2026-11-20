import { monthlyWorkIncome } from "../preparation-rates";
import type { NascentJourney } from "./state";
import { worksTerms, type WorksPlan } from "./works-state";

import type { ConvoyLanding, WharfGear } from "./lock-convoy";

export interface FullWorksState {
  wharfGear?: WharfGear;
  sounded?: true;
  shiftedCurrent?: true;
  landing?: ConvoyLanding;
  revised: boolean;
  surveyMonths: number;
  paid: boolean;
  installed: number;
  phase: number;
  failed: boolean;
}
export const freshFullWorks = (): FullWorksState => ({
  revised:false, surveyMonths:0, paid:false, installed:0, phase:0, failed:false,
});
export function fullWorksTerms(plan: WorksPlan) {
  const t = worksTerms(plan);
  const cost = t.fullCost - t.cost, months = t.fullMonths - t.months;
  return { cost, months, surveys:Math.ceil(cost / monthlyWorkIncome({ realm:3 })) };
}
export function canReachEstate(j: NascentJourney) {
  return j.works.plan === "lamp" && j.fullWorks.paid && j.fullWorks.installed === fullWorksTerms("lamp").months;
}
export function validFullWorks(j: NascentJourney) {
  const f = j.fullWorks;
  if (!f || [f.revised,f.paid,f.failed].some(v => typeof v !== "boolean") ||
      [f.surveyMonths,f.installed,f.phase].some(n => !Number.isSafeInteger(n) || n < 0) || f.phase > 3) return false;
  if (f.wharfGear !== undefined && (!["tube","rope"].includes(f.wharfGear) || !j.voyage.domain)) return false;
  if (f.shiftedCurrent !== undefined && (f.shiftedCurrent !== true || j.works.plan !== "locks" || f.phase < 1)) return false;
  if (f.sounded !== undefined && (f.sounded !== true || j.works.plan !== "locks" || f.phase < 1)) return false;
  if (f.landing !== undefined && (j.works.plan !== "locks" || f.phase < 2 ||
      !["whole","lostSeed","lostSkiff","spentTube","spentRope"].includes(f.landing) ||
      f.landing === "spentTube" && f.wharfGear !== "tube" || f.landing === "spentRope" && f.wharfGear !== "rope")) return false;
  if (!f.revised) return !(f.surveyMonths || f.paid || f.installed || f.phase || f.failed);
  if (!j.works.complete || j.works.plan === "none" || j.growth.cultivation < 1800) return false;
  const t = fullWorksTerms(j.works.plan);
  return f.surveyMonths <= t.surveys && f.installed <= t.months &&
    (!f.installed || f.paid) && (!(f.phase || f.failed) || f.installed === t.months) &&
    (!f.failed || (j.works.plan === "lamp" ? f.phase === 0 : f.phase === 1));
}
