import type { State } from "../world";
import { nascentStage } from "../nascent-journey/growth";

export const swordRefinement = [110, 210, 108] as const;

export function lineageStage(s: State) {
  return s.realm === 2
    ? s.conclave.stage
    : 4 + nascentStage(s.nascentJourney.growth.cultivation);
}

// One sword resonance per minor stage. A withdrawal after refining can only
// fill the difference. Neither order of the two commands awards it twice.
export function swordHarvest(s: State) {
  if (s.daoLineage?.form !== "blade" || s.journey.main !== "blade") return;
  const gold = s.realm === 2;
  if (!gold && (s.realm !== 3 || !s.nascentJourney.confluence)) return;
  const spent = s.daoLineage.practice?.last === lineageStage(s);
  const edge = !!s.daoLineage.practice?.edge;
  const base = gold ? 150 : 108;
  const full = base * 1.5;
  return {
    spent,
    edge,
    full,
    gain: spent ? full - swordRefinement[gold ? 0 : 2] : edge ? full : base,
  };
}
