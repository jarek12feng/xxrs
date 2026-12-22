<script setup lang="ts">
defineProps<{missed:boolean}>();
</script>
<template>
  <svg class="reverse-chart" :class="{ missed }" viewBox="-120 -120 240 240" role="img"
    aria-label="门背星盘，左沿有一道错刻。主星隐去，针尖右边的暗星上沾着炉灰">
    <defs>
      <radialGradient id="gate-jade">
        <stop stop-color="#23515a"/><stop offset=".8" stop-color="#102831"/><stop offset="1" stop-color="#07161a"/>
      </radialGradient>
      <linearGradient id="gate-bronze" x2=".35" y2="1">
        <stop stop-color="#ffe2a3"/><stop offset=".5" stop-color="#a07942"/><stop offset="1" stop-color="#e5bf88"/>
      </linearGradient>
    </defs>
    <g stroke="url(#gate-bronze)" fill="none">
      <circle r="112" fill="url(#gate-jade)" stroke-width="5"/>
      <circle r="106"/><circle r="98" stroke-dasharray="1 4.13" stroke-width="9"/>
      <circle r="90"/><circle r="86"/>
      <g class="dial">
        <path v-for="n in 12" :key="n" :transform="'rotate('+n*30+')'" d="M-5 -82L0 -75 5 -82 M0 -88V-72"/>
        <circle r="62" stroke-dasharray="17 3 2 3"/>
        <ellipse rx="82" ry="47" transform="rotate(38)" opacity=".5"/>
        <ellipse rx="82" ry="47" transform="rotate(-38)" opacity=".5"/>
      </g>
      <path d="M-113 -21h24m-23 7h15" stroke="#ffe2ae" stroke-width="3"/>
      <path d="M-48 -16L0 -16 48 -16" stroke-dasharray="2 4"/>
      <circle cx="-48" cy="-16" r="9"/><circle cx="48" cy="-16" r="9"/>
    </g>
    <g class="stars" fill="#9bd6e8"><circle cx="-48" cy="-16" r="4"/><circle cx="48" cy="-16" r="4"/></g>
    <path d="M34 -23l7 -5 9 5 11 -1 -5 7 -6 -3 -6 4 -8 -2zM51 -8l10 -4 -2 6 -6 2z" fill="#ada79a"/>
    <g fill="#f1ad60"><circle cx="41" cy="-23" r="2"/><circle cx="55" cy="-28" r="1.6"/><circle cx="61" cy="-18" r="1"/></g>
    <path class="needle" d="M0 -18L5 27 0 53 -5 27Z" fill="url(#gate-bronze)"/>
    <circle cy="27" r="6" fill="#763b28" stroke="#ffd69a" stroke-width="2"/>
    <circle class="glare" cy="-16" r="6" fill="#ffedb8"/>
  </svg>
</template>
<style scoped>
.reverse-chart {position:absolute;left:50%;top:42%;width:min(33%,35vh);transform:translate(-50%,-50%);filter:drop-shadow(0 8px 14px #090f14a8)}
.missed .stars,.missed .glare {opacity:0;animation:none}
.missed .needle {transform-origin:0 27px;transform:rotate(-46deg)}
@media(prefers-reduced-motion:no-preference) {
  .needle {transition:transform .32s ease-out}
  .stars {transition:opacity .4s .2s}
  .dial {animation:align .85s ease-out both}
  .glare {animation:shade 1.3s ease-out both}
  @keyframes align {from {transform:rotate(-34deg)}}
  @keyframes shade {from {filter:drop-shadow(0 0 9px #ffe895)} to {opacity:.08}}
}
@media(prefers-reduced-motion:reduce){.glare{opacity:.08}}
</style>
