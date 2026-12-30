<script setup lang="ts">
import { ref, watch } from "vue";
const props = defineProps<{
  step: number;
  open: boolean;
  cue: string | undefined;
}>();
const stamp = ref(0),
  broken = ref(false);
// Only animate an actual resolution. Restoring a saved scene has no previous board.
watch(
  () => [props.step, props.open] as const,
  ([step], [before, previous], onCleanup) => {
    if (step === before || !previous) return;
    if (!["failure", "minor-break", "vault-bronze"].includes(props.cue ?? ""))
      return;
    broken.value = props.cue === "failure";
    stamp.value = step;
    const id = setTimeout(() => (stamp.value = 0), 800);
    onCleanup(() => {
      clearTimeout(id);
      stamp.value = 0;
    });
  },
);
</script>
<template>
  <svg
    v-if="stamp"
    :key="stamp"
    class="seal-break"
    :class="{ broken }"
    viewBox="-110 -110 220 220"
    aria-hidden="true"
  >
    <circle r="62" stroke-width=".9" />
    <circle r="56" stroke-dasharray="6 3 12 2" stroke-width="4" />
    <path
      v-for="i in 8"
      :key="i"
      :transform="'rotate(' + 45 * i + ')'"
      d="M-15 -48H15L8 -40H-8ZM-4 -75H4M-7 -80H7M-12 -85H12"
    />
    <path
      d="M-12 -80L-3 -36L-18 -20L2 -9L-11 7L11 18L-2 29L13 67M-11 7L-25 9L-47 30M-18 -20L24 -33L43 -29"
      stroke-width="2.3"
    />
  </svg>
</template>
<style scoped>
.seal-break {
  position: absolute;
  pointer-events: none;
  width: min(34vh, 28%);
  left: 50%;
  top: 53%;
  translate: -50% -50%;
  z-index: 3;
  fill: none;
  stroke: #ffe098;
  filter: drop-shadow(0 0 4px #ffe08f);
  animation: part 0.77s ease-out both;
}
.broken {
  stroke: #ff9b6c;
  filter: drop-shadow(0 0 3px #b84113);
  animation-direction: reverse;
  animation-timing-function: ease-in;
}
@keyframes part {
  from {
    scale: 0.68;
    opacity: 0.2;
  }
  25% {
    scale: 0.9;
    opacity: 1;
  }
  to {
    scale: 1.68;
    opacity: 0;
  }
}
@media (prefers-reduced-motion: reduce) {
  .seal-break {
    display: none;
  }
}
</style>
