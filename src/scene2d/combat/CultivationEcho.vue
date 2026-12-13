<script setup lang="ts">
import { useId } from "vue";
import type { castTraining } from "./cultivation-echo";

defineProps<{
  realm: number;
  training?: ReturnType<typeof castTraining>;
  landing: boolean;
  recovery: boolean;
}>();
const glow = useId();
</script>

<template>
  <!-- One layer behind the caster. These marks never travel to the opponent or imply an extra hit. -->
  <svg viewBox="-150 -150 300 300" aria-hidden="true" :class="{ landing, recovery }">
    <defs>
      <radialGradient :id="glow">
        <stop stop-color="currentColor" stop-opacity=".42"/>
        <stop offset=".58" stop-color="currentColor" stop-opacity=".18"/>
        <stop offset="1" stop-color="currentColor" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <g v-if="realm >= 1" :data-realm-echo="realm" transform="translate(0 132)">
      <g class="floor">
        <ellipse rx="139" ry="27" :fill="'url(#'+glow+')'"/>
        <path d="M-111 3C-120-22 93-24 107-3C81-22-117-14-111 3ZM112-4C130 22-86 31-111 6C-75 25 118 16 112-4Z"/>
        <path class="fine" d="M-100-3C-66-18 111-13 91 4M-82 8Q2 22 84 6"/>
        <g v-if="realm >= 2">
          <ellipse class="fine" rx="132" ry="23" stroke-dasharray="51 7 4 5"/>
          <path d="M-146 0l16-5 17 5-17 4ZM146 0l-16-5-17 5 17 4ZM-19 22L0 17L19 22L0 28Z"/>
          <g v-for="side in [-1,1]" :key="side" :transform="'scale('+side+' 1)'">
            <path d="M45 15Q76 12 99-13Q95 8 45 15ZM82 11Q115 1 125-11Q123 7 82 11Z"/>
            <path v-if="realm >= 3" class="wisp" d="M58 6C183-30 80-70 163-115C96-71 204-29 58 6ZM82 5Q139-8 150-62Q156-9 82 5Z"/>
          </g>
        </g>
      </g>
    </g>
    <g v-if="training" :data-mastery="training.main" :data-rank="training.rank">
      <g class="manifest">
        <circle r="142" :fill="'url(#'+glow+')'"/>
        <g v-if="training.main === 'blade'" transform="translate(-12 77)">
          <g v-for="angle in (training.rank === 2 ? [-64,-42,-22,23,46] : [-36])" :key="angle" :transform="'rotate('+angle+')'">
            <g class="blade">
              <path d="M0-209L6-181L4-54L0-48L-4-54L-6-181Z"/>
              <path class="light" d="M0-209L0-51L-4-54L-5-181Z"/>
              <path d="M-15-63L-5-57H5L15-63L12-54L4-50L2-31L5-29L0-22L-5-29L-2-31L-4-50L-12-54Z"/>
              <path class="fine" d="M-9-168L-8-93M9-148L8-75"/>
            </g>
          </g>
        </g>
        <g v-else-if="training.main === 'spring'" transform="translate(0 95)">
          <g v-for="angle in (training.rank === 2 ? [-74,-53,-32,0,32,53,74] : [-46,46])" :key="angle" :transform="'rotate('+angle+')'">
            <g class="petal">
              <path d="M0 0Q-62-76 0-167Q59-83 0 0Z" opacity=".32"/>
              <path class="light" d="M0-167Q-52-80 0 0Q-64-76 0-167ZM0-167Q57-92 0 0Q50-91 0-167Z"/>
              <path class="fine" d="M0-10Q-10-85 0-130M0-152L-5-133L0-127L5-133Z"/>
            </g>
          </g>
        </g>
        <g v-else class="orbit">
          <circle r="109" stroke-dasharray="155 8 2 6" class="fine"/>
          <path d="M-118-8A118 118 0 0 1 100-63Q-34-209-118-8ZM118 8A118 118 0 0 1-100 63Q34 209 118 8Z"/>
          <g v-if="training.rank === 2">
            <circle r="128" class="fine" stroke-dasharray="37 6 2 5"/>
            <g v-for="angle in [0,60,120,180,240,300]" :key="angle" :transform="'rotate('+angle+')'">
              <path d="M0-148L11-121L0-96L-11-121ZM-34-117L-13-130L-17-121Z"/>
              <path class="light" d="M0-142L5-122L0-103L-5-122Z"/>
            </g>
          </g>
        </g>
      </g>
    </g>
  </svg>
</template>

<style scoped>
svg {
  position:absolute; left:50%; top:0; translate:-50% 0;
  width:154%; height:100%; overflow:visible; z-index:-1;
  color:#a5e7ef; fill:currentColor; pointer-events:none;
}
[data-realm-echo="2"],[data-mastery="blade"] { color:#ffcb60; }
[data-realm-echo="3"] { color:#dfccff; }
[data-mastery="spring"] { color:#98f5a2; }
[data-mastery="breath"] { color:#70f2f6; }
.fine { fill:none; stroke:currentColor; stroke-width:1.45; }
.light { fill:#fffde2; }
.floor,.manifest { filter:drop-shadow(0 0 3px currentColor); }
@media(prefers-reduced-motion:no-preference) {
  svg:not(.landing) .manifest,svg:not(.landing) .floor { animation:open var(--beat-time) ease-out both; }
  .landing { animation:settle var(--impact-time) ease-out both; }
  .recovery { animation:bloom var(--impact-time) ease-out both; }
  .orbit { animation:turn calc(950ms * var(--duel-scale,1)) ease-out both; }
  @keyframes open {
    from { transform:scale(.38) translateY(52px); opacity:0 }
    to { transform:scale(1); opacity:.93 }
  }
  @keyframes settle {
    from { opacity:.93 }
    32% { transform:scale(1.07); opacity:.72 }
    88%,100% { transform:scale(1.13) translateY(-5%); opacity:0 }
  }
  @keyframes bloom {
    from { transform:scale(.54) translateY(23%); opacity:0 }
    34%,56% { transform:scale(1); opacity:.89 }
    to { transform:scale(1.06) translateY(-4%); opacity:0 }
  }
  @keyframes turn { from {transform:rotate(-48deg)} to {transform:rotate(34deg)} }
}
</style>
