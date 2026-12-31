import type { EndingState } from "./ending-state";

export const endingScores = {
  "margin-answered": "卷边新墨 · 留法",
} as const;

export const endingEffects = [
  "chronicle-seal", "sluice-knock", "furrow-water", "map-brush",
  "gate-shut", "manuscript-fold", "heir-page", "shore-footfall",
  "sky-parcel", "wedge-touch", "root-beads", "paired-bronze",
] as const;
export type EndingEffect = typeof endingEffects[number];
export const endingAudioFiles = new Set<string>([...Object.keys(endingScores), ...endingEffects]);

export function witnessedSound(ending: EndingState): EndingEffect | null {
  if (!ending.legacy.witnessed) return null;
  if (ending.outcome === "teach") return "heir-page";
  const gift = ending.legacy.gift;
  if (ending.outcome !== "ascend" || gift === "none") return null;
  return ({blade: "wedge-touch", root: "root-beads", star: "paired-bronze"} as const)[gift];
}
