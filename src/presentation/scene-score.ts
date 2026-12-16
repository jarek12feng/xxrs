import { inject, provide, shallowRef, watch, type InjectionKey } from "vue";
import type { MusicCue } from "../local-music";

interface SceneScore {
  chapter: "qi" | "sea" | "foundation" | "nascentJourney";
  music: MusicCue;
  dialogue: boolean;
}

const scoreKey: InjectionKey<ReturnType<typeof provideSceneScore>> = Symbol("story-music");

// The visible scene owns its selection. A late unmount cannot clear its successor.
export function provideSceneScore(): import("vue").ShallowRef<SceneScore | undefined> {
  const active = shallowRef<SceneScore>();
  provide(scoreKey, active);
  return active;
}

export function useSceneScore(read: () => SceneScore | undefined) {
  const active = inject(scoreKey, null);
  if (!active) return;
  watch(read, (value, _, cleanup) => {
    if (!value) return;
    active.value = value;
    cleanup(() => { if (active.value === value) active.value = undefined; });
  }, { immediate:true });
}
