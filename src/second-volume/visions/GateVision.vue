<script setup lang="ts">
import { computed } from "vue";
const props = defineProps<{ name:string; phase:string; remaining:number; turn:number }>();
const impact = computed(() => props.phase === "impact");
const wave = computed(() => props.phase === "wave");
const gap = computed(() => (impact.value ? .48 : wave.value ? 1.16 : .87) + .18*(1-props.remaining));
const rift = "M287 8 267 74 307 55 296 102 367 77 321 161 339 155 326 199 373 176 338 245 366 232 315 318 326 313 284 373 300 361 233 468 247 397 208 429 215 389 154 425 194 328 163 350 180 301 133 317 182 222 156 226 203 159 189 156 244 97 229 103Z";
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
    <clipPath id="sky-cut"><path :d="rift"/></clipPath>
    <path id="sky-petal" d="M0 0Q-61-40 0-100Q61-40 0 0Q-15-34 0-100Q-6-34 0 0" fill="url(#sky-lotus)" stroke="#ffedba" stroke-width="1.5"/>
    <path id="sky-ray" d="M0-87 5-8 25-25 9-4 77 0 8 4 23 23 4 9 0 87-4 9-23 23-8 4-77 0-9-4-25-25-5-8Z" fill="currentColor"/>
  </defs>
  <ellipse cx="260" cy="241" rx="247" ry="222" fill="url(#sky-shadow)" :opacity="name==='定标关'?.89:.68"/>
  <g v-if="name==='裂界关'">
    <g :transform="'translate(260 0) scale('+gap+' 1) translate(-260 0)'">
      <path :d="rift" stroke="#5cfbff" stroke-width="13" opacity=".75" style="filter:blur(7px)"/>
      <g clip-path="url(#sky-cut)">
        <rect width="520" height="480" fill="#07142f"/>
        <image href="/art/realm-cinema/wall.webp" x="64" y="13" width="408" height="414" preserveAspectRatio="xMidYMid slice" opacity=".66"/>
        <path d="M80 480 260 215 400 480" fill="#0a1a32"/>
        <g v-for="i in 19" :key="i" :transform="'translate(260 '+(211+i*i*.62)+') scale('+(i*i*.0038+.043)+')'">
          <path d="M-83 0H83L90 10H-90Z" fill="url(#sky-jade)" stroke="#c3ffff" stroke-width="2"/>
          <path d="M-67 11H67M-42 16H42" stroke="#ffe3a5" opacity=".72"/>
        </g>
        <path d="M228 213V118H234V210M292 213V118H286V210M215 138H305M226 154H294" stroke="#051830" stroke-width="6"/>
        <path d="M204 112Q239 134 260 98Q281 134 316 112L299 132H221Z" fill="url(#sky-bronze)" stroke="#ffe8a3"/>
        <path d="M232 197H288V214H232Z" fill="url(#sky-fire)"/>
        <circle cx="260" cy="201" r="72" fill="url(#sky-fire)" class="pulse"/>
        <use href="#sky-ray" transform="translate(260 201)" color="ivory"/>
      </g>
      <path :d="rift" stroke="#eeffff" stroke-width="2.5"/>
      <path :d="rift" stroke="#ffc682" stroke-width="4" stroke-dasharray="47 105 18 54" class="run"/>
    </g>
    <g v-for="side in [-1,1]" :key="side" :transform="'translate(260 240) scale('+side+') translate('+(gap*72)+' 0)'">
      <path d="M0-82 67-148 52-112 124-162M-26 94 62 24 53 46 114 1 109 24 190-21M73 33 84 61 159 74" stroke="#c7ffff" opacity=".8"/>
      <g class="drift">
        <g v-for="i in 12" :key="i" :transform="'translate('+(i*37%113)+' '+(i*93%363-181)+') rotate('+(i*43)+') scale('+(.21+i%4*.21)+')'">
          <path d="M0-43 15 4 0 26-10 8Z" fill="url(#sky-jade)" stroke="#ccffff"/>
          <path d="M0-43V26L15 4Z" fill="#08112e" opacity=".78"/>
        </g>
      </g>
    </g>
  </g>
  <g v-else-if="name==='护婴关'">
    <g v-for="side in [-1,1]" :key="side" :transform="'translate(260 238) scale('+side+' .88)'">
      <g v-for="i in 6" :key="i" :transform="'rotate('+(i*31-112)+')'">
        <path :d="'M256 -45Q164 75 112 14T'+(impact?38:wave?73:109)+' 26Q119 -25 147 -5T256 -45'" fill="#3b1c4a" opacity=".66"/>
        <path :d="'M256 -45Q164 75 112 14T'+(impact?38:wave?73:109)+' 26'" stroke="#fc8cbd" stroke-width="2"/>
        <path d="M256 -45Q164 75 112 14T62 28" stroke="#fff1ac" stroke-width="2.4" stroke-dasharray="2 11 15 70" class="run"/>
      </g>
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
      <g v-if="impact || wave" v-for="side in [-1,1]" :key="side" :transform="'translate(260 238) scale('+side+' 1)'">
        <g v-for="i in (impact?5:2)" :key="i" :transform="'rotate('+(i*31-88)+')'">
          <path d="M251-42Q150 46 117 22T29 0Q69-7 117 14T251-42" fill="#731b4e" opacity=".79"/>
          <path d="M251-42Q150 46 117 22T29 0" stroke="#ff92a1" stroke-width="2"/>
          <circle cx="29" r="4" fill="#fff4ae"/>
        </g>
      </g>
      <g transform="translate(260 365) scale(1 .74)">
        <use v-for="i in 7" :key="i" href="#sky-petal" :transform="'rotate('+(i-4)*25+') scale(.82 '+(.77+Math.abs(i-4)*.24)+')'"/>
      </g>
      <g v-for="i in 4" :key="i" :transform="'rotate('+(i*8-24)+' 260 278)'">
        <path d="M15 315C206 486 577 193 422 192" stroke="#ffe593" opacity=".65" :stroke-width="i===3?3:1"/>
        <path d="M15 315C206 486 577 193 422 192" stroke="ivory" stroke-width="3" stroke-dasharray="8 95" class="run"/>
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
