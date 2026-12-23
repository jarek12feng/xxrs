<script setup lang="ts">
import { refinedTool, treasures } from "../../sect-return/reward";
import { computed, inject, onBeforeUnmount, watch } from "vue";
import { imprintSoundKey, imprintCue } from "./imprint-sound";
import RefinedCast from "./RefinedCast.vue";
import type { CombatPhase } from "./sequence";
import { earnedArts } from "../../techniques/earned";
const props = defineProps<{ name: string; phase: CombatPhase }>();
const tool = computed(() => refinedTool(props.name));
const sound = inject(imprintSoundKey, null);
watch(() => props.phase, phase => {
  const cue = imprintCue(props.name, phase);
  if (cue) sound?.play(cue);
}, { immediate: true });
onBeforeUnmount(() => sound?.stop());
const shape = computed(() => {
  const vault = Object.values(treasures).find((p) => p.name === props.name);
  if (vault) return vault.shape;
  switch (props.name) {
    case earnedArts.crownBlade.name:
      return "wave";
    case earnedArts.crownWard.name:
      return "peak";
    case earnedArts.crownSense.name:
      return "eye";
    case earnedArts.bloodEdge.name:
    case "照玄·断刃":
      return "cut";
    case earnedArts.bloodInk.name:
    case "照玄·留痕":
      return "ink";
    case "照玄·夺心":
      return "heart";
  }
});
</script>
<template>
  <RefinedCast v-if="tool" :tool="tool" :phase="phase" />
  <svg
    v-else-if="shape && (phase === 'strike' || phase === 'impact')"
    :data-imprint="shape"
    viewBox="0 0 800 320"
    preserveAspectRatio="none"
    aria-hidden="true"
  >
    <g v-if="shape === 'wave'">
      <path
        v-for="y in [0, 16, 32]"
        :key="y"
        :transform="'translate(0 ' + y + ')'"
        d="M230 194 Q412 70 497 155 T715 108 Q593 223 495 163 T230 194Z"
      />
    </g>
    <path
      v-else-if="shape === 'peak'"
      d="M105 237L205 119 246 164 329 41 401 181 430 143 505 232 M135 232L208 146 247 190 328 77 399 206 431 169 477 232"
    />
    <path
      v-else-if="shape === 'cut'"
      d="M279 241L482 119 453 152 691 37 475 171 492 139Z M446 75L575 257 520 164Z"
    />
    <g v-else>
      <path
        v-if="shape === 'eye'"
        d="M296 169Q491 22 681 169Q491 310 296 169Z"
      />
      <circle cx="490" cy="167" r="70" stroke-dasharray="63 8 42 12" />
      <circle cx="490" cy="167" r="57" stroke-width="2" />
      <path d="M491 105L503 164 491 229 478 164Z M453 164H530" />
    </g>
  </svg>
</template>
<style scoped>
svg {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  z-index: 1;
  pointer-events: none;
  color: #9ceaff;
  fill: color-mix(in srgb, currentColor 18%, transparent);
  stroke: currentColor;
  stroke-width: 3;
  filter: drop-shadow(0 0 5px currentColor);
}
[data-imprint="peak"] {
  color: #ffd777;
  transform-origin: 34% 72%;
}
[data-imprint="cut"] {
  color: #ffb08b;
}
[data-imprint="eye"],
[data-imprint="heart"] {
  color: #f3ddff;
}
[data-imprint="ink"] {
  color: #74ffd9;
}
@media (prefers-reduced-motion: no-preference) {
  svg {
    animation: write calc(var(--beat-time) + var(--impact-time)) ease-out both;
  }
  [data-imprint="peak"] {
    animation-name: raise;
  }
  @keyframes write {
    from {
      opacity: 0.2;
      clip-path: inset(0 80% 0 0);
    }
    44% {
      opacity: 1;
      clip-path: inset(0);
    }
    to {
      opacity: 0;
      translate: 4%;
    }
  }
  @keyframes raise {
    from {
      scale: 0.65 0.1;
      opacity: 0;
    }
    45% {
      scale: 1;
      opacity: 1;
    }
    to {
      opacity: 0;
      scale: 1.1;
    }
  }
}
</style>
