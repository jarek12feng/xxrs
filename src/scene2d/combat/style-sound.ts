import { inject, onBeforeUnmount, watch, type InjectionKey, type Ref } from "vue";
import type { ArtContext, CombatArt } from "../../combat";
import type { CombatBeat } from "./sequence";
import type { SoundCue } from "../../sound-cues";
import { instruments } from "../../presentation/artifact-sound-cues";
import { refinedTool } from "../../sect-return/reward";

export const styleSoundKey: InjectionKey<{
  play: (cue: SoundCue, source?: "rival") => void;
  stop: (source?: "rival") => void;
  stopCommand?: (cue: SoundCue) => void;
}> = Symbol("styleSound");

// Only the field's committed phases own these sounds. No second clock on fast-forward.
export function useStyleSound(
  beat: Readonly<Ref<{
    previousEffect: string; relic?: CombatBeat["relic"]; phase: CombatBeat["phase"]; enemyLost: number; incomingTell?: CombatBeat["incomingTell"];
    snapshot: Pick<CombatBeat["snapshot"], "technique" | "effect">;
  } | null>>, art: () => CombatArt | undefined,
  contact: () => ArtContext["swordPursuit"], spring: Ref<boolean>, practice?: () => boolean,
) {
  const audio = inject(styleSoundKey, null);
  if (!audio) return;
  let playing = false;
  const stop = () => {
    if (playing) audio.stop();
    playing = false;
  };
  onBeforeUnmount(stop);
  watch(beat, current => {
    if (!current) return stop();
    const { phase, enemyLost } = current;
    const move = art();
    if (phase === "approach") stop();
    // Local trials have no persisted action to produce the usual command sound.
    if (phase === "approach" && practice?.() && move !== "qiWave" && move !== "swordRush") {
      if (current.relic && !move) return;
      const { effect, technique } = current.snapshot;
      const tool = refinedTool(technique);
      if ((move === "sealAnchor" && tool === "tideSeal") || (move === "pearlReflect" && tool === "spiritPearl")) return;
      const cue = move === "springBind" ? "vine-return"
        : move === "pearlReflect" ? current.incomingTell === "discern" ? "pearl-reflect" : "pearl-ward"
        : move && instruments[move];
      if (cue) audio.play(cue);
      else if (effect === "strike" || effect === "guard" || effect === "discern") audio.play(effect);
      else return;
      playing = true;
      return;
    }
    if (move === "tideCut" && current.previousEffect === "guard" && phase === "impact") audio.play("tide-recall");
    else if (move === "swordRush" && phase === "strike") audio.play("blade-pass");
    else if (move === "qiWave" && phase === "approach") audio.play("breath-draw");
    else if (phase === "impact" && spring.value) audio.play("spring-return");
    else if (phase === "impact" && enemyLost && move === "qiWave") audio.play("breath-cut");
    else if (phase === "impact" && enemyLost && move === "swordRush" && (!contact() || contact() === "intercept"))
      audio.play("blade-ring");
    else return;
    playing = true;
  });
  return () => {
    const move = art();
    if (!move || practice?.()) return;
    const cue = move === "pearlReflect"
      ? beat.value?.incomingTell === "discern" ? "pearl-reflect" : "pearl-ward"
      : instruments[move];
    if (cue) audio.stopCommand?.(cue);
  };
}
