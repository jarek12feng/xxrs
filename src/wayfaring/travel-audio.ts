import { inject, onScopeDispose, provide, shallowRef, watch, type InjectionKey } from "vue";
import type { AmbientCue, TravelEffect } from "../foundation-audio";
import type { MusicCue } from "../local-music";
import type { TravelScenery, TravelTerrain } from "./travel-scenery";

interface TravelSound {
  music?: MusicCue;
  ambient?: AmbientCue;
  start?: TravelEffect;
  arrive?: TravelEffect;
}
export const travelSounds = {
  firstSword: { music: "first-sword-flight", ambient: "mountain-wind", start: "sword-lift", arrive: "sword-touchdown" },
  sword: { music: "sword-road", ambient: "mountain-wind", start: "sword-lift", arrive: "sword-touchdown" },
  lesson: { ambient: "mountain-wind", start: "sword-lift", arrive: "sword-touchdown" },
  cloud: { music: "cloud-road", ambient: "mountain-wind", start: "dan-lift", arrive: "cloud-touchdown" },
  void: { music: "void-road", start: "void-lift", arrive: "void-touchdown" },
  coast: { music: "sailing-road", ambient: "open-sea", start: "boat-cast-off", arrive: "boat-dock" },
} as const satisfies Record<string, TravelSound>;

const walkingAmbience: Partial<Record<TravelTerrain, AmbientCue>> = {
  river: "waterside",
  snow: "snow-wind",
  mountain: "mountain-wind",
  sea: "open-sea",
};
export function journeySound(scenery: TravelScenery, realm: number, firstSword: boolean, practice: boolean): TravelSound {
  if (scenery.mode === "walk") return { ambient: walkingAmbience[scenery.terrain], start: "trail-step" };
  if (scenery.mode === "sail") return travelSounds.coast;
  if (practice) return travelSounds.lesson;
  if (scenery.sound === "cloud" || realm === 2) return travelSounds.cloud;
  if (realm >= 3) return travelSounds.void;
  return firstSword ? travelSounds.firstSword : travelSounds.sword;
}

export function coastalTravelSound({ domain, from, to, mode }: {
  domain: string;
  from: string;
  to: string;
  mode: string;
}) {
  if (domain === "golden" && to === "wall" && mode === "flight") return "cloud";
  if (domain === "sea" && mode === "sail" &&
      (from === "ferry" && (to === "home" || to === "guild") ||
       to === "ferry" && (from === "home" || from === "guild") ||
       from === "guild" && to === "ruins")) return "coast";
}

export type TravelBed = { music: MusicCue; ambient: AmbientCue | null };
type TravelPhase = "waiting" | "playing" | "paused" | "landing";
type TravelStage = TravelBed & {
  id: symbol;
  score: boolean;
  paused: boolean;
  landing: boolean;
};
interface TravelAudio {
  enter(sound: TravelSound): {
    phase(value: TravelPhase): void;
    leave(skipped?: boolean): void;
  };
  cue(effect: TravelEffect): void;
  stop(): void;
}
const travelAudioKey: InjectionKey<TravelAudio> = Symbol("travel-audio");

export function provideTravelAudio(cue: TravelAudio["cue"], stop: TravelAudio["stop"], source: () => TravelBed, cutScore: (cue: MusicCue) => void) {
  const onStage = shallowRef<TravelStage>();
  const stages = new Map<symbol, TravelStage>();
  const publish = () => { onStage.value = Array.from(stages.values()).at(-1); };
  provide(travelAudioKey, {
    cue,
    stop,
    enter(sound) {
      const id = Symbol();
      const origin = source();
      const travel = { music: sound.music ?? origin.music, ambient: sound.ambient ?? (sound.music ? null : origin.ambient) };
      let phase: TravelPhase | undefined;
      const change = (value: TravelPhase) => {
        if (value === phase) return;
        phase = value;
        const score = value !== "waiting" && !!sound.music;
        const bed = value === "waiting" ? origin : travel;
        stages.set(id, { ...bed, id, score, paused: score && value === "paused", landing: score && value === "landing" });
        publish();
      };
      change("waiting");
      return {
        phase: change,
        leave(skipped) {
          if (!stages.delete(id)) return;
          if (skipped && phase !== "waiting" && sound.music) cutScore(sound.music);
          publish();
        },
      };
    },
  });
  return onStage;
}

export function useTravelAudio() {
  return inject(travelAudioKey, null);
}

/** Map-only walks retain the departure cue until the saved destination is entered. */
export function useMapWalkingAudio(active: () => boolean, terrain: () => TravelTerrain) {
  const travel = useTravelAudio();
  let stage: ReturnType<TravelAudio["enter"]> | undefined;
  watch(active, walking => {
    if (walking) {
      stage = travel?.enter({ ambient: walkingAmbience[terrain()] });
      stage?.phase("playing");
    } else {
      stage?.leave();
      stage = undefined;
    }
  }, { immediate: true });
  onScopeDispose(() => stage?.leave());
}
