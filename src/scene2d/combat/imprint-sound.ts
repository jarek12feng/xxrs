import type { InjectionKey } from "vue";
import type { SoundCue } from "../../sound-cues";
import { refinedTool, treasures } from "../../sect-return/reward";
import type { CombatPhase } from "./sequence";

export const imprintSoundKey: InjectionKey<{
  play: (cue: SoundCue) => void;
  stop: () => void;
}> = Symbol("combat-imprint");

export const ascendantSoundKey: InjectionKey<{
  play: (cue: SoundCue, layered: boolean) => void;
  stop: () => void;
}> = Symbol("combat-ascendant");

export function imprintCue(name: string, phase: CombatPhase): SoundCue | undefined {
  const tool = refinedTool(name);
  if (tool === "tideSeal") {
    if (phase === "strike") return "seal-press";
    if (phase === "impact") return "thunder-seal";
  }
  // The recorded pearl already contains a half-second rise before its return stroke.
  if (tool === "spiritPearl" && phase === "strike") return "pearl-reflect";
  if (phase === "strike" && name === treasures.vaultFang.name) return "blade-pass";
  if (phase === "strike" && name === treasures.vaultVeil.name) return "mirror-breath";
}
