import { inject, provide, shallowRef, watch, type InjectionKey, type ShallowRef } from "vue";

// Only stages below StoryScenes report scenery. Inspectors and modal previews
// can change their own artwork without moving the player.
const sceneKey: InjectionKey<ShallowRef<string>> = Symbol("story-backdrop");

export function provideSceneBackdrop() {
  const current = shallowRef("");
  provide(sceneKey, current);
  return current;
}

export function useSceneBackdrop(read: () => string) {
  const current = inject(sceneKey, null);
  if (!current) return;
  watch(read, (image, _, cleanup) => {
    current.value = image;
    cleanup(() => { if (current.value === image) current.value = ""; });
  }, { immediate: true });
}
