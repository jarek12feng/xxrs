<script setup lang="ts">
import { computed } from "vue";
const props = defineProps<{ name:string; phase:string; banks:boolean; reversed:boolean; turn:number }>();
const strike = computed(() => props.phase === "impact");
const well = computed(() => props.name === "双岸雷潮" && !props.banks);
</script>
<template>
<svg viewBox="0 0 520 480" width="100%" height="100%" :preserveAspectRatio="banks?'none':'xMidYMid meet'" fill="none">
  <g v-if="banks">
    <g v-for="side in [1,-1]" :key="side" :transform="'translate(278 255) scale('+side+' 1) translate(-118 0)'">
      <image href="/art/nascent-tribulation/lightning-impact-v1.webp" x="-87" y="-55" width="177" height="81"/>
      <image :href="(side===1)!==reversed ? '/art/hero-life/nascent-guard.webp' : '/art/hero-life/nascent-meditate.webp'"
             :x="(side===1)!==reversed?-98:-72" y="-172" width="169" height="172" preserveAspectRatio="xMidYMax meet"
             :style="{filter:(side===1)!==reversed?'drop-shadow(0 0 8px #6bfaff)':'drop-shadow(0 0 9px #da9aff)'}" opacity=".91"/>
      <image class="arc" href="/art/nascent-tribulation/lightning-strike-v1.webp" x="-99" y="-345" width="190" :height="(side===1)!==reversed?259:308" preserveAspectRatio="none"/>
      <image v-if="strike || phase==='wave'" href="/art/nascent-tribulation/lightning-strike-v1.webp"
             transform="translate(71 -103) rotate(-71)" x="-54" y="-101" width="108" height="177" preserveAspectRatio="none"/>
    </g>
    <image v-if="strike" href="/art/nascent-tribulation/lightning-impact-v1.webp" x="166" y="87" width="224" height="149"/>
  </g>
  <g v-else>
    <g v-if="well">
      <image href="/art/scene-signs/pillar.webp" x="172" y="62" width="176" height="367"/>
      <g v-for="i in 19" :key="i" :transform="'translate(260 '+(i*16+88)+') rotate('+(i%2 ? 22:-22)+')'">
        <image href="/art/scene-signs/chain.webp" x="-158" y="-9" width="316" height="18" preserveAspectRatio="none"
               :opacity="i===19 ? .95 : .54" style="filter:grayscale(1) drop-shadow(0 0 3px #7cc0ff)"/>
      </g>
    </g>
    <image v-else href="/art/scene-signs/pillar.webp" x="185" y="106" width="150" height="324"/>
    <image class="arc" href="/art/nascent-tribulation/lightning-strike-v1.webp"
           :transform="well?'translate(520 480) scale(-1 -1)':undefined" x="-8" :y="well?-45:-171" width="536" :height="well?600:367" preserveAspectRatio="none"/>
    <image v-if="strike" href="/art/nascent-tribulation/lightning-strike-v1.webp"
           transform="translate(520) scale(-1 1)" x="0" y="-97" width="520" height="584" preserveAspectRatio="none"/>
    <image href="/art/nascent-tribulation/lightning-impact-v1.webp" x="33" y="338" width="454" height="158" :opacity="strike?1:.66"/>
  </g>
</svg>
</template>
<style scoped>
@media(prefers-reduced-motion:no-preference) {
  .arc {animation: arc 2.2s linear infinite}
}
@keyframes arc {0%,65%,100%{opacity:.95}28%,81%{opacity:.38}}
</style>
