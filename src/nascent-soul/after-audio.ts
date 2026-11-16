import type { SoundCue } from "../sound-cues";
import type { EffectOptions } from "../file-effects";

/** One foreground action at a time; keep quieter conversation below the milestone accent. */
export function afterAudio(cue: SoundCue): EffectOptions {
  const gain =
    cue === "guard"
      ? 0.45
      : cue === "study"
        ? 0.7
        : cue === "promotion" || cue === "choice" || cue === "reunion"
          ? 0.6
          : cue === "boat-step"
            ? 0.7
            : 1;
  return { channel: "nascent-after", gain };
}
