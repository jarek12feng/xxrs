import { ref, watch } from "vue";

/** Playback starts after settlement. Both skip and the final frame only release
 * the overlay, even when reduced motion finishes before the save UI unlocks. */
export function useTravelCompletion(busy: () => boolean, close: () => void) {
  const finished = ref(false);
  watch(() => finished.value && !busy(), close, { flush: "post", once: true });
  return {
    finished,
    complete() {
      finished.value = true;
    },
  };
}
