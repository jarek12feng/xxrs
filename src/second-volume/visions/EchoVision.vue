<script setup lang="ts">
import { computed } from "vue";
import type { State } from "../../world";
import { heroPoseArt } from "../../presentation/art";

const props = defineProps<{ name:string; game:State; companion:boolean; turn:number; phase:string }>();
const water = computed(() => props.name === "照神阵");
const demon = computed(() => props.name === "小界心魔");
const stele = computed(() => props.name === "碑中身" || props.name === "碑中真影");
const shadow = computed(() => {
  if (water.value && props.companion) return "/art/peer-realms/su-golden-ready.webp";
  if (demon.value) return heroPoseArt(props.game, props.phase === "impact" ? "hurt" : "awaken");
  if (stele.value) return heroPoseArt(props.game, props.name === "碑中真影" ? "guard" : "idle");
  if (water.value) return heroPoseArt(props.game, "idle");
  return heroPoseArt(props.game, props.game.high?.duel?.effect === "guard" ? "guard" : "attack");
});
</script>
<template>
<svg viewBox="0 0 520 480" width="100%" height="100%" fill="none">
  <defs>
    <radialGradient id="echo-shade"><stop :stop-color="demon?'#330728':'#021935'"/><stop offset="1" :stop-color="demon?'#421034':'#031827'" stop-opacity="0"/></radialGradient>
    <linearGradient id="echo-silver" x2=".3" y2="1"><stop stop-color="#ecffff"/><stop offset=".29" stop-color="#497785"/><stop offset=".41" stop-color="#e4d6ad"/><stop offset=".65" stop-color="#455e66"/><stop offset="1" stop-color="#021c2f"/></linearGradient>
    <linearGradient id="echo-water" x2=".1" y2="1"><stop stop-color="#030f1c"/><stop offset=".55" stop-color="#165578"/><stop offset="1" stop-color="#1c8194" stop-opacity="0"/></linearGradient>
    <clipPath id="echo-mirror"><ellipse cx="260" cy="221" rx="148" ry="168"/></clipPath>
    <clipPath id="echo-ripple">
      <rect v-for="i in 13" :key="i" :x="112+(i%3)*11" :y="359+i*7" :width="300-i*7" :height="7-i*.36"/>
    </clipPath>
    <image id="echo-self" :href="shadow" x="68" y="22" width="384" height="366" preserveAspectRatio="xMidYMax meet"
      :transform="water && companion?'':'translate(520) scale(-1 1)'"/>
    <path id="echo-thread" :d="companion ? 'M258 376C-30 267 242 179 263 224S454 223 366 194Q178 176 180 144T205 150Q174 160 167 142' : 'M258 376C-30 267 205 116 261 211S476 249 437 112'"/>
    <path id="echo-petal" d="M0 0Q-14-13-6-22L0-20 4-24Q13-15 0 0" fill="#ffeadd" stroke="#ffb298"/>
  </defs>
  <ellipse cx="260" cy="248" rx="245" ry="222" fill="url(#echo-shade)"/>
  <g v-if="water">
    <ellipse cx="260" cy="221" rx="148" ry="168" fill="url(#echo-water)" stroke="url(#echo-silver)" stroke-width="14"/>
    <ellipse cx="260" cy="221" rx="148" ry="168" stroke="#d9fff6" stroke-dasharray="2 4 13 4" stroke-width="4"/>
    <g clip-path="url(#echo-mirror)">
      <image href="/art/secret-realms/infant-mirror.webp" width="520" height="410" preserveAspectRatio="xMidYMid slice" opacity=".43"/>
      <use href="#echo-self" transform="translate(-15 51)" opacity=".94"/>
      <path d="M100 262 343 18M100 307 382 25" stroke="#d5ffff" opacity=".19" stroke-width="13"/>
      <path d="M324 388 290 312 311 286 247 236 250 209 175 167 152 92M249 210 315 183 338 120 406 90M174 167 74 214M312 284 369 273 441 317" stroke="#bffaff" :stroke-width="1+turn*.28"/>
    </g>
    <g v-for="i in companion ? 1 : 7" :key="i" :transform="'rotate('+(companion?0:(i-4)*49)+' 260 226)'">
      <use href="#echo-thread" stroke="#3af7ff" stroke-width="6" opacity=".3"/>
      <use href="#echo-thread" stroke="#caffff" stroke-width="1.6"/>
      <use href="#echo-thread" stroke="#fff9ad" stroke-dasharray="9 71" stroke-width="3" class="flow"/>
    </g>
    <g transform="translate(260 371)">
      <ellipse rx="167" ry="49" cy="52" fill="url(#echo-shade)"/>
      <path d="M-53 50Q0 27-87 0Q0 27 87 0Q0 27 53 50Q0 63-53 50Z" fill="url(#echo-silver)" stroke="#aec9c6" stroke-width="3"/>
      <ellipse rx="89" ry="18" fill="#a3f9ff" stroke="url(#echo-silver)" stroke-width="9"/>
      <ellipse rx="62" ry="11" fill="#ebffff" style="filter:drop-shadow(0 -7px 12px #8ffcff)"/>
      <path d="M-17 1Q23-13 1-67Q36-27 19 0M-49 2Q-62-22-21-44Q-44-16-17-3" fill="#ceffff" opacity=".7"/>
    </g>
  </g>
  <g v-else-if="stele">
    <path d="M134 404 142 103 187 72 206 36 315 39 374 87 397 402 266 430Z" fill="#102434" stroke="#c6aa75" stroke-width="5"/>
    <path d="M150 397 155 114 224 52H306L361 94 381 392 266 414Z" stroke="#63989f" stroke-width="2"/>
    <path d="M172 365 211 272 244 282 302 198 299 129 352 105" stroke="#edd099" stroke-width="2"/>
    <use href="#echo-self" transform="translate(25 47) scale(.86)" opacity=".78" style="filter:grayscale(1) brightness(.72) drop-shadow(0 0 10px #c6efff)"/>
    <g v-if="name==='碑中真影'" transform="translate(253 305)">
      <path v-for="i in 3" :key="i" :transform="'rotate('+(i-2)*19+')'" d="M-188 32Q0 90 186-112Q49 64-188 32" fill="#afffff" stroke="#e9fff8"/>
    </g>
    <path d="M140 158 197 187 206 169 252 225 216 237 313 311 323 359 373 404M219 238 161 283 160 312 137 326" stroke="#b1f0ff" :stroke-width="1+turn*.27"/>
    <g class="drift">
      <circle v-for="i in 27" :key="i" :cx="125+i*179%269" :cy="78+i*89%300" :r="i%3+1" fill="#ffedab"/>
    </g>
  </g>
  <g v-else-if="demon">
    <g v-for="s in [-1,1]" :key="s" :transform="'translate('+(s*(phase==='impact'?16:54))+' -14)'">
      <use href="#echo-self" opacity=".54" style="filter:brightness(.14) drop-shadow(0 0 8px #ff3f59)"/>
      <path d="M237 475 270 382 219 347 267 288 242 239 271 195 229 139 276 90 258 26" stroke="#ffa195" stroke-width="2" :transform="'translate('+(s*72)+' 0)'"/>
    </g>
    <use href="#echo-self" style="filter:sepia(.8) hue-rotate(299deg) brightness(.8) drop-shadow(0 0 6px #ff9497)"/>
    <g class="drift">
      <g v-for="i in 28" :key="i" :transform="'translate('+(70+i*173%389)+' '+(53+i*71%376)+') rotate('+i*67+') scale('+(.35+i%5*.15)+')'">
        <use href="#echo-petal"/>
      </g>
    </g>
    <path d="M32 278C190 485 474 357 470 139Q434 398 63 335" stroke="#ff998a" opacity=".8" fill="#81102f" fill-opacity=".4"/>
  </g>
  <g v-else>
    <ellipse cx="260" cy="376" rx="221" ry="66" fill="url(#echo-water)"/>
    <use href="#echo-self" style="filter:drop-shadow(0 0 8px #8defff) hue-rotate(-35deg)" opacity=".91"/>
    <g clip-path="url(#echo-ripple)">
      <use href="#echo-self" transform="translate(0 512) scale(1 -.42)" opacity=".63"/>
    </g>
    <g v-for="i in 7" :key="i" :transform="'rotate('+(i-4)*7+' 260 304)'">
      <path d="M32 290C50 440 483 349 456 185" stroke="#a2faff" :stroke-width="phase==='impact'?3:1.3"/>
      <path d="M32 290C50 440 483 349 456 185" stroke="#fff" stroke-width="4" stroke-dasharray="11 153" class="flow"/>
    </g>
  </g>
  <g v-if="!demon && !stele" stroke="#bffff8">
    <ellipse v-for="i in 6" :key="i" cx="260" :cy="water?418:378" :rx="91+i*22" :ry="i*6" stroke-dasharray="83 84 205 71" class="flow" opacity=".7"/>
  </g>
</svg>
</template>
<style scoped>
@media (prefers-reduced-motion:no-preference) {
  .flow {animation: ripple 5s linear infinite}
  .drift {animation: petals 4s ease-in-out infinite alternate}
}
@keyframes ripple {to{stroke-dashoffset:-328}}
@keyframes petals {to{transform:translate(-19px, 34px)}}
</style>
