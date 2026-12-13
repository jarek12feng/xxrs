<script setup lang="ts">
import type { CombatPhase } from "./sequence";

defineProps<{ kind: "spring" | "breath"; phase: CombatPhase }>();
</script>

<template>
  <svg :data-aura="kind" :data-phase="phase" aria-hidden="true" viewBox="-150 -150 300 300">
    <g v-if="kind === 'spring'" class="spring">
      <!-- The lower arc passes in front of the hem, the second curls back towards the heart. -->
      <g class="ribbon">
        <path d="M-106 52C-159 146 179 72 80 25C208 77-179 167-106 52Z"/>
        <path class="hair" d="M-95 66C-113 134 175 66 78 34M-72 49Q-42 19 56 20M-100 26C-73 66 104 25 84-24"/>
        <path d="M-91 75C-135-2 103 27 66-51C121 33-120 3-91 75Z"/>
      </g>
      <g v-for="(angle,i) in [-146,-103,-59,-11,31,80,127,169]" :key="angle" :transform="'rotate('+angle+')'">
        <g class="leaf" :style="{ '--lag': (i%3)*.08 }">
          <path d="M0 0Q-9-19 19-27Q20-7 0 0Z"/>
          <path d="M0 0Q6-16 19-27Q21-9 0 0Z" fill="#73edaa"/>
          <path d="M-7 4L-5 9L0 11L-5 12L-7 17L-8 12L-13 11L-8 9Z"/>
        </g>
      </g>
      <path class="bud" d="M0-44L4-5L41 0L4 4L0 39L-4 4L-36 0L-4-5Z"/>
    </g>
    <g v-else class="breath">
      <g class="coil">
        <path d="M-116-16C-68-151 108-109 98 20C92-82-53-132-116-16ZM113 9C39 148-103 92-98-22C-85 85 38 115 113 9Z"/>
        <path class="hair" d="M-111 16A113 95 0 0 1 87-61M103-6A105 98 0 0 1-68 80M-69-13A70 72 0 0 1 67 19"/>
        <path v-for="angle in [0,59,110,167,233,308]" :key="angle" :transform="'rotate('+angle+')'"
          d="M14 7L134-19L46 4L33 10Z"/>
      </g>
      <path class="core" d="M-61 0L-9-6L0-36L7-6L75 0L7 6L0 42L-8 6Z"/>
    </g>
  </svg>
</template>

<style scoped>
svg {
  position:absolute; width:112%; height:100%; left:50%; top:54%; translate:-50% -50%;
  pointer-events:none; overflow:visible; color:#78ef92; fill:#f1ffc5;
  filter:drop-shadow(0 0 4px currentColor);
}
.hair { fill:none; stroke:currentColor; stroke-width:1.8; stroke-linecap:round; }
[data-aura="breath"] { left:64%; top:49%; color:#68ecff; fill:#e4ffff; }
.core,.bud { filter:drop-shadow(0 0 9px currentColor); }
@media (prefers-reduced-motion:no-preference) {
  .spring { animation:fade var(--impact-time) both; }
  .ribbon { animation:rise var(--impact-time) ease-out both; }
  .leaf {
    animation:fold calc(var(--impact-time) * .78) cubic-bezier(.28,.12,.78,.55) both;
    animation-delay:calc(var(--lag) * var(--impact-time));
  }
  .bud { animation:bloom var(--impact-time) both; }
  [data-phase="approach"] .coil { animation:collect var(--beat-time) ease-in both; }
  [data-phase="approach"] .core { animation:light var(--beat-time) ease-in both; }
  [data-phase="strike"] .breath { animation:launch var(--beat-time) ease-out both; }
  [data-phase="strike"] .coil { transform:scale(.33); }
  @keyframes fade { 0%,100% {opacity:0} 16%,73% {opacity:1} }
  @keyframes rise { from { transform:translateY(52px) rotate(12deg) scale(.65) } to { transform:translateY(-42px) rotate(-14deg) scale(1.06) } }
  @keyframes fold {
    from { transform:rotate(-54deg) translateX(128px) scale(.45); opacity:0 }
    39% { transform:rotate(-13deg) translateX(89px); opacity:1 }
    to { transform:rotate(80deg) translateX(1px) scale(.12); opacity:.25 }
  }
  @keyframes bloom { 0%,36% {transform:scale(0)} 75% {transform:scale(1.13)} to {transform:scale(.4)} }
  @keyframes collect { from {opacity:.12; transform:scale(1.2) rotate(-80deg)} to {transform:scale(.33)} }
  @keyframes light { from {transform:scale(.15)} to {transform:scale(1)} }
  @keyframes launch { to {transform:translateX(95px) scale(2.1,.48); opacity:0} }
}
</style>
