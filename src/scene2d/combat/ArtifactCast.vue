<script setup lang="ts">
import type { ArtifactEffect } from "./artifact-effects";
import type { CombatPhase } from "./sequence";
defineProps<{
  effect: ArtifactEffect;
  phase: CombatPhase;
  reflected?: boolean;
  sheltered?: boolean;
}>();
</script>

<template>
  <div
    class="artifact-flight cast-space"
    :data-shape="effect.shape"
    :class="phase"
    :data-tide="effect.shape === 'sword' ? sheltered ? 'sheltered' : 'released' : undefined"
    aria-hidden="true"
  >
    <svg class="relic-wake" viewBox="0 0 100 100" preserveAspectRatio="none">
      <g v-if="effect.shape === 'seal'">
        <g class="pressure">
          <ellipse cx="97" cy="54" rx="18" ry="3.3" />
          <path d="M74 54q8-2 9-5m26 1q3 4 11 4" />
        </g>
        <path
          v-if="phase === 'impact'"
          class="seal-fall"
          d="M92 10v22m9-25v28"
        />
      </g>
      <g v-else-if="effect.shape === 'sword'">
        <path
          v-if="phase === 'strike' || phase === 'impact'"
          class="blade-wake"
          pathLength="1"
          :d="sheltered ? 'M9 52 Q48 25 95 45' : 'M9 55 Q53 48 100 37'"
        />
        <path
          v-if="phase === 'return'"
          class="blade-return"
          pathLength="1"
          :d="sheltered ? 'M95 45 Q53 76 9 52' : 'M100 37 Q60 57 9 52'"
        />
        <path v-if="sheltered && phase === 'return'" class="tide-ward" d="M-7 73Q24 64 10 33" />
      </g>
      <g v-else>
        <ellipse
          v-if="phase === 'impact' && !reflected"
          class="pearl-ward"
          cx="12"
          cy="47"
          rx="5"
          ry="13"
        />
        <path
          v-if="phase === 'strike'"
          class="incoming"
          pathLength="1"
          d="M96 36 Q61 32 12 47"
        />
        <g v-if="phase === 'impact'" v-show="reflected" class="reflection">
          <path class="light-bloom" d="M12 47 Q51 38 96 34 Q56 46 12 47Z" />
          <path class="reflected" pathLength="1" d="M12 47 Q59 40 96 34" />
        </g>
      </g>
    </svg>
    <div class="relic-position">
      <img :src="effect.image" alt="" class="relic" />
    </div>
  </div>
</template>

<style scoped src="./cast-space.css"></style>
<style scoped>
.relic-wake {
  position: absolute;
  width: 100%;
  height: 100%;
  overflow: visible;
  fill: none;
  stroke-linecap: round;
}
.relic-wake path,
.relic-wake ellipse {
  vector-effect: non-scaling-stroke;
}
.relic-position {
  position: absolute;
  left: 9%;
  top: 52%;
  width: clamp(38px, 18%, 96px);
  aspect-ratio: 1;
  translate: -50% -50%;
}
.relic {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: contain;
  filter: drop-shadow(1px 3px 2px #192319aa);
}
[data-shape="seal"] .relic-position {
  width: clamp(38px, 15%, 85px);
  transition:
    left 210ms ease-out,
    top 170ms ease-in,
    scale 170ms;
}
[data-shape="seal"].approach .relic-position {
  top: 30%;
  animation: lift 180ms ease-out;
}
[data-shape="seal"].strike .relic-position {
  left: 97%;
  top: 8%;
  scale: 1.35;
}
[data-shape="seal"].impact .relic-position {
  left: 97%;
  top: 34%;
  scale: 1.45;
  transition-duration: 105ms;
}
[data-shape="seal"].return .relic-position {
  left: 97%;
  top: 34%;
  scale: 0.55;
  opacity: 0;
  transition:
    opacity 190ms,
    scale 190ms;
}
.pressure {
  opacity: 0;
  stroke: #ead39c;
  stroke-width: 2;
  transform-origin: 97% 54%;
}
.strike .pressure {
  opacity: 0.58;
  scale: 0.65;
}
.impact .pressure {
  animation: pressure-wave 300ms ease-out both;
}
.seal-fall {
  stroke: #fbdf9a;
  stroke-width: 2;
  animation: fade 240ms ease-out both;
}
[data-shape="sword"] .relic-position {
  width: clamp(48px, 21%, 115px);
}
[data-shape="sword"] .relic {
  rotate: 56deg;
}
[data-shape="sword"].strike .relic-position {
  animation: cast-blade 225ms linear both;
}
[data-shape="sword"].impact .relic-position {
  left: var(--blade-tip-x, 95%);
  top: var(--blade-tip-y, 45%);
}
[data-tide="released"] {
  --blade-tip-x: 100%;
  --blade-tip-y: 37%;
  --blade-mid-y: 48%;
  --blade-back-y: 52%;
}
[data-tide="released"] .blade-wake {
  stroke: #dbfff3;
  stroke-width: 4;
}
.tide-ward {
  stroke: #95e5d3;
  stroke-width: 4;
  animation: fade 220ms ease-out both;
}
[data-shape="sword"].return .relic-position {
  animation: recall-blade 220ms linear both;
}
[data-shape="sword"].return .relic {
  rotate: 224deg;
}
.blade-wake,
.blade-return,
.incoming,
.reflected {
  stroke-dasharray: 1;
  animation: trace 220ms both;
}
.blade-wake {
  stroke: #b8f5e5;
  stroke-width: 3;
  filter: drop-shadow(0 2px 2px #388780);
}
.blade-return {
  stroke: #82c9b9;
  stroke-width: 2;
}
[data-shape="pearl"] .relic-position {
  left: 12%;
  top: 47%;
  width: clamp(25px, 9%, 48px);
  transition:
    scale 140ms,
    opacity 180ms;
}
[data-shape="pearl"].strike .relic-position {
  scale: 0.84;
}
[data-shape="pearl"].impact .relic {
  filter: drop-shadow(0 0 7px #effff3) brightness(1.3);
}
[data-shape="pearl"].return .relic-position {
  scale: 0.65;
  opacity: 0;
}
.pearl-ward {
  stroke: #cee5cf;
  stroke-width: 2;
  animation: fade 300ms both;
}
.incoming {
  stroke: #c3b1a4;
  stroke-width: 2;
}
.light-bloom {
  fill: #ddfce496;
  stroke: none;
}
.reflected {
  stroke: #f1ffeb;
  stroke-width: 2.5;
  animation-duration: 120ms;
}
@keyframes lift {
  from {
    transform: translateY(50%) scale(0.65);
  }
}
@keyframes pressure-wave {
  from {
    opacity: 0.95;
    scale: 0.55;
  }
  to {
    opacity: 0.15;
    scale: 1.35;
  }
}
@keyframes fade {
  to {
    opacity: 0;
  }
}
/* Sample the two wake curves in battlefield coordinates so the blade stays on the crest. */
@keyframes cast-blade {
  from {
    left: 9%;
    top: 52%;
  }
  25% {
    left: 29%;
    top: var(--blade-mid-y, 41%);
  }
  50% {
    left: 50%;
    top: var(--blade-mid-y, 37%);
  }
  75% {
    left: 72%;
    top: var(--blade-tip-y, 38%);
  }
  to {
    left: var(--blade-tip-x, 95%);
    top: var(--blade-tip-y, 45%);
  }
}
@keyframes recall-blade {
  from {
    left: var(--blade-tip-x, 95%);
    top: var(--blade-tip-y, 45%);
  }
  25% {
    left: 74%;
    top: var(--blade-back-y, 57%);
  }
  50% {
    left: 52%;
    top: var(--blade-back-y, 62%);
  }
  75% {
    left: 31%;
    top: var(--blade-back-y, 61%);
  }
  to {
    left: 9%;
    top: 52%;
  }
}
@keyframes trace {
  from {
    stroke-dashoffset: 1;
  }
  to {
    stroke-dashoffset: 0;
  }
}
@media (prefers-reduced-motion: reduce) {
  .artifact-flight * {
    animation: none !important;
    transition: none !important;
  }
}
</style>
