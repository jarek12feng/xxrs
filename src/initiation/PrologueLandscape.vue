<script setup lang="ts">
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
        <path d="M-140 541 Q370 213 990 136" />
        <path d="M-90 400 Q478 169 1050 164" />
        <path d="M5 597 Q578 236 1102 104" />
      </g>
      <g v-else-if="chapter === 'golden'">
        <ellipse class="wake" cx="639" cy="505" rx="200" ry="17" stroke="#e9faff" stroke-width="3"/>
        <g class="returning">
          <image href="/art/items/sword.webp" x="470" y="208" width="280" height="280"/>
          <path d="M726 244 Q785 276 830 230 T967 248" stroke="#7edac8" stroke-width="3"/>
        </g>
      </g>
      <g v-else-if="chapter === 'emergence'" class="thought">
        <path d="M-160 720 C803 517 405 364 686 366 S1041 359 1160 218" />
        <path d="M-200 780 C711 639 437 428 632 404 S981 488 1120 311" />
      </g>
      <g v-else class="stars">
        <path d="M175 474 297 337 442 376 508 231 649 265 785 156" />
        <circle cx="175" cy="474" r="6"/><circle cx="297" cy="337" r="5"/>
        <circle cx="442" cy="376" r="5"/><circle cx="508" cy="231" r="4"/>
        <circle cx="649" cy="265" r="5"/>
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
.swords,.thought { stroke:#fffcdf; stroke-width:4; stroke-linecap:round; }
.swords path { stroke-dasharray:190 1500; stroke-dashoffset:-752; }
.swords path:nth-child(2) { stroke:#abefed; stroke-width:3; stroke-dashoffset:-847; }
.swords path:last-child { stroke-width:2; stroke-dashoffset:-640; }
.thought { stroke:#fdf4ca; stroke-width:3; stroke-dasharray:9 5 110 6 55 9 5 15; }
.thought path+path { stroke:#a6efff; }
.stars { stroke:#ffe4ac; stroke-width:2; fill:#fff5ca; }
.stars path { fill:none; }
.returning { transform-origin:625px 347px; }
.wake { transform-origin:639px 505px; }
@media(prefers-reduced-motion:no-preference) {
  .land { animation: push 6.6s ease-in-out both; }
  .cloud { animation: drift 6.6s linear both; }
  .swords path { animation: pass 2.3s .32s ease-in-out both; }
  .swords path:nth-child(2) { animation-delay:.82s; }
  .swords path:last-child { animation-delay:1.42s; }
  .returning { animation: turn 2.2s ease-out both, hover 2.6s 2.2s ease-in-out infinite alternate; }
  .wake { animation: swell 3.6s 1.7s ease-out both; }
  .thought path { animation: trace 5.4s ease-in-out both; }
  .thought path+path { animation-delay:.46s; }
  .stars { animation: shine 2.5s .4s both; }
  .stars path { stroke-dasharray:1100; animation: join 2.8s .5s both; }
}
@keyframes push { from { transform:scale(1.07); } }
@keyframes drift { from {transform:translateX(-9%);opacity:.32} to {transform:translateX(11%);opacity:.05} }
@keyframes pass { from {stroke-dashoffset:210} to {stroke-dashoffset:-1370} }
@keyframes turn { from {transform:translate(402px,-201px) scale(.07) rotate(-40deg);opacity:0} 75% {opacity:1} }
@keyframes hover { to {translate:0 -13px} }
@keyframes swell { from {transform:scale(.04);opacity:0} 30% {opacity:.82} to {transform:scale(2);opacity:0} }
@keyframes trace { from {opacity:0;stroke-dashoffset:600} 30% {opacity:.93} to {opacity:0;stroke-dashoffset:-530} }
@keyframes shine { from {opacity:0} }
@keyframes join { from {stroke-dashoffset:1100} }
</style>
