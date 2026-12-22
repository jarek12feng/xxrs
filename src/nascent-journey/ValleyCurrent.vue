<script setup lang="ts">
import type { ValleyArt } from "./valley-mastery";
defineProps<{cast: ValleyArt}>();
</script>
<template>
  <svg :class="cast" class="valley-current" aria-hidden="true" viewBox="0 0 1000 560" preserveAspectRatio="none">
    <g v-if="cast==='splitLedge'">
      <path d="M795 310 Q686 389 332 263 Q662 402 795 310Z" fill="#fff3cc"/>
      <path d="M622 334l-32 -47m42 47 73 -29m-97 30 -70 -35m89 34 43 33"/>
    </g>
    <g v-else-if="cast==='graftSpring'">
      <path v-for="n in 4" :key="n" :d="'M842 306 Q780 '+(360+n*12)+' 650 373 T450 413 Q370 '+(458-n*18)+' 230 415'" :style="{animationDelay:(n-1)*.14+'s'}"/>
      <path d="M748 362q-17 -32 -49 -23q17 22 49 23M517 401q-31 -31 -54 -26q8 23 54 26" fill="#abdd83"/>
    </g>
    <g v-else>
      <path d="M550 374C650 438 778 246 834 310C861 341 766 325 772 294M550 374C522 300 604 270 469 263C413 260 426 289 492 280"/>
      <ellipse v-for="n in 6" :key="n" :cx="n%2?469:832" :cy="n%2?263:311" rx="63" ry="18" :style="{animationDelay:n*.085+'s'}"/>
    </g>
  </svg>
</template>
<style scoped>
.valley-current{position:absolute;inset:0;width:100%;height:100%;fill:none;pointer-events:none;stroke:#fef3c2;stroke-width:2;filter:drop-shadow(0 0 5px currentColor);animation:fade 2.1s both}
.splitLedge{color:#fac471;animation-duration:1.1s}
.splitLedge g{animation:sweep .44s ease-out both}
.graftSpring{stroke:#c9ffbb;color:#4cda88}
.forkCall{stroke:#c0f6ff;color:#81cee3}
.graftSpring path,.forkCall path{stroke-dasharray:780;animation:creep 1.2s ease-out both}
ellipse{transform-origin:center;transform-box:fill-box;animation:ring 1s both}
@keyframes ring{from{transform:scale(.04)}to{transform:scale(1.45);opacity:0}}
@keyframes creep{from{stroke-dashoffset:780}to{stroke-dashoffset:0}}
@keyframes fade{0%,100%{opacity:0}15%,68%{opacity:1}}
@keyframes sweep{from{clip-path:inset(0 0 0 80%)}to{clip-path:inset(0 0 0 20%)}}
@media(prefers-reduced-motion:reduce){.valley-current{display:none}}
</style>
