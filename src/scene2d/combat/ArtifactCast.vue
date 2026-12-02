<script setup lang="ts">
import { computed } from "vue";
import { ARRAY_CORE_X, ARRAY_CORE_Y, type ArtifactEffect } from "./artifact-effects";
import type { CombatPhase } from "./sequence";
const props = defineProps<{
  effect: ArtifactEffect;
  phase: CombatPhase;
  reflected?: boolean;
  sheltered?: boolean;
  arrayTarget?: boolean;
}>();
const pearlTargetY = computed(() => props.arrayTarget ? ARRAY_CORE_Y : 54);
const pearlTargetX = computed(() => props.arrayTarget ? ARRAY_CORE_X : 100);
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
          :d="sheltered ? 'M9 52 Q48 25 95 45' : 'M9 55 Q53 48 100 37'"
        />
        <path
          v-if="!sheltered && phase === 'impact'"
          class="released-shear"
          d="M74 45 102 36M85 44 98 40 M96 33l6 3-5 5"
        />
        <path
          v-if="phase === 'return'"
          class="blade-return"
          :d="sheltered ? 'M95 45 Q53 76 9 52' : 'M100 37 Q60 57 9 52'"
        />
        <g v-if="sheltered && phase === 'return'" class="tide-ward">
          <path class="ward-curtain" d="M7 41Q28 53 21 67Q14 77-5 78Q12 68 14 56Z" />
          <path d="M7 41Q29 53 20 68Q14 76-5 78M16 59Q14 68 2 73" />
        </g>
      </g>
      <g v-else>
        <g v-if="phase === 'impact' && !reflected" class="pearl-ward">
          <path class="ward-light" d="M17 34Q28 47 18 64Q23 48 17 34Z" />
          <path d="M17 34Q28 47 18 64 M20 39Q27 47 20 56" />
        </g>
        <g v-if="phase === 'strike' && reflected" class="incoming-travel">
          <path class="incoming" :d="`M${pearlTargetX} ${pearlTargetY} Q56 65 12 47`" />
        </g>
        <g v-if="phase === 'impact' && reflected" class="reflection">
          <g class="reflection-travel">
            <path class="light-bloom" :d="`M12 47 Q54 38 ${pearlTargetX} ${pearlTargetY} Q54 46 12 47Z`" />
            <path class="reflected" :d="`M12 47 Q57 42 ${pearlTargetX} ${pearlTargetY}`" />
          </g>
          <path class="reflection-tip" :transform="`translate(${pearlTargetX} ${pearlTargetY})`" d="M-9 -3 0 0-9 4 M4-6l2-4 M4 6l2 4" />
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
  stroke: #a5ebd9;
  stroke-width: 1.8;
  animation: fade 220ms ease-out both;
}
.ward-curtain {
  fill: #529b8f78;
  stroke: none;
}
.released-shear {
  stroke: #e7fff7;
  stroke-width: 1.7;
  filter: drop-shadow(0 1px 2px #459f92);
  animation: fade 255ms ease-out both;
}
[data-shape="sword"].return .relic-position {
  animation: recall-blade 220ms linear both;
}
[data-shape="sword"].return .relic {
  rotate: 224deg;
}
.blade-wake {
  stroke: #b8f5e5;
  stroke-width: 3;
  filter: drop-shadow(0 2px 2px #388780);
  animation: reveal-from-caster 220ms linear both;
}
.blade-return {
  stroke: #82c9b9;
  stroke-width: 2;
  animation: reveal-from-foe 200ms linear both;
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
  stroke: #a0ede0;
  stroke-width: 2;
  filter: drop-shadow(0 1px 2px #266858);
  animation: fade 300ms both;
}
.ward-light {
  fill: #69c9b86b;
  stroke: none;
}
.incoming {
  stroke: #dabdf2;
  stroke-width: 2.3;
  filter: drop-shadow(0 1px 2px #4d356b);
}
.incoming-travel {
  animation: reveal-from-foe 190ms ease-in both;
}
.reflection-travel {
  animation: reveal-from-caster 120ms ease-out both;
}
.light-bloom {
  fill: #defff06e;
  stroke: none;
  animation: sparkle-out 210ms 80ms both;
}
.reflected {
  stroke: #f1ffeb;
  stroke-width: 2.8;
  filter: drop-shadow(0 1px 2px #287f6e);
}
.reflection-tip {
  stroke: #f1ffeb;
  stroke-width: 1.8;
  animation: sparkle-out 180ms 110ms ease-out both;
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
@keyframes sparkle-out {
  0%, 100% { opacity: 0; }
  25% { opacity: 1; }
}
@keyframes reveal-from-foe {
  from { clip-path: inset(-8px -8px -8px 100%); }
  to { clip-path: inset(-8px); }
}
@keyframes reveal-from-caster {
  from { clip-path: inset(-8px 100% -8px -8px); }
  to { clip-path: inset(-8px); }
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
@media (prefers-reduced-motion: reduce) {
  .artifact-flight * {
    animation: none !important;
    transition: none !important;
  }
}
</style>
