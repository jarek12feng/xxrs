import { inject, provide, shallowRef, watch, type InjectionKey, type ShallowRef } from "vue";

// A late decode must not uncover the people or controls of a newer scene.
// The renderer can retain the last painted plate while the new one loads.
export function usePaintedBackdrop(read: () => string) {
  const painted = shallowRef(typeof Image === "undefined" ? read() : "");
  watch(read, async (url, _, onCleanup) => {
    if (painted.value === url) return;
    if (!url) { painted.value = ""; return; }
    let cancelled = false;
    onCleanup(() => { cancelled = true; });
    const next = new Image();
    next.src = url;
    try { await next.decode?.(); } catch { /* Allow the CSS image to retry. */ }
    if (!cancelled) painted.value = url;
  }, { immediate: true });
  return painted;
}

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
