import { inject, onBeforeUnmount, watch, type InjectionKey, type Ref } from "vue";
import type { ArtContext, CombatArt, Move } from "../../combat";
import type { CombatBeat } from "./sequence";
import type { styleSoundCues } from "../../presentation/style-sound-cues";

export const styleSoundKey: InjectionKey<{
  play: (cue: Move | keyof typeof styleSoundCues) => void;
  stop: () => void;
}> = Symbol("styleSound");

// Only the field's committed phases own these sounds. No second clock on fast-forward.
export function useStyleSound(
  beat: Ref<CombatBeat | null>, art: () => CombatArt | undefined,
  contact: () => ArtContext["swordPursuit"], spring: Ref<boolean>,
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
    if (move === "swordRush" && phase === "strike") audio.play("blade-pass");
    else if (move === "qiWave" && phase === "approach") audio.play("breath-draw");
    else if (phase === "impact" && spring.value) audio.play("spring-return");
    else if (phase === "impact" && enemyLost && move === "qiWave") audio.play("breath-cut");
    else if (phase === "impact" && enemyLost && move === "swordRush" && (!contact() || contact() === "intercept"))
      audio.play("blade-ring");
    else return;
    playing = true;
  });
}
