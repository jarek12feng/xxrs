import type { NascentJourney } from "./state";

export const prototypeTerms = {
  lamp: { name:"守灯续脉", cost:160000, months:6, site:"orchard", fullCost:960000, fullMonths:36 },
  locks: { name:"开潮共闸", cost:120000, months:10, site:"trialBank", fullCost:720000, fullMonths:60 },
  beacon: { name:"问路远照", cost:200000, months:4, site:"furnace", fullCost:1200000, fullMonths:24 },
} as const;

export type WorksPlan = keyof typeof prototypeTerms;
export function worksTerms(plan: WorksPlan) { return prototypeTerms[plan]; }

export interface WorksState {
  plan: WorksPlan | "none";
  surveyMonths: number;
  paid: boolean;
  installed: number;
  phase: number;
  failed: boolean;
  complete: boolean;
}

export function freshWorks(): WorksState {
  return { plan:"none", surveyMonths:0, paid:false, installed:0, phase:0, failed:false, complete:false };
}

export function validWorksFacts(j: NascentJourney) {
  const w = j.works;
  if (!w || !["none","lamp","locks","beacon"].includes(w.plan) ||
      !Number.isSafeInteger(w.surveyMonths) || w.surveyMonths < 0 || w.surveyMonths > 13 ||
      !Number.isSafeInteger(w.installed) || w.installed < 0 ||
      !Number.isSafeInteger(w.phase) || w.phase < 0 || w.phase > 4 ||
      [w.paid,w.failed,w.complete].some(flag => typeof flag !== "boolean")) return false;
  if (w.plan === "none") return !w.surveyMonths && !w.paid && !w.installed && !w.phase && !w.failed && !w.complete;
  if (!j.gate.solved || j.growth.cultivation < 1200) return false;
  const terms = worksTerms(w.plan);
  const finalPhase = w.plan === "beacon" ? 4 : w.plan === "locks" ? 2 : 3;
  if (w.phase > finalPhase || w.complete !== (w.phase === finalPhase) ||
      (w.installed > 0 && !w.paid) || w.installed > terms.months ||
      w.phase > 0 && w.installed !== terms.months) return false;
  return !w.failed || (w.phase >= 1 && !w.complete && !(w.plan === "beacon" && w.phase === 2));
}

// Channelling a vein replaces materials in this phase only. Surplus can
// neither be sold nor carried over into the next phase.
export const veinSaving = 20_000;
export function materialsDue(cost: number, phase: { surveyMonths: number }, supplied = false) {
  return supplied ? 0 : Math.max(0, cost - veinSaving * phase.surveyMonths);
}
export function channelMonths(cost: number, phase: { surveyMonths: number }, stones: number, supplied = false) {
  return Math.max(0, Math.ceil((materialsDue(cost, phase, supplied) - stones) / veinSaving));
}
