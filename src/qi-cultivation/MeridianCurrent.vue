<script setup lang="ts">
import type { QiCultivation } from "./state";
defineProps<{ work: NonNullable<QiCultivation["work"]>; current: boolean }>();
</script>

<template>
  <svg viewBox="-90 -90 180 180" aria-hidden="true" :class="{ strained: work.pressure >= 3 }">
    <circle r="74" fill="#0b2625ad" stroke="#f9df9c" stroke-opacity=".65" />
    <circle r="61" class="path" />
    <circle r="61" class="path progress" pathLength="6" :stroke-dasharray="`${work.progress} 6`" transform="rotate(-90)" />
    <g v-if="current" class="waves">
      <path d="M-49 20 Q-71 -35 -4 -42 T46 14 Q49 -46 -6 -33 T-49 20" />
      <path d="M-49 20 Q-71 -35 -4 -42 T46 14 Q49 -46 -6 -33 T-49 20" transform="rotate(180)" />
    </g>
    <circle v-for="n in 6" :key="n" :transform="`rotate(${n * 60})`" cy="-61" r="6" class="point" :class="{ lit: n <= work.progress }" />
    <text text-anchor="middle" y="6">{{ current ? "青嶂旧纹" : "小周天" }}</text>
  </svg>
</template>

<style scoped>
svg {
  display: block;
  width: clamp(134px, 14vw, 200px);
  --breath: #ffda8c;
}
svg.strained { --breath: #ff9262; }
.path { fill: none; stroke: #adc2af; }
.progress { stroke: var(--breath); stroke-width: 3; transition: stroke-dasharray .45s; }
.point { fill: #173d37; stroke: #ecdcb1; }
.lit { fill: var(--breath); filter: drop-shadow(0 0 4px var(--breath)); }
.waves { fill: #98f7e3; opacity: .8; }
text { fill: #fff2cb; font: bold 17px serif; }
@media (prefers-reduced-motion: no-preference) {
  .waves { animation: breathe 2.4s ease-in-out infinite alternate; }
}
@media (prefers-reduced-motion: reduce) {
  .progress { transition: none; }
}
@keyframes breathe { to { opacity: .5; transform: scale(.9) rotate(15deg); } }
</style>
