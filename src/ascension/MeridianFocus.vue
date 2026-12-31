<script setup lang="ts">
import { computed } from "vue";
import { corePulse } from "./core-pulse";
import { heroPoseArt } from "../presentation/art";
import type { State } from "../world";

const props = defineProps<{ game: State }>();
const qi = computed(() => props.game.qiJourney.volume!);
const golden = computed(() => props.game.realm === 1);
const stage = computed(() => golden.value ? props.game.ascension!.step : qi.value.edge);
const strain = computed(() => golden.value ? props.game.ascension!.strain : qi.value.strain);
// The two pulse readings are the visible sensory cues from the command page.
const sign = computed(() => {
  if (golden.value) return corePulse(props.game)?.sign ?? (stage.value === 3 ? "poised" : "kindle");
  if (qi.value.scene === "endure") return "backwash";
  return (["warm","cold","collide","pass","backwash","still"] as const)[stage.value * 2 + qi.value.roll % 2];
});
const current = computed(() => {
  switch (sign.value) {
    case "apart": return "M0 273 C-55 226 -233 128 -265 246 S-86 335 -127 250 S-251 286 -240 324";
    case "tangled": return "M-302 186 C-261 390 120 181 37 315 S-123 218 85 247 Q53 299 0 273";
    case "collide": return "M-342 175 C-208 320 -186 212 -115 269 Q-78 299 0 273";
    case "pass": return "M-330 213 C-223 356 -146 218 -75 274 Q-4 328 129 264";
    case "leaking": return "M0 273 Q-79 232 -107 269 C-164 339 -319 314 -327 91";
    case "cracking": return "M-311 127 C-257 282 -167 336 -112 268 Q-84 227 0 273";
    case "backwash": return "M0 273 Q-79 230 -101 271 T-62 193 Q-34 165 -99 115";
    case "warm": return "M0 273 Q-31 121 -73 210 T-111 268 Q-193 244 -264 304";
    case "cold": return "M-269 299 Q-179 223 -108 271 T-69 213 Q-54 166 0 225";
    default: return "M-328 178 Q-262 358 -107 271 Q-51 222 0 273";
  }
});
const calm = computed(() => sign.value === "still" || sign.value === "poised");
const hue = computed(() => sign.value === "cold" ? "#88d7ff" :
  ["cracking","collide","backwash"].includes(sign.value!) ? "#ff8666" :
  golden.value || sign.value === "warm" ? "#ffc461" : "#7cf1eb");
</script>

<template>
  <svg class="meridian" :class="{golden}" viewBox="0 0 720 410" :data-flow="sign"
    :style="{ color: hue }" fill="none" aria-hidden="true">
    <defs>
      <radialGradient id="orbit-shadow"><stop stop-color="#071218"/><stop offset="1" stop-color="#031528" stop-opacity="0"/></radialGradient>
      <radialGradient id="orbit-flare"><stop stop-color="#fffbdd"/><stop offset=".2" stop-color="currentColor"/><stop offset="1" stop-color="currentColor" stop-opacity="0"/></radialGradient>
      <linearGradient id="orbit-thread"><stop stop-color="currentColor" stop-opacity="0"/><stop offset=".42" stop-color="currentColor"/><stop offset=".8" stop-color="#ffffed"/><stop offset="1" stop-color="currentColor"/></linearGradient>
    </defs>
    <ellipse cx="360" cy="211" rx="351" ry="197" fill="url(#orbit-shadow)" opacity=".77"/>
    <ellipse cx="360" cy="341" rx="222" ry="36" fill="url(#orbit-flare)" opacity=".56"/>
    <g :key="sign">
      <g v-for="side in [-1,1]" :key="side" :transform="'translate(360) scale('+side+' 1)'">
        <path v-for="n in 5" :key="n" :d="'M-343 '+(300-n*23)+' Q-192 '+(390+n*12)+' 0 '+(269-n*6)"
          stroke="url(#orbit-thread)" :opacity="calm?.17:.51" :stroke-width="n===3?2:1"/>
        <circle v-for="i in 32" :key="i" :cx="-16-i*43%266" :cy="92+i*101%246"
          :r=".5+i%3*.7" fill="currentColor" class="mote" :style="{animationDelay: -i*.32+'s'}"/>
      </g>
      <image :href="heroPoseArt(game,'meditate')" x="188" y="3" width="344" height="344" preserveAspectRatio="xMidYMax meet"/>
      <g v-for="side in [-1,1]" :key="'flow'+side" :transform="'translate(360) scale('+side+' 1)'"
        :color="side === 1 && (sign==='apart'||sign==='tangled'||sign==='pass') ? '#77edff' : hue">
        <circle cx="-102" cy="268" :r="calm ? 16 : 33" fill="url(#orbit-flare)" class="glint"/>
        <g :opacity="calm?.46:1">
          <path :d="current" stroke="currentColor" stroke-width="10" opacity=".47" style="filter:blur(5px)"/>
          <path :d="current" stroke="url(#orbit-thread)" stroke-width="2.5"/>
          <path :d="current" stroke="ivory" stroke-width="3" stroke-linecap="round" stroke-dasharray="2 9 1 40 16 24" class="thread"/>
        </g>
      </g>
      <g transform="translate(360 273)">
        <circle :r="golden ? 78 : 46" fill="url(#orbit-flare)" opacity=".85" class="glint"/>
        <image v-if="golden && stage>=2" href="/art/realm-cinema/sun.webp" x="-33" y="-33" width="66" height="66" :opacity="sign==='leaking'?.48:1"/>
        <path v-if="sign==='cracking'" d="M-17-26 -2-12 -11-3 6 5 3 17 19 25M-11-3 -21 5 -31 3M6 5 20-8 30-6"
          stroke="#721c0d" stroke-width="3"/>
        <path v-if="!golden" d="M0-39C-2-18-20-6-18 6A18 18 0 0 0 18 6C20-6 2-18 0-39" fill="url(#orbit-flare)" stroke="#fffde0" stroke-width="1.3"/>
        <path v-for="j in strain" :key="j" :transform="'rotate('+j*137+')'" d="M-59-31Q-47-56 18-60L0-65Q46-68 59-23"
          stroke="#ff8669" stroke-width="2"/>
      </g>
    </g>
  </svg>
</template>

<style scoped>
.meridian {position:absolute; pointer-events:none; left:50%; top:53%; transform:translate(-50%,-50%); width:min(95%,108vh); height:auto}
.meridian.golden {left:61%;width:min(74%,104vh)}
@media(prefers-reduced-motion:no-preference){
  .mote {animation:rise 3.6s ease-in infinite}
  .thread {animation:draw 1.4s linear infinite}
  .glint {animation:glint 1.5s ease-in-out infinite alternate}
}
@keyframes glint{to{opacity:.48}}
@keyframes draw{to{stroke-dashoffset:-92}}
@keyframes rise{from{transform:translateY(32px);opacity:0}40%{opacity:.94}to{transform:translateY(-62px);opacity:0}}
@media(max-width:800px){.meridian.golden{left:64%;width:76%}}
</style>
