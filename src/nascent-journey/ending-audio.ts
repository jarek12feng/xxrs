import { provide, ref, type InjectionKey } from "vue";
import { type EndingEffect } from "./ending-sound-cues";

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
