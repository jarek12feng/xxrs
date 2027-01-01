<script setup lang="ts">
import { computed } from "vue";
const props = defineProps<{ name:string; phase:string; remaining:number; turn:number }>();
const impact = computed(() => props.phase === "impact");
const wave = computed(() => props.phase === "wave");
const gap = computed(() => (impact.value ? .48 : wave.value ? 1.16 : .87) + .18*(1-props.remaining));
const starY = computed(() => wave.value ? 196 : impact.value ? 312 : 106);
const reflectionY = computed(() => impact.value ? 104 : wave.value ? 371 : 340);
</script>
<template>
<svg viewBox="0 0 520 480" width="100%" height="100%" fill="none">
  <defs>
    <radialGradient id="sky-shadow"><stop stop-color="#06081c"/><stop offset=".63" stop-color="#11112f" stop-opacity=".72"/><stop offset="1" stop-color="#081527" stop-opacity="0"/></radialGradient>
    <radialGradient id="sky-fire"><stop stop-color="#fff"/><stop offset=".16" stop-color="#fff4ac"/><stop offset=".43" stop-color="#ffae4d" stop-opacity=".75"/><stop offset="1" stop-color="#ff7d39" stop-opacity="0"/></radialGradient>
    <linearGradient id="sky-jade" x2=".6" y2="1"><stop stop-color="#eeffff"/><stop offset=".32" stop-color="#90d2d3"/><stop offset=".36" stop-color="#245b7a"/><stop offset="1" stop-color="#0c1834"/></linearGradient>
    <linearGradient id="sky-bronze" x2="0" y2="1"><stop stop-color="#fff5b6"/><stop offset=".12" stop-color="#bf8039"/><stop offset=".32" stop-color="#453023"/><stop offset=".52" stop-color="#c58b43"/><stop offset=".7" stop-color="#ffe7a4"/><stop offset="1" stop-color="#694122"/></linearGradient>
    <linearGradient id="sky-lotus" x2=".3" y2="1"><stop stop-color="#fff9c0"/><stop offset=".37" stop-color="#ffb977" stop-opacity=".83"/><stop offset="1" stop-color="#ad365c" stop-opacity=".5"/></linearGradient>
    <clipPath id="sky-cut">
      <rect :x="260 - gap*58" y="197" :width="gap*116" height="178" rx="5"/>
    </clipPath>
    <path id="sky-petal" d="M0 0Q-61-40 0-100Q61-40 0 0Q-15-34 0-100Q-6-34 0 0" fill="url(#sky-lotus)" stroke="#ffedba" stroke-width="1.5"/>
    <path id="sky-ray" d="M0-87 5-8 25-25 9-4 77 0 8 4 23 23 4 9 0 87-4 9-23 23-8 4-77 0-9-4-25-25-5-8Z" fill="currentColor"/>
  </defs>
  <ellipse cx="260" cy="241" rx="247" ry="222" fill="url(#sky-shadow)" :opacity="name==='定标关'?.89:.68"/>
  <g v-if="name==='裂界关'">
    <rect x="185" y="200" width="150" height="175" fill="#15232f"/>
    <g clip-path="url(#sky-cut)">
      <image href="/art/realm-cinema/wall.webp" x="177" y="189" width="166" height="199" preserveAspectRatio="xMidYMid slice"/>
      <ellipse cx="260" cy="291" rx="44" ry="179" fill="url(#sky-fire)" class="pulse"/>
    </g>
    <image href="/art/horizon-cinema/steps.webp" x="153" y="259" width="214" height="155"/>
    <image v-for="side in [1,-1]" :key="side" href="/art/scene-signs/door.webp" preserveAspectRatio="none"
           :transform="'translate(260 0) scale('+side+' 1)'" x="-80" y="178" :width="80-gap*52" height="195"/>
    <image href="/art/scene-signs/gate.webp" x="12" y="13" width="496" height="381"/>
    <image href="/art/horizon-cinema/cloud.webp" x="-25" y="304" width="570" height="180" preserveAspectRatio="none" opacity=".84"/>
    <use href="#sky-ray" transform="translate(260 308)" color="ivory"/>
  </g>
  <g v-else-if="name==='护婴关'">
    <g v-if="impact || wave" v-for="side in [-1,1]" :key="side" :transform="'translate(260 238) scale('+side+' 1)'">
      <image href="/art/scene-signs/guard.webp" :x="impact?-62:-19" y="-169" width="293" height="338"/>
    </g>
    <ellipse cx="260" cy="372" rx="174" ry="31" fill="url(#sky-fire)"/>
    <g class="drift">
      <ellipse cx="260" cy="219" rx="154" ry="176" fill="url(#sky-fire)" opacity=".78"/>
      <g transform="translate(260 355)">
        <use v-for="i in 11" :key="i" href="#sky-petal" :transform="'rotate('+(i-6)*17+') scale(.84 '+(1.7-Math.abs(i-6)*.055)+')'"/>
      </g>
      <svg x="59" y="67" width="402" height="268" viewBox="0 0 3 2" overflow="hidden">
        <image href="/art/horizon-cinema/soul.webp" :x="impact?-3:0" width="6" height="2"/>
      </svg>
      <g transform="translate(260 365) scale(1 .74)">
        <use v-for="i in 7" :key="i" href="#sky-petal" :transform="'rotate('+(i-4)*25+') scale(.82 '+(.77+Math.abs(i-4)*.24)+')'"/>
      </g>
    </g>
  </g>
  <g v-else>
    <path d="M51 212 125 117 193 144 260 72 343 149 396 86 475 171" stroke="#ebeddc" opacity=".67"/>
    <g v-for="[x,y] in [[51,212],[125,117],[193,144],[260,72],[343,149],[396,86],[475,171]]" :key="x" :transform="'translate('+x+' '+y+')'">
      <circle r="14" fill="url(#sky-fire)"/><use href="#sky-ray" color="white" transform="scale(.13)"/>
    </g>
    <ellipse cx="260" cy="306" rx="247" ry="143" fill="url(#sky-shadow)"/>
    <g v-for="i in 10" :key="i">
      <ellipse cx="260" :cy="259+i*10" :rx="104+i*13" :ry="14+i*5" stroke="#95f5ff" :opacity="wave?.75:.42" stroke-dasharray="53 29 189 132" class="run"/>
    </g>
    <g transform="translate(260 249) scale(1 .36)">
      <circle r="180" stroke="#35201c" stroke-width="53"/>
      <circle v-for="r in [150,158,198,205]" :key="r" :r="r" stroke="url(#sky-bronze)" stroke-width="6"/>
      <circle r="179" stroke="#f9ce79" stroke-dasharray="2 7.37" stroke-width="23"/>
      <g v-for="i in 8" :key="i" :transform="'rotate('+i*45+')'">
        <path d="M-21-205H21V-150H-21Z" fill="#173639" stroke="#ca9d5e" stroke-width="3"/>
        <path v-for="j in 3" :key="j" :d="'M-14 '+(-202+j*12)+'h28'" :stroke-dasharray="(i>>(j-1))%2?'28':'11 6'" stroke="#ffedaa" stroke-width="7"/>
        <path d="M-14-149 0-110 14-149" fill="url(#sky-bronze)"/>
      </g>
    </g>
    <path d="M260 115V385" stroke="#ffda8f" stroke-dasharray="2 4"/>
    <g :transform="'rotate('+(impact?-43:wave?0:32)+' 260 249)'">
      <path d="M260 96 278 249 260 301 242 249Z" fill="url(#sky-bronze)" stroke="#ffdf93"/>
      <path d="M260 96V301L278 249Z" fill="#431c1a" opacity=".72"/>
      <circle cx="260" cy="249" r="14" fill="url(#sky-jade)" stroke="#edc683" stroke-width="5"/>
    </g>
    <g :transform="'translate(260 '+reflectionY+') scale(1 .64)'" opacity=".88">
      <circle r="68" fill="url(#sky-jade)" style="filter:blur(18px)"/>
      <use href="#sky-ray" color="#caffff"/>
      <path d="M-82 7H31M-33-8H84M-14 21H58M-58 35H6" stroke="#317da4" stroke-width="4"/>
    </g>
    <g :transform="'translate(260 '+starY+')'">
      <circle r="89" fill="url(#sky-fire)" class="pulse"/>
      <use href="#sky-ray" color="#ffffe6"/>
    </g>
  </g>
  <g class="pulse" fill="#fff6ae">
    <circle v-for="i in 43" :key="i" :cx="63+i*137%401" :cy="50+i*59%369" :r="i%4*.58+.4"/>
  </g>
</svg>
</template>
<style scoped>
@media(prefers-reduced-motion:no-preference) {
  .drift {animation:lift 3.8s ease-in-out infinite alternate}
  .pulse {animation:light 2.4s ease-in-out infinite alternate}
  .run {animation:draw 6s linear infinite}
}
@keyframes lift {to{transform:translateY(-10px)}}
@keyframes light {to{opacity:.54}}
@keyframes draw {to{stroke-dashoffset:432}}
</style>
