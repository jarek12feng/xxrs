import { hasEquippedRelic } from "../equipment";
import { arrayApproaches } from "../expedition/array-current";
import type { State } from "../world";

// Both halves are already durable facts. A legacy save without the first
// encounter must never acquire it just by owning a similar relic.
export function tideRubbing(s: State) {
  const approach = s.expedition.arrayApproach;
  if (!approach || s.expedition.cleared < 2) return null;
  const { relic, fragment } = arrayApproaches[approach];
  const sword = relic === "sword";
  return {
    relic,
    fragment,
    name: sword ? "听松灵剑" : "归元灵瓶",
    complete: s.itemGrowth.discovered,
    equipped: hasEquippedRelic(s, 1, relic),
    label: sword ? "循断纹横剑定环" : "沿浅槽引水定环",
    second: sword ? "剑横缺口，待潮退，方可转环。" : "瓶承回水，莫使浅槽先涸。",
    contact: sword ? "剑脊抵住外环，断纹在剑下接拢。" : "瓶口吐出一线细水，浅槽绕着外环亮了一圈。",
  };
}
