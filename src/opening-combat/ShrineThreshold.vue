<script setup lang="ts">
import { computed } from 'vue';
import type { Move } from '../combat';

const props = defineProps<{ tell: Move; remaining: number; maximum: number }>();
const cleared = computed(() => 1 - props.remaining / props.maximum);
const cord = computed(() => {
  const handX = 96 - 42 * cleared.value;
  const handY = 72 + 12 * cleared.value;
  return `M-20 152 Q22 145 49 141 T95 129 Q${handX - 8} 121 ${handX} ${handY}`;
});
</script>

<template>
  <div class="shrine-threshold" :data-current="tell" :style="{ '--cleared': cleared }">
    <span class="trapped-worker" role="img" aria-label="提药篓的药工正沿门内的红绳往外挪" />
    <svg class="threshold-lines" viewBox="0 0 240 160" preserveAspectRatio="none" aria-hidden="true">
      <path class="guide-cord" :d="cord" />
      <g class="rune-stream" transform="translate(34 0)">
        <path class="falling" d="M95 12 l4 23 -9 7 5 17 -9 24 5 34 M120 6 l-6 34 8 12 -9 19 3 24 -9 22 M146 17 l-2 24 8 10 -5 18 6 24" />
        <path class="crossing" d="M60 30 l34 15 13 24 23 8 12 18 35 18 M173 36 l-28 15 -12 20 -29 11 -15 18 -27 8" />
        <path class="exposed" d="M57 119 l26 -5 9 6 19 -4 M127 112 l14 -6 8 5 24 -6 M75 127 l21 -5 11 3 M134 123 l23 -6" />
      </g>
    </svg>
  </div>
</template>

<style scoped>
.shrine-threshold { position:absolute; inset:0; }
.trapped-worker {
  position:absolute; left:33%; bottom:17%; height:64%; aspect-ratio:1/2;
  background:url('/art/scene2d/opening-people-v1.png') right bottom / 200% 100% no-repeat;
  filter:brightness(.85) drop-shadow(0 4px 3px #17170cb3);
  transform:translateX(calc(-24% - var(--cleared) * 70%)) translateY(calc(var(--cleared) * 12%));
  transition: transform .42s ease-out;
}
.threshold-lines { position:absolute; inset:0; width:100%; height:100%; overflow:visible; }
.threshold-lines path { fill:none; stroke-linejoin:round; stroke-linecap:round; }
.guide-cord { stroke:#a84f37; stroke-width:2; filter:drop-shadow(0 1px 1px #381910); }
.rune-stream { stroke:#f8e5b7; stroke-width:1.8; filter:drop-shadow(0 0 3px #efa856); }
.rune-stream path { display:none; }
[data-current="guard"] .falling, [data-current="discern"] .crossing, [data-current="strike"] .exposed { display:block; }
@media(prefers-reduced-motion:reduce) { .trapped-worker { transition:none; } }
</style>
