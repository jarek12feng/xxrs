<script setup lang="ts">
import type { Move } from "../combat";
defineProps<{ tell?: Move }>();
</script>

<template>
  <div class="reverse-bed" :data-tell="tell" aria-hidden="true">
    <img src="/art/qi-progression/reverse-bed.webp" alt="" />
    <svg viewBox="0 0 1774 887" fill="none">
      <path d="M387 237 C419 273 550 286 447 319 S310 398 485 389 S555 457 765 407"/>
      <path d="M1406 184 C1401 267 1126 271 1314 324 S1279 411 1176 389 S1108 451 1016 414"/>
    </svg>
  </div>
</template>

<style scoped>
.reverse-bed {
  position:relative;
  aspect-ratio:2;
  filter:drop-shadow(0 5px 4px #201d15a6);
  pointer-events:none;
}
img, svg { position:absolute; inset:0; width:100%; height:100% }
svg { stroke:#c6fee1; stroke-width:15; stroke-linecap:round; opacity:.65; filter:drop-shadow(0 0 4px #6de8bd) }
path { stroke-dasharray:70 80 18 190; }
[data-tell="discern"] path + path { stroke:#fff2ba; stroke-width:26; }
[data-tell="guard"]::after {
  content:""; position:absolute; inset:12% 5% 15%;
  background:radial-gradient(ellipse at 50% 44%, #fffbd9ed, #99efc680 13%, transparent 57%);
}
[data-tell="strike"] svg { opacity:.18; }
[data-tell="strike"] path { stroke-dasharray:25 333; }
@media (prefers-reduced-motion:no-preference) {
  [data-tell] path { animation:flow 2.4s linear infinite; }
  :global(.scene-paused .reverse-bed path) { animation-play-state:paused; }
  [data-tell="guard"] path { animation-duration:1.1s; }
  [data-tell="strike"] path { animation-direction:reverse; }
  @keyframes flow { to { stroke-dashoffset:-358; } }
}
</style>
