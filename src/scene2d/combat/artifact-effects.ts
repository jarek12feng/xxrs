import type { CombatArt } from "../../combat";
import type { Pose } from "../../presentation/art";
import type { CombatPhase } from "./sequence";

export interface ArtifactEffect {
  shape: "seal" | "sword" | "pearl";
  image: string;
  poses: Record<CombatPhase, Pose>;
}

export const artifactEffects: Partial<Record<CombatArt, ArtifactEffect>> = {
  sealAnchor: {
    shape: "seal",
    image: "/art/outer-sea/seal.webp",
    poses: {
      approach: "guard",
      strike: "guard",
      impact: "attack",
      return: "idle",
    },
  },
  tideCut: {
    shape: "sword",
    image: "/art/golden-artifact/tide-blade.webp",
    poses: {
      approach: "idle",
      strike: "attack",
      impact: "attack",
      return: "guard",
    },
  },
  pearlReflect: {
    shape: "pearl",
    image: "/art/golden-artifact/spirit-pearl.webp",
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
