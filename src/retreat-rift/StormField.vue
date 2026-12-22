<script setup lang="ts">
import type { CombatPhase } from "../scene2d/combat/sequence";
defineProps<{ seal: boolean; phase?: CombatPhase; tell: string }>();
</script>
<template>
  <div class="storm" :class="{'sky-imprint':seal}" :data-phase="phase" :data-tell="tell" aria-hidden="true">
    <template v-if="seal && tell==='discern'">
      <img v-for="n in 2" :key="n" src="/art/realm-actions/seal.webp" alt="" />
    </template>
    <svg v-if="phase==='strike' || phase==='impact'" viewBox="0 0 800 340" preserveAspectRatio="none">
      <path v-for="i in 2" :key="i" :stroke-width="i===1?5:1" :stroke="i===1?'#ab86f98f':'#ffffff'"
        :d="seal ? 'M548 140L513 115 507 128 430 115 408 145 402 139 339 177 301 175 242 222 M430 115L403 101 385 112 360 110 M339 177L342 205 301 233' : 'M508 144L461 155 437 186 422 177 384 201 363 191 329 224 281 207 241 231 M384 201L367 234 351 233 311 262 M461 155L418 135 399 137 383 113'"/>
    </svg>
  </div>
</template>
<style scoped>
.storm,.storm svg {position:absolute;inset:0;width:100%;height:100%;pointer-events:none;fill:none}
.storm svg {filter:drop-shadow(0 0 9px #ace1ff)}
.storm img {position:absolute;left:49%;top:26%;height:26%;opacity:.4;filter:drop-shadow(0 0 6px #ad93ff)}
.storm img+img {left:79%;top:31%}
.storm[data-phase="impact"] {opacity:.25}
@media(prefers-reduced-motion:no-preference){
  .storm[data-phase="strike"] svg {animation:surge .15s ease-out both}
  .storm.sky-imprint[data-phase="strike"] {background:radial-gradient(ellipse at 34% 66%,#ffc74c73,transparent 24%)}
}
@keyframes surge {from{clip-path:inset(0 0 0 65%)}to{clip-path:inset(0)}}
</style>
