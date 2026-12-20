import { inject, provide, shallowRef, watch, type InjectionKey } from "vue";
import type { MusicCue } from "../local-music";

interface SceneScore {
  chapter: "arena" | "practice" | "qi" | "sea" | "foundation" | "conclave" | "nascent" | "nascentJourney";
  music: MusicCue;
  dialogue: boolean;
}

const scoreKey: InjectionKey<ReturnType<typeof provideSceneScore>> = Symbol("story-music");

const panelKey: typeof scoreKey = Symbol("panel-music");

// The visible scene owns its selection. A late unmount cannot clear its successor.
export function provideSceneScore(layer: "story" | "panel" = "story"): import("vue").ShallowRef<SceneScore | undefined> {
  const active = shallowRef<SceneScore>();
  provide(layer === "panel" ? panelKey : scoreKey, active);
  return active;
}

export function useSceneScore(read: () => SceneScore | undefined, layer: "story" | "panel" = "story") {
  const active = inject(layer === "panel" ? panelKey : scoreKey, null);
  if (!active) return;
  watch(read, (value, _, cleanup) => {
    if (!value) return;
    active.value = value;
    cleanup(() => { if (active.value === value) active.value = undefined; });
  }, { immediate:true });
}
