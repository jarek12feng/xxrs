<script setup lang="ts">
import type { Surge } from "./frontier-current";
defineProps<{ current: Surge }>();
</script>

<template>
  <svg aria-hidden="true" class="foot-current" :data-current="current" viewBox="0 0 640 170" preserveAspectRatio="none">
    <g class="seam">
      <path d="M15 142l69 -9 43 5 36 -5 30 6 60 -11 25 5 56 -6 88 6 37 -10 33 4 28 -11 84 1"/>
      <path d="M112 118l58 1 41 -11 56 10 32 8 25 12 64 2 62 14 70 -12 47 2 59 -15"/>
    </g>
    <g v-if="current === 'fork' || current === 'press'" class="threads">
      <path class="jade" d="M577 125Q566 108 499 119T391 129T273 123Q211 117 163 130T35 139"/>
      <path class="gold" d="M538 133Q505 152 444 139T317 141Q271 124 221 118T93 124"/>
      <ellipse class="jade" cx="156" cy="130" rx="29" ry="6"/>
      <path v-if="current === 'press'" class="rush jade" d="M536 112C405 95 367 126 233 78Q181 56 115 84M559 110C369 83 263 130 131 103"/>
    </g>
    <g v-else-if="current === 'lift'" class="surging">
      <path class="jade" d="M70 131Q124 148 256 130C374 114 460 157 480 74Q482 53 456 56"/>
      <path class="gold" d="M168 131C358 132 385 168 458 111Q502 66 424 69"/>
      <ellipse class="jade" cx="446" cy="121" rx="76" ry="12"/>
      <ellipse class="gold" cx="454" cy="97" rx="40" ry="7" transform="rotate(-14 454 97)"/>
    </g>
    <g v-else class="echo">
      <path class="gold" d="M486 124Q419 155 335 146T128 165"/>
      <path class="jade" d="M163 113Q223 103 315 117T458 121"/>
      <ellipse class="gold" cx="503" cy="122" rx="82" ry="16"/>
    </g>
  </svg>
</template>

<style scoped>
.foot-current{position:absolute;z-index:-1;pointer-events:none;left:28%;width:64%;height:25%;bottom:7%;fill:none;stroke-linecap:round;stroke-linejoin:round}
.seam{stroke:#221910b3;stroke-width:4}
.jade,.gold{stroke-width:2;stroke:currentColor;filter:drop-shadow(0 1px 3px currentColor)}
.jade{color:#87fff2}
.gold{color:#ffda7a}
[data-current="press"] .gold{opacity:.4}
[data-current="press"] .rush{stroke-width:4;opacity:.8}
@media(min-width:901px) and (max-width:1099px){.foot-current{left:23%;width:57%;bottom:21%}}
@media(max-width:900px){.foot-current{left:16%;width:72%;bottom:32%}}
@media(prefers-reduced-motion:no-preference){
  .foot-current path:not(.seam path){stroke-dasharray:46 8 12 6 2 8;animation:current 1.4s linear infinite}
  .foot-current .threads .gold,.foot-current .echo .gold{animation-direction:reverse}
  .foot-current .surging{animation:lift .55s ease-out}
  @keyframes current{to{stroke-dashoffset:-82}}
  @keyframes lift{from{opacity:.3;translate:0 6%}}
}
</style>
