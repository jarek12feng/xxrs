import type { NascentJourney } from "./state";
export function firstLampEnd(j: NascentJourney) {
  return j.voyage.bank === "ridge" ? "near" : "far";
}
/** The ridge bend holds a wake longer; the orchard shallows have a shorter outgoing window. */
export function lockWindow(j: NascentJourney) {
  return j.voyage.bank === "ridge" ? 3 : 2;
}
