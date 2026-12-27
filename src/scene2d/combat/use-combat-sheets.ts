import { ref, watch } from "vue";

// Only the current fighters are warmed. A stale response never marks a new
// fighter's atlas ready. Consumers latch readiness once at the start of a turn.
export function useCombatSheets(
  sources: () => string[],
  accepts: (src: string, width: number, height: number) => boolean = (_, w, h) => w === 1792 && h === 896,
) {
  const ready = ref(new Set<string>());
  watch(
    sources,
    (urls, _, onCleanup) => {
      const loaded = new Set<string>();
      ready.value = loaded;
      if (
        !urls.length ||
        typeof Image === "undefined" ||
        window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
      )
        return;
      const active = ready.value;
      const images = urls.map((src) => {
        const atlas = new Image();
        atlas.onload = () => {
          if (accepts(src, atlas.naturalWidth, atlas.naturalHeight)) active.add(src);
        };
        atlas.src = src;
        return atlas;
      });
      onCleanup(() => {
        for (const image of images) image.onload = null;
      });
    },
    { immediate: true },
  );
  return ready;
}
