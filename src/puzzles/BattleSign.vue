<script setup lang="ts">
import { computed } from "vue";
import type { State } from "../world";
import { battleSign } from "./battle-sign";

const props = defineProps<{ game: State }>();
const sign = computed(() => battleSign(props.game));
</script>

<template>
  <template v-if="sign">
    <span class="binding" :class="{ warning: sign.kind === 'backlash' }">
      {{ sign.name }}<template v-if="sign.thunder && sign.left && sign.turn < 2"> · {{ sign.turn ? "下合落雷" : "第三合落雷" }}</template>
      <template v-else-if="sign.left"> · {{ sign.left === 2 ? "两合" : "本合" }}</template>
    </span>
    <svg :key="sign.name" class="water-sign" :class="[sign.kind, { ebb: sign.turn === 1 && !sign.thunder, charged: sign.thunder && sign.left }]"
      :data-binding="sign.kind" viewBox="0 0 400 210" preserveAspectRatio="xMidYMid meet"
      aria-hidden="true">
      <image v-if="sign.kind==='backlash'" href="/art/scene-signs/slash.webp"
             x="26" width="348" height="187" preserveAspectRatio="none" style="transform:rotate(180deg); transform-origin:center; filter:hue-rotate(202deg)"/>
      <image v-else-if="sign.kind==='keeper'" href="/art/realm-actions/seal.webp" x="80" y="18" width="240" height="175"/>
      <image v-else-if="sign.kind==='split'" href="/art/scene-signs/orb.webp" x="88" y="26" width="224" height="175"/>
      <image v-else-if="sign.kind==='mark'" href="/art/scene-signs/compass.webp" x="100" y="27" width="200" height="168"/>
      <image v-else-if="sign.kind==='protect' || sign.kind==='thunder'"
             :href="sign.thunder ? '/art/scene-signs/guard.webp' : '/art/scene-signs/water.webp'"
             x="87" y="9" width="226" height="199"/>
      <g v-else>
        <image v-if="sign.kind==='well'" v-for="i in 3" :key="i" href="/art/scene-signs/mirror.webp"
               :x="31 + (i-1)*113" :y="i===2?57:17" width="110" height="110"/>
        <image v-if="sign.kind==='pool'" href="/art/scene-signs/spike.webp" x="142" y="4" width="116" height="160"/>
        <image v-if="sign.kind==='spring'" href="/art/scene-signs/water.webp" x="49" y="102" width="306" height="106" preserveAspectRatio="none"/>
        <image v-else href="/art/combat/tidal-crest.webp" class="tide" x="12" :y="sign.kind==='shell' ? -43 : 58"
               width="376" :height="sign.kind==='shell' ? 300 : 183" preserveAspectRatio="none"/>
      </g>
      <g v-if="sign.thunder && sign.left">
        <image v-if="sign.turn < 2" href="/art/nascent-tribulation/lightning-impact-v1.webp"
               x="17" y="77" width="366" height="139" :opacity="sign.turn ? 1 : .59"/>
        <image v-else class="bolt" href="/art/nascent-tribulation/lightning-strike-v1.webp"
               x="10" y="-83" width="380" height="334" preserveAspectRatio="none"/>
      </g>
    </svg>
  </template>
</template>

<style scoped>
.binding {
  color:#abffe8; border-left:1px solid #efcf868a; margin-left:.85em; padding-left:.85em;
  white-space:nowrap; display:inline-block;
}
.warning {color:#ffb88d}
.water-sign {
  position:absolute; pointer-events:none; left:57%; width:39%; height:28%; bottom:23%;
  opacity:.88; z-index:1; transform-origin:50% 75%;
  filter:drop-shadow(0 1px 2px #063538) drop-shadow(0 0 5px #1fffd481);
}
.water-sign.ebb {opacity:.72}
.water-sign.backlash {left:32%;bottom:34%;filter:drop-shadow(0 0 4px #d0370d)}
.water-sign:is(.well,.pool,.shell,.spring,.sluice) {bottom:17%;height:23%}
.water-sign.sluice {left:43%}
.water-sign.well {left:52%}
.water-sign:is(.split,.mark,.protect,.thunder,.keeper) {left:34%;bottom:28%;height:22%;width:19%}
.water-sign.split {left:42%}
.water-sign:is(.split,.mark) {filter:drop-shadow(0 0 6px #ffa632)}
.water-sign.charged {filter:drop-shadow(0 0 6px #8367fc)}
.water-sign.charged:is(.thunder,.protect) {width:34%;left:31%}
@media (prefers-reduced-motion:no-preference) {
  .bolt {animation:fall .38s ease-out}
  .binding {animation:rise .25s ease-out}
  .water-sign:not(.ebb) {animation:gather .58s ease-out}
  @keyframes fall {from {transform:translateY(-60px);opacity:0} 45% {filter:drop-shadow(0 0 12px white)}}
  @keyframes rise {from {opacity:0;translate:0 .2em}}
  @keyframes gather {from {opacity:0;transform:scale(.74)} 64% {transform:scale(1.05)}}
}
@media (max-width:850px) {
  .binding {margin-left:.35em;padding-left:.35em}
}
</style>
