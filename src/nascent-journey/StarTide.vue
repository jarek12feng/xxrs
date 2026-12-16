<script setup lang="ts">
defineProps<{ tide:"near"|"far"; step:number; reversed:boolean }>();
</script>
<template>
  <svg class="star-tide" :class="{ reversed }" viewBox="0 0 1000 600" preserveAspectRatio="none" aria-hidden="true">
    <path class="line" d="M195 236Q506 285 805 192"/>
    <path v-if="reversed" class="slack" d="M195 236C350 110 666 347 805 192"/>
    <g v-for="eye in ['near','far'] as const" :key="eye"
      :transform="eye === 'near' ? 'translate(195 236)' : 'translate(805 192)'">
      <ellipse rx="55" ry="17" fill="#15363bab" stroke="#a28c62" stroke-width="3"/>
      <ellipse rx="46" ry="13" fill="none" stroke="#efdea3" stroke-dasharray="9 6 1 6"/>
      <ellipse rx="28" ry="8" fill="#0d2738" stroke="#b3d5c9"/>
      <template v-if="eye === tide">
        <ellipse rx="45" ry="13" fill="none" stroke="#9ee9ed" class="ripple"/>
        <g v-if="step === 3" fill="none" stroke-width="2">
          <path v-if="reversed" stroke="#f5d088" d="M-35 4Q-7 -42 18 -43L46 -19M-29 5Q-6 -35 18 -39"/>
          <path v-else stroke="#abfefa" d="M-21 -12Q-47 -27 -27 -46M-13 -9Q-31 -31 -8 -51"/>
        </g>
        <g v-else-if="step === 4 && reversed">
          <path d="M-36 -35L30 0M-25 -34L32 -4" stroke="#c9b978" stroke-width="2"/>
          <g fill="#cefafe"><circle cx="-24" cy="-25" r="3"/><circle cx="-13" cy="-18" r="3"/><circle cx="1" cy="-10" r="3"/></g>
        </g>
        <g v-else-if="step === 5 && !reversed" stroke="#c4fcff" stroke-width="2" fill="none">
          <path d="M-45 -13Q-16 -1 5 -24Q19 -35 42 -18M-29 -16Q-4 -17 6 -32Q16 -42 33 -35" />
        </g>
        <g v-else transform="rotate(-12)">
          <path d="M0 0V-35" stroke="#7c5431" stroke-width="12"/>
          <path d="M-2 0V-35" stroke="#efc67d" stroke-width="4"/>
          <ellipse cy="-35" rx="9" ry="4" fill="#f5da9d"/>
        </g>
      </template>
    </g>
  </svg>
</template>
<style scoped>
.star-tide { position:absolute; inset:0; width:100%; height:100%; z-index:-1; pointer-events:none; filter:drop-shadow(0 2px 3px #122323); }
.line, .slack { fill:none; stroke:#bfa16e; stroke-width:2; }
.slack { stroke:#97e2e7; stroke-dasharray:6 4; }
.reversed .line { stroke:#857665; opacity:.65; }
.ripple { stroke-width:2; transform-box:fill-box; transform-origin:center; }
@media(prefers-reduced-motion:no-preference) {
  .ripple { animation:star-ripple 1.5s ease-out infinite; }
  .slack { animation:star-line 2.4s linear infinite; }
}
@keyframes star-ripple { from {transform:scale(.4); opacity:.9} to {transform:scale(1.3); opacity:.12} }
@keyframes star-line { to { stroke-dashoffset:60; } }
</style>
