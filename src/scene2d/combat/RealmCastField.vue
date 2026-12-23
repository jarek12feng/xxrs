<script setup lang="ts">
import { useId } from "vue";
import type { CombatPhase } from "./sequence";
import type { CombatArt } from "../../combat";
import { ARRAY_CORE_X, ARRAY_CORE_Y } from "./artifact-effects";

defineProps<{
  art: CombatArt;
  realm: number;
  phase: CombatPhase;
  reflected: boolean;
  sheltered?: boolean;
  arrayTarget?: boolean;
}>();
const dustId = useId();
</script>

<template>
  <div
    class="realm-cast"
    :data-art="art"
    :data-phase="phase"
    :data-tide="art === 'tideCut' ? sheltered ? 'sheltered' : 'released' : undefined"
    :class="{ vast: realm >= 3 }"
    aria-hidden="true"
  >
    <div class="air" />
    <div class="cast-space spell-origin">
      <template v-if="art === 'tideCut'">
        <img class="crest distant" src="/art/combat/tidal-crest.webp" alt="" />
        <img class="crest near" src="/art/combat/tidal-crest.webp" alt="" />
      </template>
      <svg
        v-else-if="art === 'sealAnchor'"
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
      >
        <defs>
          <radialGradient :id="dustId">
            <stop offset=".5" stop-color="#495043" stop-opacity="0" />
            <stop offset=".84" stop-color="#847861" stop-opacity=".26" />
            <stop offset=".96" stop-color="#e9cf99" stop-opacity=".72" />
            <stop offset="1" stop-color="#f2ddad" stop-opacity="0" />
          </radialGradient>
        </defs>
        <g class="seal-ground">
          <ellipse cx="96" cy="58" rx="87" ry="14" :fill="`url(#${dustId})`" />
          <path
            class="stone-ridge"
            d="M8 59q22-13 58-11 M33 65q43 14 92 5 M111 45q40 1 64 12"
          />
        </g>
        <g
          class="stone-chips"
          fill="#6d7062"
          stroke="#d8c7a5"
          stroke-width=".4"
        >
          <path
            d="m64 54 1-3 2 2-1 2z m-18 4 2-2 2 1-1 2z m66 1 2-4 2 2-1 2z m17-8 2-2 2 1-2 3z m-39-1 1-2 2 1-1 1z"
          />
        </g>
      </svg>
      <template v-else-if="art === 'pearlReflect'">
        <i v-if="reflected && phase === 'strike'" class="mind-halo" />
        <i v-if="reflected && phase === 'impact'" class="far-halo" :style="arrayTarget ? { left: `${ARRAY_CORE_X}%`, top: `${ARRAY_CORE_Y}%` } : undefined" />
      </template>
      <svg
        v-else-if="art === 'springBind'"
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
      >
        <g class="grove">
          <path
            d="M-30 67Q10 61 43 68T95 52q12-7 20-26 M40 67Q71 65 86 47l2-16 M64 63q22 2 45-7t40-9"
          />
          <path d="M70 62q9-15 6-25m12 9q7-1 14-12m8 17q12-6 17-17" />
        </g>
      </svg>
      <svg v-else viewBox="0 0 100 100" preserveAspectRatio="none">
        <g v-if="art === 'qiWave' && (phase === 'strike' || phase === 'impact')" class="qi-edge">
          <path fill="#87ffefa8" d="M83 19Q123 54 72 72Q108 51 83 19Z" />
          <path fill="#fffde2" d="M89 24Q118 54 76 71Q112 53 89 24Z" />
        </g>
        <g class="wind-front">
          <path
            d="M-47 63 Q11 77 57 43 T151 19 M-32 68Q8 78 58 47T147 24 M-19 34Q29 46 63 22T135 8"
          />
        </g>
      </svg>
    </div>
  </div>
</template>

<style scoped src="./cast-space.css"></style>
<style scoped>
.realm-cast {
  position: absolute;
  inset: 0;
  overflow: hidden;
  pointer-events: none;
  --reach: 1;
}
.realm-cast.vast {
  --reach: 1.26;
}
.air {
  position: absolute;
  inset: 0;
  opacity: 0.1;
  transition: opacity 200ms;
  background: linear-gradient(165deg, #234a5840, transparent 70%);
}
[data-phase="strike"] .air,
[data-phase="impact"] .air {
  opacity: 1;
}
.spell-origin {
  transform: scaleX(var(--reach));
  transform-origin: 48% 50%;
}
svg {
  position: absolute;
  width: 100%;
  height: 100%;
  overflow: visible;
}
.crest {
  position: absolute;
  object-fit: fill;
  pointer-events: none;
  transform-origin: 20% 87%;
  transition:
    transform 240ms ease-out,
    opacity 180ms;
}
.crest.distant {
  left: -84%;
  top: -28%;
  width: 162%;
  height: 112%;
  scale: -1 1;
  transform-origin: 50% 86%;
  opacity: 0.08;
  transform: translateX(-12%) scaleY(0.23);
  filter: saturate(0.72);
}
.crest.near {
  left: -46%;
  top: -28%;
  width: 184%;
  height: 119%;
  opacity: 0.08;
  transform: translateX(-24%) scaleY(0.2);
}
[data-tide="sheltered"] .crest.near {
  left: -65%;
  top: 1%;
  width: 150%;
  height: 87%;
}
[data-tide="released"] .crest.near {
  left: -18%;
  top: 2%;
  height: 91%;
}
[data-phase="strike"] .distant {
  opacity: 0.53;
  transform: translateX(3%) scaleY(0.86);
}
[data-phase="impact"] .distant {
  opacity: 0.51;
  transform: translateX(9%) scaleY(0.76);
}
[data-phase="strike"] .near {
  opacity: 0.58;
  transform: translateX(0%) scaleY(0.84);
}
[data-phase="impact"] .near {
  opacity: 0.72;
  transform: translateX(14%) scaleY(0.89);
}
[data-tide="sheltered"][data-phase="impact"] .near {
  transform: translateX(5%) scaleY(0.84);
}
[data-tide="sheltered"][data-phase="return"] .near {
  transform: translateX(-15%) scaleY(0.22);
}
[data-phase="return"] .crest {
  opacity: 0;
  transform: translateX(16%) scaleY(0.32);
}
[data-art="sealAnchor"] .air {
  background: radial-gradient(
    ellipse at 67% 53%,
    transparent 10%,
    #39372835 68%,
    transparent
  );
}
.seal-ground,
.stone-chips {
  opacity: 0;
  transform-origin: 96% 58%;
}
.stone-ridge {
  fill: none;
  stroke: #cab899;
  stroke-width: 1.6;
  vector-effect: non-scaling-stroke;
}
[data-phase="strike"] .seal-ground {
  opacity: 0.48;
  transform: scale(0.27);
}
[data-phase="impact"] .seal-ground {
  animation: travelling-pressure 500ms ease-out both;
}
[data-phase="impact"] .stone-chips {
  animation: stone-lift 430ms ease-out both;
}
@keyframes travelling-pressure {
  from {
    opacity: 0.95;
    transform: scale(0.27);
  }
  to {
    opacity: 0.12;
    transform: scale(1.36);
  }
}
@keyframes stone-lift {
  0% {
    opacity: 0;
    transform: scaleX(0.45);
  }
  35% {
    opacity: 0.9;
    translate: 0 -5%;
  }
  100% {
    opacity: 0;
    transform: scaleX(1.48);
    translate: 0 2%;
  }
}
[data-art="pearlReflect"] .air {
  background: none;
}
[data-art="pearlReflect"] .spell-origin {
  transform: none;
}
.mind-halo,
.far-halo {
  position: absolute;
  left: 12%;
  top: 47%;
  width: 92%;
  height: 95%;
  translate: -50% -50%;
  border-radius: 50%;
  background: radial-gradient(
    ellipse,
    transparent 57%,
    #c3dddb33 66%,
    #dcd6f376 69%,
    transparent 72%
  );
  opacity: 0;
}
[data-phase="strike"] .mind-halo {
  animation: draw-in 240ms ease-in both;
}
.far-halo {
  left: 100%;
  top: 54%;
  width: 48%;
  height: 56%;
}
[data-phase="impact"] .far-halo {
  animation: resonate 280ms 110ms ease-out both;
}
@keyframes draw-in {
  from {
    opacity: 0.25;
    scale: 1.22;
  }
  to {
    opacity: 0.8;
    scale: 0.27;
  }
}
@keyframes resonate {
  from {
    opacity: 0;
    scale: 0.08;
  }
  25% {
    opacity: 0.8;
    scale: 0.28;
  }
  to {
    opacity: 0;
    scale: 1.13;
  }
}
.qi-edge { filter:drop-shadow(0 0 3px #7fffea); }
[data-phase="strike"] .qi-edge { animation:blade-flight var(--beat-time) ease-in both; }
[data-phase="impact"] .qi-edge { animation:cut-through var(--beat-time) ease-out both; }
@keyframes blade-flight {
  from { translate:-76% 0; scale:.9; opacity:.2; }
  to { translate:0 var(--cast-drop,0%); }
}
@keyframes cut-through {
  from { translate:0 var(--cast-drop,0%); }
  to { translate:12% var(--cast-drop,0%); opacity:0; }
}
.wind-front,
.grove {
  fill: none;
  opacity: 0;
}
.wind-front path,
.grove path {
  vector-effect: non-scaling-stroke;
  stroke: #d4f2eb;
  stroke-width: 3;
}
.grove path {
  stroke: #809f78;
  stroke-width: 5;
}
[data-phase="strike"] :is(.grove, .wind-front),
[data-phase="impact"] :is(.grove, .wind-front) {
  animation: front var(--beat-time,270ms) ease-out both;
}
@keyframes front {
  from {
    opacity: 0;
    transform: translateX(-25%) scaleX(0.75);
  }
  to {
    opacity: 0.64;
    transform: none;
  }
}
@media (prefers-reduced-motion: reduce) {
  .realm-cast {
    display: none;
  }
}
</style>
