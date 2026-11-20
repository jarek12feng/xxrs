import { ref, watch, type Ref } from "vue";

/** Only a newly saved opening in the current pass plays the procession. */
export function useSnowPassCast(opened: Ref<boolean | undefined>, moving: Ref<boolean>) {
  const casting = ref(false);
  const airborne = ref(false);
  watch(opened, (now, previous, onCleanup) => {
    if (previous !== false || now !== true || document.hidden ||
        window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    casting.value = true;
    airborne.value = true;
    const landing = window.setTimeout(() => { airborne.value = false; }, 1700);
    const finish = window.setTimeout(() => { casting.value = false; }, 4800);
    onCleanup(() => {
      window.clearTimeout(landing);
      window.clearTimeout(finish);
      casting.value = false;
      airborne.value = false;
    });
  });
  watch(moving, walking => { if (walking) airborne.value = false; });
  return { casting, airborne };
}
