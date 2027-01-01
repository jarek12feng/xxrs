<script setup lang="ts">
import BraidedRope from "../presentation/BraidedRope.vue";
import type { VolumePrologue } from "./volume-prologue";
defineProps<{ chapter: VolumePrologue }>();
const scenes = {
  foundation: "foundation-journey/journey-fork",
  golden: "foundation-journey/wuming-riverbank",
  emergence: "nascent-journey/spirit-landing",
  heaven: "nascent-journey/sky-breach",
};
</script>

<template>
  <div class="plate" :class="chapter" aria-hidden="true">
    <img class="land" :src="'/art/' + scenes[chapter] + '.webp'" alt="" />
    <div class="cloud" />
    <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" fill="none">
      <g v-if="chapter === 'foundation'" class="swords">
        <g v-for="(blade, i) in [[550,161,1],[408,312,.77],[665,339,.86]]" :key="i"
           :transform="'translate('+blade[0]+' '+blade[1]+') rotate(68) scale('+blade[2]+')'">
          <g class="passing" :style="{ animationDelay: (i*.52)+'s' }">
            <image href="/art/scene-signs/slash.webp" x="-65" y="-148" width="130" height="510" preserveAspectRatio="none" opacity=".74"/>
            <image href="/art/scene-signs/jian.webp" x="-42" y="-159" width="84" height="295"/>
          </g>
        </g>
      </g>
      <g v-else-if="chapter === 'golden'" class="returning">
        <g transform="translate(550 370) rotate(43)">
          <image href="/art/scene-signs/jian.webp" x="-68" y="-233" width="136" height="466"/>
          <BraidedRope d="M-8 206Q10 218 11 205Q-8 196 -8 213C-25 261 53 268 49 353" :width="12" tone="jade" fray="end"/>
        </g>
      </g>
      <g v-else-if="chapter === 'emergence'">
        <image class="echo" href="/art/scene-signs/bell.webp" x="86" y="180" width="230" height="311"/>
        <image class="thought" href="/art/hero-life/nascent-flight.webp" x="472" y="237" width="263" height="375"/>
      </g>
      <g v-else class="stars">
        <image href="/art/horizon-cinema/steps.webp" x="354" y="393" width="299" height="279"/>
        <image v-for="side in [1,-1]" :key="side" href="/art/scene-signs/door.webp" preserveAspectRatio="none"
               :transform="'translate(505 0) scale('+side+' 1)'" x="-113" y="349" width="68" height="293"/>
        <image href="/art/scene-signs/gate.webp" x="154" y="122" width="702" height="550"/>
        <image href="/art/horizon-cinema/cloud.webp" x="77" y="472" width="866" height="247" preserveAspectRatio="none"/>
      </g>
    </svg>
  </div>
</template>

<style scoped>
.plate,.plate>* , .plate::after { position:absolute; inset:0; width:100%; height:100%; }
.plate { overflow:hidden; z-index:-1; }
.land { object-fit:cover; }
.cloud { background:url("/art/ui/cloud-bank.svg") center/cover; opacity:.21; }
.plate::after {
  content:"";
  background:linear-gradient(90deg,#091b230a 20%,#0c222c36 45%,#081e28ed 79%,#071922f5),
             linear-gradient(transparent 62%,#051922b8);
}
.heaven::after { background:linear-gradient(90deg,#1d113122 28%,#181b3ceb 80%),linear-gradient(transparent 60%,#0b1326df); }
svg { filter:drop-shadow(0 0 6px #bcf6ff); }
.swords,.thought { filter:drop-shadow(0 0 13px #58eafa); }
.returning { transform-origin:550px 370px; }
.echo { opacity:.38; }
.thought { opacity:.82; transform-origin:604px 424px; }
.stars { filter:drop-shadow(0 0 18px #ffe5a4); }
@media(prefers-reduced-motion:no-preference) {
  .land { animation: push 6.6s ease-in-out both; }
  .cloud { animation: drift 6.6s linear both; }
  .passing { animation: pass 2.8s ease-out both; }
  .returning { animation: turn 2.2s ease-out both, hover 2.6s 2.2s ease-in-out infinite alternate; }
  .thought { animation: travel 5.4s ease-in-out both; }
  .echo { animation: fade 3s ease-out both; }
  .stars { animation: shine 2.5s .4s both; }
}
@keyframes push { from { transform:scale(1.07); } }
@keyframes drift { from {transform:translateX(-9%);opacity:.32} to {transform:translateX(11%);opacity:.05} }
@keyframes pass { from {translate:0 820px; opacity:0} 65% {translate:0 65px; opacity:1} }
@keyframes turn { from {transform:translate(402px,-201px) scale(.07) rotate(-40deg);opacity:0} 75% {opacity:1} }
@keyframes hover { to {translate:0 -13px} }
@keyframes travel { from {opacity:0; transform:translate(-321px,130px) scale(1.35)} 35% {opacity:.89} to {transform:translate(126px,-117px) scale(.61)} }
@keyframes fade { from {opacity:.8} to {opacity:0} }
@keyframes shine { from {opacity:0} }
</style>
