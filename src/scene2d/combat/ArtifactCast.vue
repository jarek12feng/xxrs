<script setup lang="ts">
import { computed } from "vue";
import { ARRAY_CORE_X, ARRAY_CORE_Y, type ArtifactEffect } from "./artifact-effects";
import type { CombatPhase } from "./sequence";
import RelicEntrance from "./RelicEntrance.vue";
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
          <path class="seal-mark" d="M79 55L92 49H104L115 55L100 61H91Z M86 55L94 51H102L108 55L99 59H93Z"/>
          <path d="M74 54q8-2 9-5m26 1q3 4 11 4" />
        </g>
        <path
          v-if="phase === 'impact'"
          class="seal-fall"
          d="M79 18V37M82 10v22m9-25v28M95 16V39"
        />
      </g>
      <g v-else-if="effect.shape === 'sword'">
        <g v-if="phase === 'impact' && sheltered" class="backwash">
          <path d="M99 45 Q78 88 17 57 Q66 77 99 45Z" fill="#77eacc96" />
          <path d="M99 45Q72 84 17 57M88 61Q66 75 37 65" stroke="#dbfff9" stroke-width="2"/>
          <path d="M18 24Q39 59 9 83Q30 56 18 24" fill="#e0fff8" />
        </g>
        <g v-if="phase === 'impact' && !sheltered" class="breakwater" fill="#ddfff8">
          <path d="M68 49L123 34 99 46ZM84 37L112 32 98 39ZM92 49L111 44 101 49Z"/>
        </g>
        <path v-if="phase === 'strike' || phase === 'impact'" class="sword-current"
          :d="sheltered ? 'M16 45Q48 15 95 45Q52 8 16 45Z' : 'M16 45Q53 46 100 37Q54 54 16 45Z'" />
        <path
          v-if="phase === 'strike' || phase === 'impact'"
          class="blade-wake"
          :d="sheltered ? 'M16 45 Q48 15 95 45' : 'M16 45 Q53 46 100 37'"
        />
        <path
          v-if="!sheltered && phase === 'impact'"
          class="released-shear"
          d="M74 45 102 36M85 44 98 40 M96 33l6 3-5 5"
        />
        <path
          v-if="phase === 'return'"
          class="blade-return"
          :d="sheltered ? 'M95 45 Q53 76 16 45' : 'M100 37 Q60 57 16 45'"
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
      <RelicEntrance :shape="effect.shape" />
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
  left: 16%;
  top: 45%;
  width: clamp(38px, 18%, 96px);
  aspect-ratio: 1;
  translate: -50% -50%;
}
.relic {
  position: relative;
  display: block;
  width: 100%;
  height: 100%;
  object-fit: contain;
  filter: drop-shadow(1px 3px 2px #192319aa) drop-shadow(0 0 3px #fff1b88a);
}
[data-shape="seal"] .relic-position {
  width: clamp(46px, 19%, 104px);
  transition:
    left var(--beat-time) ease-out,
    top var(--beat-time) ease-in,
    scale var(--beat-time);
}
[data-shape="seal"].approach .relic-position {
  top: 30%;
  animation: lift var(--beat-time) ease-out;
}
[data-shape="seal"].strike .relic-position {
  left: 87%;
  top: 8%;
  scale: 1.35;
}
[data-shape="seal"].impact .relic-position {
  left: 87%;
  top: 37%;
  scale: 1.45;
  transition-duration: calc(var(--beat-time) * .35);
}
[data-shape="seal"].return .relic-position {
  left: 87%;
  top: 37%;
  scale: 0.55;
  opacity: 0;
  transition:
    opacity var(--beat-time),
    scale var(--beat-time);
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
  animation: pressure-wave var(--beat-time) ease-out both;
}
.seal-fall {
  stroke: #fbdf9a;
  stroke-width: 2;
  animation: fade var(--beat-time) ease-out both;
}
.seal-mark {
  fill-rule: evenodd;
  fill: #ffb54b88;
  stroke: #ffda92;
  stroke-width: 1;
  filter: drop-shadow(0 1px 3px #c06436);
}
[data-shape="sword"] .relic-position {
  width: clamp(58px, 24%, 134px);
  /* The tip extends past the image centre by roughly half a blade. */
  --blade-tip-x: 83%;
  --blade-tip-y:calc(45% + var(--cast-drop, 0%));
}
[data-shape="sword"] .relic-wake { transform:skewY(var(--wave-angle,0deg)); transform-origin:16% 45%; }
[data-shape="sword"].strike .relic { animation: edge var(--beat-time) ease-out both; }
[data-tide="sheltered"] .relic-position { --blade-mid-y:30%; --blade-back-y:67%; }
[data-tide="sheltered"].impact .relic { animation: turn-edge var(--beat-time) ease-in-out both; }
[data-tide="released"].impact .relic { animation: thrust var(--beat-time) ease-out both; }
.backwash { animation: reveal-from-foe calc(var(--beat-time) * .83) ease-out both; }
.breakwater { animation: thrust var(--beat-time) ease-out both; }
@keyframes edge { from { rotate:-12deg; scale:.72; } to { rotate:38deg; scale:1.25; } }
@keyframes turn-edge { from { rotate:38deg; scale:1.25; } to { rotate:224deg; } }
@keyframes thrust {
  from { translate:-6% 0; scale:1.25; }
  34% { translate:14% -2%; filter:drop-shadow(0 0 6px #afffe5) brightness(1.8); }
}
[data-shape="sword"] .relic {
  rotate: 38deg;
}
[data-shape="sword"].strike .relic-position {
  animation: cast-blade var(--beat-time) linear both;
}
[data-shape="sword"].impact .relic-position {
  left: var(--blade-tip-x, 95%);
  top: var(--blade-tip-y, 45%);
}
[data-tide="released"] .relic-position {
  --blade-tip-x: 88%;
  --blade-tip-y: calc(37% + var(--cast-drop, 0%));
  --blade-mid-y: 44%;
  --blade-back-y: 52%;
}
[data-tide="released"] .blade-wake {
  stroke: #dbfff3;
  stroke-width: 4;
}
.tide-ward {
  stroke: #a5ebd9;
  stroke-width: 1.8;
  animation: fade var(--beat-time) ease-out both;
}
.ward-curtain {
  fill: #529b8f78;
  stroke: none;
}
.released-shear {
  stroke: #e7fff7;
  stroke-width: 1.7;
  filter: drop-shadow(0 1px 2px #459f92);
  animation: fade var(--beat-time) ease-out both;
}
[data-shape="sword"].return .relic-position {
  animation: recall-blade var(--beat-time) linear both;
}
[data-shape="sword"].return .relic {
  rotate: 224deg;
}
.blade-wake {
  stroke: #b8f5e5;
  stroke-width: 3;
  filter: drop-shadow(0 2px 2px #388780);
}
.sword-current {
  fill: #65e2d599;
  filter: drop-shadow(0 2px 4px #4bbca9);
}
.strike .blade-wake,
.strike .sword-current {
  animation: reveal-from-caster var(--beat-time) linear both;
}
.blade-return {
  stroke: #82c9b9;
  stroke-width: 2;
  animation: reveal-from-foe var(--beat-time) linear both;
}
[data-shape="pearl"] .relic-position {
  left: 12%;
  top: 47%;
  width: clamp(38px, 13%, 72px);
  transition:
    scale var(--beat-time),
    opacity calc(var(--beat-time) * .6);
}
.approach .relic {
  animation: manifest var(--beat-time) ease-out both;
}
@keyframes manifest {
  from { opacity: .2; transform: scale(.45) translateY(28%); }
  75% { opacity: 1; transform: scale(1.1); }
  to { transform: scale(1); }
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
  animation: fade var(--beat-time) both;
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
  animation: reveal-from-foe var(--beat-time) ease-in both;
}
.reflection-travel {
  animation: reveal-from-caster calc(var(--beat-time) * .4) ease-out both;
}
.light-bloom {
  fill: #defff06e;
  stroke: none;
  animation: sparkle-out calc(var(--beat-time) * .7) calc(var(--beat-time) * .27) both;
}
.reflected {
  stroke: #f1ffeb;
  stroke-width: 2.8;
  filter: drop-shadow(0 1px 2px #287f6e);
}
.reflection-tip {
  stroke: #f1ffeb;
  stroke-width: 1.8;
  animation: sparkle-out calc(var(--beat-time) * .6) calc(var(--beat-time) * .37) ease-out both;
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
    left: 16%;
    top: 45%;
  }
  25% {
    left: 33%;
    top: var(--blade-mid-y, 38%);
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
    left: 16%;
    top: 45%;
  }
}
@media (prefers-reduced-motion: reduce) {
  .artifact-flight * {
    animation: none !important;
    transition: none !important;
  }
}
</style>
