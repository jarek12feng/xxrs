<script setup lang="ts">
import { useId } from "vue";

defineProps<{ stance: "practice" | "ready" | "rest" | "finished" }>();
const id = useId();
const labels = {
  practice: "贺崇翻过右腕，练着回锋",
  ready: "贺崇右手持剑，站在砖线对面",
  rest: "贺崇收剑，低头重系腕绳",
  finished: "贺崇的剑已归鞘，负手转身，回头一笑",
};
// The right cuff, hand and blade share a pivot on the original 640 × 960 portrait.
const blade = "L451 456L594 552L619 575L619 584L599 579L445 486L254 369";
const handAndSword = "M147 285L182 285L196 296Q215 281 242 294L251 316L253 329Q274 322 275 344" +
  blade + "Q243 389 226 373L220 363L210 361Q188 352 183 330L148 308Z";
const bladeGap = "M265 342" + blade + "Z";
</script>
<template>
  <svg class="spar-partner" viewBox="0 0 640 960" preserveAspectRatio="xMidYMax meet"
    role="img" :aria-label="labels[stance]" :data-stance="stance" focusable="false">
    <g transform="translate(640 0) scale(-1 1)">
      <template v-if="stance === 'practice'">
        <defs>
          <image :id="id + '-figure'" href="/art/secret-pact/he-chong-combat.webp" width="640" height="960"/>
          <clipPath :id="id + '-grip'"><path :d="handAndSword"/></clipPath>
          <clipPath :id="id + '-body'"><path :d="'M0 0H640V960H0Z ' + handAndSword" clip-rule="evenodd"/></clipPath>
          <clipPath :id="id + '-gap'"><path :d="bladeGap"/></clipPath>
        </defs>
        <!-- Robe immediately above the original blade fills the strip it uncovers. -->
        <g :clip-path="`url(#${id}-gap)`"><use :href="'#' + id + '-figure'" y="28"/></g>
        <use :href="'#' + id + '-figure'" :clip-path="`url(#${id}-body)`"/>
        <g class="spar-wrist"><use :href="'#' + id + '-figure'" :clip-path="`url(#${id}-grip)`"/></g>
      </template>
      <image v-else :href="stance === 'ready' ? '/art/secret-pact/he-chong-combat.webp'
        : stance === 'rest' ? '/art/reunions/he-wrist.webp' : '/art/reunions/he-turn.webp'"
        width="640" height="960" preserveAspectRatio="xMidYMax meet"/>
    </g>
  </svg>
</template>
<style scoped>
.spar-partner { pointer-events:none; overflow:visible; }
.spar-wrist { transform-origin:218px 295px; transform:rotate(-6deg); }
:global(.scene-paused) .spar-wrist { animation-play-state:paused; }
@media (prefers-reduced-motion:no-preference) {
  .spar-wrist { animation:spar-return-cut 5.6s ease-in-out infinite; }
}
@keyframes spar-return-cut {
  0%, 48%, 100% { transform:rotate(-6deg); }
  61% { transform:rotate(7deg); }
  73%, 84% { transform:rotate(-10deg); }
}
</style>
