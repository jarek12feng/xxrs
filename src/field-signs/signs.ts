import { earlyShadows, shadowSigns } from "./shadow-record";
import type { State } from "../world";
import type { Insight, Sign } from "../combat";

// Independent observations of the same principle deepen it once. No numerical farming.
export const signs = {
  wakeShard: "rain",
  seedShell: "root",
  splitCone: "edge",
  lampRoot: "root",
  basketPin: "edge",
  scaleDew: "rain",
  bladeChip: "edge",
  wickBud: "root",
  eaveRain: "rain",
  stoneSeed: "root",
} as const satisfies Record<string, Sign>;
export type Finding = keyof typeof signs;
export function hasNewSigns(s: State) {
  const list = s.qiJourney?.traces;
  return (
    Object.hasOwn(s.qiJourney ?? {}, "shadows") ||
    (Array.isArray(list) && list.some((t) => typeof t === "string" && Object.hasOwn(signs, t)))
  );
}
export function insightOf(s: State) {
  const levels: Insight = {};
  for (const id of s.qiJourney?.traces ?? []) {
    if (!Object.hasOwn(signs, id)) continue;
    const key = signs[id as Finding];
    levels[key] = Math.min(2, (levels[key] ?? 0) + 1);
  }
  for (const key of s.rift?.signs ?? []) levels[key] = Math.max(1, levels[key] ?? 0);
  for (const foe of earlyShadows) {
    if (s.qiJourney?.shadows?.[foe]?.best) levels[shadowSigns[foe]] = 3;
  }
  return levels;
}
