import { inject, onMounted, onScopeDispose, provide, ref, type InjectionKey } from "vue";
import type { NascentJourney } from "./state";
import { witnessedSound, type EndingEffect } from "./ending-sound-cues";

const audioKey: InjectionKey<ReturnType<typeof provideEndingAudio>> = Symbol("ending-audio");

export function provideEndingAudio(cue: (cue: EndingEffect) => void) {
  const stage = ref(false);
  const quiet = ref(false);
  const holds = new Set<symbol>();
  function hold(owner: symbol, active: boolean) {
    if (active) holds.add(owner);
    else holds.delete(owner);
    quiet.value = holds.size > 0;
  }
  const audio = { stage, quiet, cue, hold };
  provide(audioKey, audio);
  return audio;
}

// These flags describe the mounted stage and performance, never a saved choice.
export function useEndingStageAudio() {
  const audio = inject(audioKey, null);
  onMounted(() => { if (audio) audio.stage.value = true; });
  onScopeDispose(() => { if (audio) audio.stage.value = false; });
}

export function useEndingMomentAudio() {
  const audio = inject(audioKey, null);
  const owner = Symbol();
  function quiet(value: boolean) { audio?.hold(owner, value); }
  onScopeDispose(() => quiet(false));
  function replay(journey: NascentJourney) {
    const cue = witnessedSound(journey.ending);
    if (cue) audio?.cue(cue);
  }
  return { quiet, replay, cue: (cue: EndingEffect) => audio?.cue(cue) };
}
