<script setup lang="ts">
import type { State } from '../core';
import { characterArt, heroArt } from '../presentation/art';
defineProps<{game:State}>();
</script>
<template>
  <div class="cloud-crossing" :class="{crossed:game.goldenCore.farShore}" role="img"
    :aria-label="game.goldenCore.farShore ? '你收去护体灵光，立在石台上望向外海' : '石门之间云气横卷，护体丹光贴着你的衣袖'">
    <div v-if="!game.goldenCore.farShore" class="cloud-pressure" aria-hidden="true"></div>
    <div class="cloud-hero">
      <img :src="characterArt(heroArt(game.social.gender,game.realm),game.goldenCore.farShore ? 'idle' : 'guard')" alt="" />
    </div>
  </div>
</template>
<style scoped>
.cloud-crossing{position:absolute;inset:0;pointer-events:none;overflow:hidden}
.cloud-hero{position:absolute;left:33%;top:91%;width:24%;height:40%;transform:translate(-50%,-100%)}
.cloud-hero img{width:100%;height:100%;object-fit:contain;object-position:bottom;filter:drop-shadow(0 0 2px #fff0b9) drop-shadow(0 0 9px #c99e57ad)}
.cloud-pressure{position:absolute;inset:22% 13% 14%;overflow:hidden;mask-image:radial-gradient(ellipse at 50% 52%,black 24%,transparent 69%)}
.cloud-pressure::before,.cloud-pressure::after{content:"";position:absolute;inset:0 -17%;background:radial-gradient(ellipse 63% 16% at 38% 41%,#e0e7dae0,transparent 93%),radial-gradient(ellipse 56% 11% at 65% 63%,#abbfbdd9,transparent 98%);filter:blur(5px)}
.cloud-pressure::after{opacity:.68;transform:scale(-1,.85)}
.crossed .cloud-hero{left:42%;top:91%;height:39%}
.crossed .cloud-hero img{filter:drop-shadow(3px 6px 3px #413c314d)}
@media(prefers-reduced-motion:no-preference){
 .cloud-pressure::before{animation:cloud-drift 10s ease-in-out infinite alternate}
 .cloud-pressure::after{animation:cloud-backdraft 8s ease-in-out infinite alternate}
}
@keyframes cloud-drift{from{transform:translateX(-7%)}to{transform:translateX(8%)}}
@keyframes cloud-backdraft{from{transform:scale(-1,.85) translateX(-6%)}to{transform:scale(-1,.85) translateX(8%)}}
</style>
