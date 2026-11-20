import { validRidgeSurvey, type RidgeSurvey } from "./ridge-survey";
import type { NascentJourney } from "./state";
import { nascentEvidenceCount } from "./growth";

export const voyagePairs = ["none", "forgeRoot", "rootStele", "steleForge"] as const;
export type VoyagePair = typeof voyagePairs[number];
export interface ValleyEvidence {
  surveyed: boolean; rill: boolean; startled: boolean; held: boolean; lured: boolean;
  outcome: "none" | "ripe" | "seed" | "shared";
}
export interface SteleEvidence {
  roped: boolean; layers: number; inside: boolean; recalled: boolean;
}
export interface TwoBankVoyage {
  pair: VoyagePair; bank: "none" | "ridge" | "orchard";
  /** Where the launch anchor ended its first crossing; gate.ridgeSkiff records its later use. */
  ridgeAnchor?:"aboard"|"set"|"kept";
  ridgeSurvey?:RidgeSurvey;
  backwater:boolean; lamp:"none" | "ready" | "spent";
  nearRead: boolean; farRead: boolean; guard: boolean; launched: boolean;
  adrift: boolean; fused: boolean; returned: boolean; domain: boolean;
}

export function freshVoyage(): TwoBankVoyage {
  return { pair:"none", bank:"none", backwater:false, lamp:"none", nearRead:false, farRead:false, guard:false,
    launched:false, adrift:false, fused:false, returned:false, domain:false };
}

export function hasPairEvidence(j: NascentJourney, pair: VoyagePair) {
  const root = j.valley.outcome !== "none";
  if (pair === "forgeRoot") return root && j.furnace.recalled;
  if (pair === "rootStele") return root && j.steles.recalled;
  return pair === "steleForge" && j.steles.recalled && j.furnace.recalled;
}

export function validVoyageFacts(j: NascentJourney, month?:number) {
  const {valley:v, steles:k, voyage:t} = j;
  if (!v || !k || !t || !validRidgeSurvey(j,month) || !["none","ready","spent"].includes(t.lamp) || !["none","ripe","seed","shared"].includes(v.outcome) ||
      !voyagePairs.includes(t.pair) || !["none","ridge","orchard"].includes(t.bank) ||
      !Number.isInteger(k.layers) || k.layers < 0 || k.layers > 3 ||
      [v.surveyed,v.rill,v.startled,v.held,v.lured,k.roped,k.inside,k.recalled,t.nearRead,t.farRead,t.guard,t.launched,
        t.backwater,t.adrift,t.fused,t.returned,t.domain].some(x => typeof x !== "boolean")) return false;
  const root = v.outcome !== "none";
  if (v.rill && !v.surveyed || v.startled && (!v.held || v.lured || j.location !== "valley") || v.held && !v.surveyed || v.lured && !v.held || root && !v.lured ||
      k.layers >= 2 && !k.roped || k.inside && (k.layers < 2 || k.recalled || j.location !== "steles") ||
      k.recalled && k.layers !== 3 ||
      (v.surveyed || k.layers || k.roped) && !j.boat.landed) return false;
  if (t.pair !== "none" && (!hasPairEvidence(j,t.pair) || j.growth.cultivation < 600) || t.bank !== "none" && t.pair === "none" ||
      t.nearRead && t.bank === "none" || t.launched && !t.nearRead || t.farRead && !t.launched ||
      t.guard && (!t.nearRead || (t.pair !== "rootStele" && !t.farRead)) ||
      t.launched && t.pair === "rootStele" && !t.guard ||
      t.adrift && (!t.farRead || t.fused) || t.fused && !t.farRead ||
      t.fused && !t.guard && !(t.pair === "forgeRoot" && j.furnace.recalled && j.furnace.outcome === "rubbing") ||
      t.returned && !t.fused || t.domain && (!t.returned || j.growth.cultivation < 1200) ||
      (j.location === "trialBank" || j.travel?.to === "trialBank") && !t.launched) return false;
  if (t.ridgeAnchor !== undefined && (
    !["aboard","set","kept"].includes(t.ridgeAnchor) || t.bank !== "ridge" || !t.launched ||
    (t.ridgeAnchor === "aboard") === t.returned || t.ridgeAnchor === "kept" && !t.ridgeSurvey?.crossed
  )) return false;
  const proofs = nascentEvidenceCount(j);
  const earned = proofs * 180 + Number(t.fused) * 120;
  return !(t.backwater && !j.pass.cleared && !j.pilgrimage?.pass || t.lamp !== "none" && (proofs < 2 || j.growth.cultivation < 600) || t.lamp === "spent" && !t.farRead ||
    j.growth.cultivation >= 600 && !proofs ||
    j.growth.cultivation >= 1200 && !t.returned ||
    j.growth.insight > earned || j.growth.cultivation + j.growth.insight < earned);
}
