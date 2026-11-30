import { inject, provide, shallowRef, type InjectionKey } from "vue";
import type { AmbientCue, TravelEffect } from "../foundation-audio";
import type { MusicCue } from "../local-music";

interface TravelSound {
  music: MusicCue;
  ambient: AmbientCue;
  start: TravelEffect;
  arrive: TravelEffect;
}
export const travelSounds = {
  sword: { music: "vista", ambient: "mountain-wind", start: "sword-lift", arrive: "sword-touchdown" },
  cloud: { music: "vista", ambient: "mountain-wind", start: "dan-lift", arrive: "cloud-touchdown" },
  coast: { music: "journey", ambient: "open-sea", start: "boat-cast-off", arrive: "boat-dock" },
} as const satisfies Record<string, TravelSound>;

export function coastalTravelSound({ domain, from, to, mode }: {
  domain: string;
  from: string;
  to: string;
  mode: string;
}) {
  if (domain === "golden" && to === "wall" && mode === "flight") return "cloud";
  if (domain === "sea" && from === "home" && to === "ferry" && mode === "sail") return "coast";
}

interface TravelAudio {
  enter(sound: TravelSound): () => void;
  cue(effect: TravelEffect): void;
  stop(): void;
}
const travelAudioKey: InjectionKey<TravelAudio> = Symbol("travel-audio");

export function provideTravelAudio(cue: TravelAudio["cue"], stop: TravelAudio["stop"]) {
  const onStage = shallowRef<TravelSound>();
  const stages = new Map<symbol, TravelSound>();
  provide(travelAudioKey, {
    cue,
    stop,
    enter(sound) {
      const id = Symbol();
      stages.set(id, sound);
      onStage.value = sound;
      return () => {
        stages.delete(id);
        onStage.value = Array.from(stages.values()).at(-1);
      };
    },
  });
  return onStage;
}

export function useTravelAudio() {
  return inject(travelAudioKey, null);
}
