import type { NascentJourney } from "./state";

export const gateResponses = ["none", "boat", "brake", "bank"] as const;
export type GateResponse = typeof gateResponses[number];
export interface GateSurvey {
  witnessAt?: number;
  watchPaidAt?: number;
  witness?: import("./gate-witness").WitnessMove;
  opened: boolean;
  response: GateResponse;
  /** The second skiff is distinct from the survey vessel and the later lock convoy. */
  ridgeSkiff?:"drifting"|"moored"|"cutLoose"|"dragged";
  nearRead: boolean;
  farRead: boolean;
  archive: boolean;
  veinRead: boolean;
  backup: boolean;
  solved: boolean;
}

export function freshGate(): GateSurvey {
  return { opened:false, response:"none", nearRead:false, farRead:false,
    archive:false, veinRead:false, backup:false, solved:false };
}

export function canReachGate(j: NascentJourney) {
  return j.growth.cultivation >= 1200 && j.voyage.returned;
}

export function surveyComplete(g: GateSurvey) {
  return g.archive && g.nearRead && g.farRead && g.veinRead && g.backup;
}

export function validGateFacts(j: NascentJourney) {
  const g = j.gate;
  if (!g || !gateResponses.includes(g.response) ||
      [g.opened,g.nearRead,g.farRead,g.archive,g.veinRead,g.backup,g.solved].some(x => typeof x !== "boolean")) return false;
  if ((g.opened || g.archive || j.location === "gate" || j.travel?.to === "gate") && !canReachGate(j)) return false;
  if (g.opened && g.response === "none" && (j.location !== "gate" || j.travel !== null)) return false;
  if (!g.opened && g.response !== "none") return false;
  const a=j.voyage.ridgeAnchor, encounter=a!==undefined && g.response!=="none";
  if ((g.ridgeSkiff !== undefined)!==encounter) return false;
  if (g.ridgeSkiff !== undefined) {
    if (!["drifting","moored","cutLoose","dragged"].includes(g.ridgeSkiff)) return false;
    if ((g.ridgeSkiff==="moored" || g.ridgeSkiff==="dragged") && a!=="kept") return false;
    if (g.ridgeSkiff==="drifting" && (j.location!=="gate" || j.travel || g.nearRead || g.farRead || g.veinRead || g.backup && !j.oldSites?.needle && g.witness!=="shearCog" || g.solved)) return false;
  }
  if ((g.nearRead || g.farRead || g.veinRead || g.backup) && g.response === "none") return false;
  return !g.solved || surveyComplete(g);
}
