<script setup lang="ts">
import type { TidePress } from "./fleet";
defineProps<{ sounding: boolean; passage: TidePress | null }>();
</script>
<template>
  <div class="fleet" :class="{ sounding, departing: passage, split: passage && passage !== 'span' }" aria-hidden="true">
    <svg v-if="sounding || passage" viewBox="0 0 1000 300" preserveAspectRatio="none">
      <path class="swell" d="M20 234 Q96 153 379 149 T997 91 L1000 200 Q750 150 420 209 Q320 230 20 234Z"/>
      <g class="crest">
        <path d="M15 247 Q111 156 381 144 T996 78 M26 253 Q135 157 392 151 T996 91"/>
        <path d="M22 223 Q95 142 383 135 T989 65" stroke-dasharray="19 11 1 6 1 4"/>
      </g>
      <g class="crest near">
        <path d="M32 256 Q160 203 512 210 T988 202 M74 255 Q160 211 512 218 T996 213"/>
        <path d="M99 247 Q200 212 533 227 T996 229" stroke-dasharray="32 19 1 8 4 12"/>
      </g>
    </svg>
    <img class="near-boat" src="/art/cloud-prologue/boat.webp" alt=""/>
    <img class="mid-boat" src="/art/wayfaring/travel-boat.webp" alt=""/>
    <img class="far-boat" src="/art/cloud-prologue/boat.webp" alt=""/>
  </div>
</template>
<style scoped>
.fleet { position:absolute; inset:0; pointer-events:none; }
.fleet img { position:absolute; transform-origin:50% 95%; filter:drop-shadow(0 3px 1px #213c45bd); }
.far-boat { left:46%; bottom:63%; width:6.3%; opacity:.82; --distance:285%; --drift:10%; }
.mid-boat { left:52%; bottom:59%; width:8.6%; --distance:298%; --drift:14%; }
.near-boat { left:59.6%; bottom:54%; width:10.4%; --distance:292%; --drift:-15%; }
svg { position:absolute; left:31%; width:69%; top:22%; height:32%; overflow:visible; }
.swell { fill:#77efe05e; }
.crest { fill:none; stroke:#feecad; stroke-linecap:round; stroke-width:3; filter:drop-shadow(0 0 4px #fff494); }
.near { stroke:#d7fff8; }
.sounding svg { transform:scaleX(.56); transform-origin:left; opacity:.72; }
.split .crest:not(.near) { transform:translateY(-17%); }
.split .near { transform:translateY(7%); }
@media (prefers-reduced-motion:no-preference) {
  .fleet:not(.departing) img { animation: heave 2s ease-in-out infinite alternate; }
  .fleet:not(.departing) .mid-boat { animation-delay:-1s; }
  .departing img { animation: sail 4.5s cubic-bezier(.45,.05,.74,.94) both; }
  .sounding svg { animation: feel 1.7s ease-in-out infinite alternate; }
  .departing svg { animation: wash 4.4s ease-out both; transform-origin:left; }
  .crest { animation: foam 3.6s linear infinite; }
}
@keyframes heave { from { transform:rotate(-4deg) translateY(-4%); } to { transform:rotate(3deg) translateY(4%); } }
@keyframes feel { from { transform:scaleX(.34); opacity:.52; } }
@keyframes foam { to { stroke-dashoffset:-200; } }
@keyframes wash {
  0% { transform:scaleX(.5) scaleY(.68); opacity:.6; }
  26% { transform:scaleX(1) scaleY(1.14); opacity:1; }
  84% { opacity:.91; }
  100% { transform:scaleX(1.07); opacity:0; }
}
@keyframes sail {
  0% { transform:rotate(3deg); }
  23% { transform:translate(2%,-14%); }
  83% { opacity:1; }
  100% { transform:translate(var(--distance),var(--drift)) scale(.83); opacity:0; }
}
</style>
