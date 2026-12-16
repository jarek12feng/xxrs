<script setup lang="ts">
defineProps<{ place: "current" | "landing" }>();
</script>

<template>
  <svg viewBox="0 0 210 90" :class="place" aria-hidden="true">
    <g v-if="place === 'current'">
      <path class="foam first" d="M10 39 Q55 57 90 39 T196 21 M44 51 Q70 53 95 41"/>
      <path class="foam second" d="M16 63 Q51 80 108 59 T197 50 M53 74 Q87 73 123 58"/>
      <path class="chip" d="m87 43 28 -9 7 5 -30 10 z" fill="#cd8742" stroke="#502d15" stroke-width="2"/>
    </g>
    <g v-else>
      <path class="foam" d="M170 28 Q119 13 77 41 T12 75 M170 32 Q113 29 88 51 T49 79"/>
      <path class="foam" d="M161 28 Q72 38 66 14 T96 21"/>
      <path v-for="kind in ['floating','sunken']" :key="kind" :class="kind" fill="#ffecc4" stroke="#6b582a"
        d="m137 32 q14 -11 26 -8 l-11 6 8 1 -12 1 5 3 -12 -1 -9 4 z"/>
    </g>
  </svg>
</template>
<style scoped>
svg { position:absolute; width:23%; pointer-events:none; z-index:2; filter:drop-shadow(0 2px 2px #0e201dc4); }
.current { left:41%; top:57%; }
.landing { left:47%; top:49%; }
.foam { fill:none; stroke:#fffeeddf; stroke-width:2; stroke-linecap:round; stroke-dasharray:14 5 3 4 22 4; }
.floating { transform:translate(-80px,-14px); }
.sunken { transform:translate(-108px,38px); opacity:.8; }
@media (prefers-reduced-motion:no-preference) {
  .first,.second { animation:wave 3.6s ease-in-out 2; }
  .second { animation-delay:1.25s; }
  .chip { animation:dip 3.6s ease-in-out 2; }
  .floating { animation:sweep 3.6s ease-in-out 2; }
  .sunken { animation:drift 3.6s ease-in-out 2; }
}
@keyframes wave {
  0% { transform:translateY(14px); opacity:0; }
  24% { opacity:1; }
  54% { transform:translateY(-22px); opacity:0; }
  85% { opacity:0; }
}
@keyframes dip {
  0%,48%,100% { transform:translateY(0); opacity:1; }
  64%,75% { transform:translateY(11px); opacity:.18; }
}
@keyframes sweep {
  from { transform:translate(0,0); }
  55% { transform:translate(-82px,-2px); }
  80% { transform:translate(-88px,-23px); }
}
@keyframes drift {
  from { transform:translate(5px,3px); opacity:1; }
  65% { transform:translate(-60px,17px); opacity:.64; }
}
</style>
