import type { NascentJourney } from "./state";
import type { WorksPlan } from "./works-state";

/** The paired sites bear different witnesses for each project; the snow pass is shared by all three. */
export interface PilgrimageState {
  monument: boolean;
  first: boolean;
  second: boolean;
  pass: boolean;
}

export function freshPilgrimage(): PilgrimageState {
  return { monument:false, first:false, second:false, pass:false };
}

export const monumentSites = {lamp:"estate", locks:"trialBank", beacon:"furnace"} as const satisfies Record<WorksPlan,string>;
export const monumentNames = {
  lamp: "晴川药庄的山泉分水石",
  locks: "接舟岸的双岸水则石",
  beacon: "云外炉台的炉沿界石",
} as const satisfies Record<WorksPlan, string>;

export function validPilgrimage(j: NascentJourney) {
  const p = j.pilgrimage;
  if (!p || [p.monument,p.first,p.second,p.pass].some(flag => typeof flag !== "boolean")) return false;
  if (j.growth.cultivation === 2400 && (j.fullWorks.phase !== 3 || !j.works.complete || j.works.plan === "none")) return false;
  if (p.monument && j.growth.cultivation !== 2400 || (p.first || p.second || p.pass) && !p.monument) return false;
  return !p.second || j.works.plan === "lamp" || p.first;
}
