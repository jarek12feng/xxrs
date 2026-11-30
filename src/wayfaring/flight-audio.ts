import { inject, provide, ref, type InjectionKey } from "vue";
import type { FlightEffect } from "../foundation-audio";

interface FlightAudio {
  enter(): () => void;
  cue(effect: FlightEffect): void;
  stop(): void;
}
const flightAudioKey: InjectionKey<FlightAudio> = Symbol("flight-audio");

export function provideFlightAudio(cue: FlightAudio["cue"], stop: FlightAudio["stop"]) {
  const onStage = ref(false);
  let stages = 0;
  provide(flightAudioKey, {
    cue,
    stop,
    enter() {
      stages++;
      onStage.value = true;
      return () => { onStage.value = --stages > 0; };
    },
  });
  return onStage;
}

export function useFlightAudio() {
  return inject(flightAudioKey, null);
}
