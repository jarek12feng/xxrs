import type { CombatArt } from "../../combat";
import type { Pose } from "../../presentation/art";
import type { CombatPhase } from "./sequence";
import { itemArt } from "../../presentation/art";

/** Position of the crack in the array stone within the cast space, as percentages. */
export const ARRAY_CORE_X = 94;
export const ARRAY_CORE_Y = 51;

export interface ArtifactEffect {
  shape: "seal" | "sword" | "pearl";
  image?: string;
  poses: Record<CombatPhase, Pose>;
}

export const artifactEffects: Partial<Record<CombatArt, ArtifactEffect>> = {
  sealAnchor: {
    shape: "seal",
    image: itemArt("tideSeal"),
    poses: {
      approach: "guard",
      strike: "guard",
      impact: "guard",
      return: "idle",
    },
  },
  tideCut: {
    shape: "sword",
    image: itemArt("tideBlade"),
    poses: {
      approach: "idle",
      strike: "guard",
      impact: "guard",
      return: "guard",
    },
  },
  pearlReflect: {
    shape: "pearl",
    image: itemArt("spiritPearl"),
    poses: {
      approach: "guard",
      strike: "guard",
      impact: "guard",
      return: "idle",
    },
  },
};
export type HandTool = "bell" | "mirror" | "cord" | "vial";
export const handTools: Partial<Record<CombatArt, HandTool>> = {
  bellWard: "bell", mirrorRay: "mirror", windSnare: "cord", vialStream: "vial",
};

/** Only arts bound to one implement. A sword technique may also come from the manual. */
export function artImplement(art: CombatArt) {
  const artifact = artifactEffects[art];
  return artifact
    ? ({ sword: "tideBlade", seal: "tideSeal", pearl: "spiritPearl" } as const)[artifact.shape]
    : handTools[art];
}
