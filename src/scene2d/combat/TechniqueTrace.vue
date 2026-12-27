<script setup lang="ts">
import type { TechniqueCast } from "../../combat/technique-move";
import type { CombatPhase } from "./sequence";

defineProps<{ cast: TechniqueCast; side: "player" | "enemy"; phase: CombatPhase | "single" }>();

// Small hand / weapon traces leave the target clear for the resolved hit.
// Geometry faces right. Mirroring the entire trace also reverses its travel.
const paths = {
  unite: "M-48 -11L42 -4 56 0 42 4 -48 11 -20 0Z M-35 -19H-30V19H-35Z",
  twins: "M-45 0Q-25 -40 0 0T45 0Q25 24 0 0T-45 0 M-45 0Q-25 40 0 0T45 0Q25 -24 0 0T-45 0",
  divide: "M-49 -23L14 -4 50 0 14 4 -49 23 -26 5 18 0 -26 -5Z",
  vein: "M-36 31Q-16 3 0 2Q18 0 33 -31Q21 7 0 7Q-21 9 -36 31 M-1 0Q-23 -24 -3 -34Q13 -24 -1 0 M8 11Q24 -4 35 8Q16 26 8 11",
  axis: "M-27 -27H27V27H-27Z M-22 -22V22H22V-22Z M0 -17L17 0 0 17 -17 0Z M-5 -5H5V5H-5Z",
  frost: "M0 -37L6 -8 36 -21 11 0 36 21 6 8 0 37 -6 8 -36 21 -11 0 -36 -21 -6 -8Z",
  lotus: "M0 27Q-29 -3 0 -36Q29 -3 0 27 M-6 24Q-42 18 -42 -16Q-10 -14 -6 24 M6 24Q42 18 42 -16Q10 -14 6 24 M-34 29H34L0 34Z",
  orbit: "M0 -33A33 33 0 1 1 0 33A33 33 0 1 1 0 -33 M0 -28Q-31 -14 0 0T0 28A28 28 0 0 0 0 -28",
  shell: "M0 -35Q18 -22 35 -23Q36 17 0 36Q-36 17 -35 -23Q-18 -22 0 -35M0 -28L28 -18Q27 15 0 29Q-27 15 -28 -18Z M0 -19L13 0 0 18 -13 0Z",
  lantern: "M0 -36L27 0 0 36 -27 0Z M0 -29L21 0 0 29 -21 0Z M-46 0Q0 -32 46 0Q0 32 -46 0M-37 0Q0 24 37 0Q0 -24 -37 0 M0 -13Q-16 0 0 13Q16 0 0 -13",
  pollen: "M-48 0L-3 -3 54 0 -3 3Z M-8 -5Q-35 0 -37 -28Q-15 -28 -8 -5 M-8 5Q-35 0 -37 28Q-15 28 -8 5",
  needles: "M-36 0L29 -30 15 -18Z M-49 0L51 -3 36 3Z M-36 1L29 30 15 18Z",
  bloom: "M0 18Q-30 -4 0 -33Q30 -4 0 18 M-4 21Q-40 16 -39 -14Q-11 -11 -4 21 M4 21Q40 16 39 -14Q11 -11 4 21 M-29 27Q0 23 29 27Q0 32 -29 27",
  rebound: "M0 -35C-48 -35 -48 35 0 35C48 35 48 -35 0 -35 M0 -30C42 -30 42 30 0 30C-42 30 -42 -30 0 -30 M0 -30Q-38 -5 0 0Q38 5 0 30Q23 6 0 4Q-49 0 0 -30",
  current: "M-39 7C-24 -34 27 -37 38 -3C11 -37 -18 -13 -39 7 M39 -7C24 34 -27 37 -38 3C-11 37 18 13 39 -7 M-25 6Q-4 -15 25 -6Q4 15 -25 6",
  sword: "M-55 11L42 -5 57 -3 43 2Z M-37 -3L31 -18 19 -11Z M-19 22L46 8 33 15Z",
  palm: "M-25 29Q20 0 -25 -29 Q38 -4 -25 29Z M-6 32Q43 1 -6 -32 Q60 0 -6 32Z M20 24Q53 0 20 -24 Q65 -2 20 24Z",
  vine: "M-36 29 Q-9 25 0 2 T38 -25 Q12 -22 4 3 T-36 29 M-10 18Q-34 18 -34 -8 Q-14 -6 -10 18 M1 5Q20 -7 34 4 Q24 17 1 5 M7 -13Q-14 -9 -15 -32 Q6 -31 7 -13",
  wave: "M-45 -25Q51 0 -45 25 Q23 0 -45 -25 M-14 -32Q77 0 -14 32 Q59 0 -14 -32 M14 -27Q72 0 14 27 Q58 0 14 -27",
  eye: "M-45 0Q0 -42 45 0 Q0 42 -45 0 M-38 0Q0 33 38 0 Q0 -33 -38 0 M-8 0Q0 -28 8 0 Q0 28 -8 0",
  stars: "M0 -33L30 15H-30Z M0 33L-30 -15H30Z M0 -21L-19 10H19Z M0 21L19 -10H-19Z",
  flame: "M-4 34Q-41 22 -27 -12 Q-25 3 -15 4 Q-21 -21 8 -36 Q-2 -21 12 -6 Q21 -1 20 -14 Q43 19 7 34 Q23 15 1 -2 Q-14 13 -4 34",
  fang: "M-43 -28L-4 -17 31 0 -5 -8 -12 5 -17 -10Z M-39 26L-7 9 -10 1 24 6 -6 17Z M12 -20L52 0 15 21 39 0Z",
  claw: "M-42 31Q-11 -7 40 -28Q-18 10 -42 31 M-27 33Q-5 3 46 -20Q4 5 -27 33 M-3 29Q10 8 46 -8Q31 3 -3 29",
  curse: "M-15 -32H15V30H-15Z M-12 -28V26H12V-28Z M-9 -16L9 -21 2 -9 10 -2 -6 4 8 14 -6 22 2 13 -10 4 4 -4 -2 -9 3 -17Z",
  gear: "M-10 -31H10V-20L20 -10H31V10H20L10 20V31H-10V20L-20 10H-31V-10H-20L-10 -20Z M-18 0L0 18 18 0 0 -18Z M-8 0L0 -8 8 0 0 8Z",
} satisfies Record<TechniqueCast["effect"], string>;
</script>

<template>
  <svg v-if="phase === 'approach' || phase === 'strike' || phase === 'single'" class="technique-trace" viewBox="-60 -40 120 80"
    :data-technique-cast="side" :data-technique="cast.technique" :data-skill="cast.name" :data-effect="cast.effect"
    :data-gesture="cast.gesture" :data-intensity="cast.intensity" :data-phase="phase" :style="{color:cast.color}" aria-hidden="true">
    <g :transform="side === 'enemy' ? 'scale(-1 1)' : undefined">
      <g class="gesture">
        <path :d="paths[cast.effect]" fill-rule="evenodd" />
        <path v-if="cast.intensity === 'burst'" class="echo" :d="paths[cast.effect]" fill-rule="evenodd" />
        <path class="glint" d="M-25 0L-2 -2 0 -15 2 -2 25 0 2 2 0 15 -2 2Z"/>
      </g>
    </g>
  </svg>
</template>

<style scoped>
.technique-trace {
  position:absolute; z-index:2; top:49%; left:70%; width:50%; height:36%; translate:-50% -50%;
  pointer-events:none; overflow:visible; fill:currentColor; filter:drop-shadow(0 0 3px currentColor);
  --flight: translate(35px, -5px);
}
[data-technique-cast="enemy"] { left:30%; }
[data-intensity="light"] { scale:.76; opacity:.82; }
[data-intensity="burst"] { scale:1.24; }
[data-effect="shell"], [data-effect="lantern"], [data-effect="pollen"] { scale:.76; }
[data-effect="unite"],[data-effect="twins"],[data-effect="divide"],[data-effect="vein"],
[data-effect="axis"],[data-effect="lotus"],[data-effect="frost"],[data-effect="orbit"] { scale:.78; }
.echo { transform:scale(1.23); opacity:.3; }
.glint { fill:#fffde6; }
[data-gesture="thrust"] { --flight:translate(68px,-12px) scale(1.3,.85); }
[data-gesture="push"] { --flight:translate(34px,0) scale(.9,1.4); }
[data-gesture="gather"] { --flight:translate(-13px,-20px) rotate(-20deg); }
[data-gesture="release"] { --flight:translate(45px,0) scale(1.12,1.32); }
[data-gesture="focus"] { --flight:scale(1.35,.28); }
[data-gesture="inscribe"] { --flight:rotate(80deg) scale(1.32); }
[data-gesture="draw"] { --flight:translate(-16px,-9px) scale(.65,1.45); }
[data-gesture="direct"] { --flight:translate(40px,14px) rotate(12deg); }
[data-gesture="pounce"] { --flight:translate(38px,19px) rotate(-18deg); }
@media (prefers-reduced-motion:no-preference) {
  .gesture { animation:windup var(--beat-time,180ms) ease-out both; }
  [data-phase="strike"] .gesture { animation-name:release; }
  [data-phase="single"] .gesture { animation-name:single; }
  @keyframes single {
    from {transform:scale(.24);opacity:0}
    30%,50% {transform:none;opacity:1}
    to {transform:var(--flight);opacity:0}
  }
  @keyframes windup { from {transform:scale(.24);opacity:0} to {transform:scale(1);opacity:1} }
  @keyframes release { 0%,15% {transform:none;opacity:1} to {transform:var(--flight);opacity:0} }
}
@media (prefers-reduced-motion:reduce) { .technique-trace { display:none } }
</style>
