import type { NascentJourney } from "./state";

export interface RidgeSurvey {
  turn:"middle"|"south";
  sounded:boolean;
  floated:boolean;
  aligned:boolean;
  axleAt:number|null;
  crossed:boolean;
}

export function validRidgeSurvey(j:NascentJourney, month?:number) {
  const c=j.voyage.ridgeSurvey;
  if (c===undefined) return true;
  if (!c || !(j.pass?.cleared || j.pilgrimage?.pass) || !["middle","south"].includes(c.turn) ||
      [c.sounded,c.floated,c.aligned,c.crossed].some(value=>typeof value!=="boolean")) return false;
  if (c.axleAt!==null && (!Number.isSafeInteger(c.axleAt) || c.axleAt<0 || month!==undefined && c.axleAt>month)) return false;
  return !c.crossed || j.voyage.backwater && c.axleAt===null;
}
