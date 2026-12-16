<script setup lang="ts">
defineProps<{ effect: string; turn: number }>();
</script>

<template>
  <svg class="vault-response" aria-hidden="true" viewBox="0 0 180 120" fill="none">
    <g v-if="turn === 0 && effect === 'guard'" stroke-linecap="round" class="vine">
      <path d="M30 116Q8 69 44 65T65 49Q30 40 44 78T14 92M42 68Q21 35 64 27L77 36M33 77Q67 90 64 44" stroke="#40512a" stroke-width="6"/>
      <path d="M30 116Q8 69 44 65T65 49Q30 40 44 78T14 92M42 68Q21 35 64 27L77 36M33 77Q67 90 64 44" stroke="#b8da75" stroke-width="2"/>
      <path d="M38 55Q10 48 15 35Q32 35 38 55M29 80Q0 78 7 63Q25 65 29 80M60 29Q53 6 40 15Q44 26 60 29" fill="#90bd63"/>
    </g>
    <g v-else-if="turn === 0 && effect === 'strike'" class="crack">
      <path d="M65 34L85 44L80 52L115 76L94 54L98 48Z" fill="#ffd687" stroke="#fff6ce"/>
      <path d="M69 48L52 44M83 37L74 29M107 47L124 44M108 55L130 62" stroke="#ffdc99" stroke-width="2"/>
    </g>
    <g v-else-if="turn === 1 && effect === 'strike'" class="sweep" stroke="#ffd9a0" stroke-width="2">
      <path d="M118 41Q72 9 8 62Q42 43 77 43M57 32L30 40M81 26L48 29"/>
    </g>
    <g v-else class="tone" stroke="#9ee8ed">
      <ellipse cx="90" cy="52" rx="24" ry="14" stroke-width="2"/>
      <ellipse cx="90" cy="52" rx="38" ry="24"/>
      <path d="M85 52L90 44L95 52L90 60Z" fill="#c9f6ef"/>
    </g>
  </svg>
</template>

<style scoped>
.vault-response { position:absolute; left:3%; width:94%; bottom:7%; pointer-events:none; overflow:visible; }
.vine { filter:drop-shadow(0 0 3px #7cbf55); }
.crack,.sweep { filter:drop-shadow(0 0 4px #f08716); }
.tone { filter:drop-shadow(0 0 4px #4ab6d0); transform-origin:center; }
@media(prefers-reduced-motion:no-preference) {
  .tone { animation:echo 2.5s ease-out infinite; }
  .crack,.sweep { animation:flash 2s ease-out infinite; }
  .vine { animation:tug .95s ease-out; }
  @keyframes echo { 0% {transform:scale(.72)} 66%,100%{transform:scale(1.14);opacity:.46} }
  @keyframes flash { 0%,100%{opacity:.55} 35%{opacity:1} }
  @keyframes tug { 0% { transform:translate(-7px,12px); opacity:.2 } 65%{transform:translate(3px,-3px)} }
}
</style>
