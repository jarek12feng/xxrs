<script setup lang="ts">
import WalkingActor from "../scene2d/WalkingActor.vue";
import type { CharacterId } from "../presentation/art";
import type { RidgeSurvey } from "./ridge-survey";
defineProps<{ character: CharacterId; turn: RidgeSurvey["turn"] }>();
</script>
<template>
  <div class="ford-current" :class="turn" aria-hidden="true">
    <svg viewBox="0 0 1000 600" preserveAspectRatio="none">
      <g class="river">
        <path
          stroke="#21595654"
          stroke-width="35"
          d="M-20 335 Q110 366 246 354 T480 345 T763 328 L1020 347"
        />
        <path
          v-for="i of 3"
          :key="i"
          :transform="'translate(0 ' + (i * 9 - 18) + ')'"
          d="M-20 335 Q110 366 246 354 T480 345 T763 328 L1020 347"
        />
      </g>
      <g
        v-for="(x, i) in [220, 505, 718]"
        :key="x"
        :transform="'translate(' + x + ' ' + (355 - 11 * i) + ')'"
      >
        <ellipse
          v-for="r in [1, 2, 3]"
          :key="r"
          :rx="45 * r"
          :ry="8 * r"
          :style="{ animationDelay: i * 0.08 + r * 0.1 + 's' }"
        />
      </g>
    </svg>
    <WalkingActor
      class="ford-spirit"
      :character="character"
      label="元婴"
      :position="{ x: 26, y: 85 }"
      :facing="1"
      :moving="false"
      :frame="0"
      pose="guard"
    />
  </div>
</template>
<style scoped>
.ford-current,
svg {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
}
svg {
  fill: none;
  stroke: #c9fff6;
  stroke-width: 1.6;
  filter: drop-shadow(0 0 3px #95e5ec);
}
.river {
  animation: press-stream 2.5s ease-in-out both;
  stroke-dasharray: 2 7 16 60 9 11 3 10 24 90;
}
.river path:first-child {
  stroke-dasharray: none;
}
.river path:nth-child(even) {
  stroke: #fff5c9;
  stroke-dashoffset: 81;
}
ellipse {
  transform-origin: center;
  transform-box: fill-box;
  animation: ford-ring 1.75s ease-out both;
}
.ford-spirit {
  width: 7%;
  height: 15%;
  filter: drop-shadow(0 0 5px #63fffe) brightness(1.05);
  animation: carry-axle 2.5s ease-in-out both;
}
.middle {
  --bend: 51%;
}
.south {
  --bend: 74%;
}
@keyframes carry-axle {
  0% {
    left: 26%;
    top: 85%;
    opacity: 0;
  }
  28% {
    left: 24.5%;
    top: 55%;
    opacity: 0.9;
  }
  65% {
    left: var(--bend);
    top: 51%;
    opacity: 0.9;
  }
  100% {
    left: 81%;
    top: 48%;
    opacity: 0;
  }
}
@keyframes ford-ring {
  from {
    transform: scale(0.28);
    opacity: 1;
  }
  to {
    transform: scale(1.45);
    opacity: 0;
  }
}
@keyframes press-stream {
  from {
    opacity: 0;
    transform: translateY(3%);
  }
  20%,
  68% {
    opacity: 1;
    transform: translateY(0);
  }
  to {
    opacity: 0;
    stroke-dashoffset: -400;
  }
}
@media (prefers-reduced-motion: reduce) {
  .ford-current {
    display: none;
  }
}
</style>
