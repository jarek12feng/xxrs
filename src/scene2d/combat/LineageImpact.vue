<script setup lang="ts">
import { computed } from "vue";
import type { CombatArt } from "../../combat";
import { castTraining, type BattleLoadout } from "./cultivation-echo";
import type { CombatBeat } from "./sequence";

const props = defineProps<{
  beat: CombatBeat | null;
  loadout?: BattleLoadout;
  art?: CombatArt;
}>();
const training = computed(() => castTraining(props.loadout, props.art, false));
</script>

<template>
  <svg
    v-if="training && beat?.phase === 'impact'"
    class="hand-trace"
    aria-hidden="true"
    viewBox="0 0 120 180"
    :data-school="training.main"
    :style="{ '--length': beat.phaseMs + 'ms' }"
  >
    <g v-if="training.main === 'spring'">
      <path d="M80 165 Q128 164 109 137 T92 101 Q90 83 118 76" />
      <path d="M92 164 Q73 132 101 123 Q140 111 110 93" />
      <g
        v-for="(point, i) in [
          '109 145',
          '93 123',
          '118 110',
          '94 91',
          '111 79',
        ]"
        :key="point"
        :transform="
          'translate(' + point + ') rotate(' + (i % 2 ? -131 : -45) + ')'
        "
      >
        <path class="leaf" d="M0 0 Q5 -8 18 -3 Q10 5 0 0Z" />
      </g>
    </g>
    <g v-else-if="training.main === 'blade'">
      <path class="leaf" d="M56 112 Q118 91 195 37 Q141 85 56 112Z" />
      <path d="M99 104 L166 68 M78 93 L132 63" />
    </g>
    <g v-else>
      <path d="M152 45 C50 28 67 129 129 111 C181 93 141 50 99 77" />
      <path d="M164 121 C64 141 65 44 118 52 C172 65 151 100 102 92" />
      <circle cx="119" cy="82" r="5" class="leaf" />
    </g>
  </svg>
</template>

<style scoped>
.hand-trace {
  z-index: 2;
  pointer-events: none;
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  overflow: visible;
  fill: none;
  stroke: currentColor;
  color: #ffe6a6;
  stroke-width: 1.3;
  stroke-linecap: round;
  filter: drop-shadow(0 0 4px currentColor);
  animation: glimpse var(--length) ease-out both;
}
[data-school="spring"] {
  color: #b8ff8a;
}
[data-school="breath"] {
  color: #87efff;
}
.leaf {
  fill: #fffdd9;
  stroke-width: 0.55;
}
@media (prefers-reduced-motion: no-preference) {
  .hand-trace > g {
    stroke-dasharray: 320;
    animation: trace var(--length) ease-out both;
  }
  .hand-trace[data-school="breath"] > g {
    transform-origin: 119px 82px;
    animation-name: turn;
  }
}
@keyframes trace {
  from {
    stroke-dashoffset: 275;
  }
  to {
    stroke-dashoffset: 0;
  }
}
@keyframes turn {
  from {
    transform: rotate(-80deg) scale(0.35);
  }
  to {
    transform: rotate(58deg) scale(1.2);
  }
}
@keyframes glimpse {
  0%,
  100% {
    opacity: 0;
  }
  22%,
  62% {
    opacity: 1;
  }
}
</style>
