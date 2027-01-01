<script setup lang="ts">
defineProps<{stage:string; action:string}>();
</script>
<template>
  <svg :class="[stage,action]" aria-hidden="true" viewBox="0 0 120 120"
    stroke="currentColor" fill="none" stroke-linecap="round" stroke-linejoin="round">
    <g v-if="stage==='question'">
      <image v-if="action==='proof'" href="/art/scene-signs/ledger.webp" x="15" width="90" height="110" transform="rotate(-12 60 60)"/>
      <image v-else href="/art/golden-artifact/tide-blade.webp" width="120" height="120"/>
      <image class="fire" href="/art/scene-signs/fire.webp" x="13" y="53" width="91" height="65" preserveAspectRatio="none"/>
    </g>
    <g v-else-if="stage==='beyond'">
      <ellipse cx="60" cy="70" rx="56" ry="10" fill="#ffe49755" stroke="#fff8c2"/>
      <path fill="#fffadb" d="M60 12L64 55L96 58L64 61L60 82L56 61L24 58L56 55Z"/>
    </g>
    <image v-else-if="action==='blade'" href="/art/scene-signs/jian.webp" transform="rotate(29 60 60)" width="120" height="120"/>
    <image v-else-if="action==='spring'" href="/art/scene-signs/vine.webp" width="120" height="120"/>
    <image v-else-if="action==='breath'" href="/art/scene-signs/water.webp" width="120" height="120"/>
    <image v-else href="/art/golden-artifact/dew-lotus.webp" width="120" height="120"/>
  </svg>
</template>
<style scoped>
svg {
  width:min(11vw,16vh); color:#ffefb6;
  filter:drop-shadow(0 0 2px #29180e) drop-shadow(0 0 6px #ffa944);
}
.spring,.grow {color:#d4ffe4;filter:drop-shadow(0 0 2px #0c2728) drop-shadow(0 0 6px #50edb3)}
.breath {color:#d1f7ff;filter:drop-shadow(0 0 2px #0c2728) drop-shadow(0 0 6px #70c9ff)}
.beyond {width:min(12vw,16vh);filter:drop-shadow(0 0 6px #ffb239) drop-shadow(0 0 14px #ffe79e)}
@media(prefers-reduced-motion:no-preference) {
  .fire {transform-origin:50% 90%;animation:flame .67s ease-in-out infinite alternate}
  svg:not(.question) {animation:shine 2.4s ease-in-out alternate infinite}
  @keyframes flame {to {scale:1 .74; opacity:.75}}
  @keyframes shine {from {opacity:.84} to {translate:0 -4px}}
}
</style>
