<script setup lang="ts">
import type { LineageEffect } from "../../combat/technique-move";
import type { CombatPhase } from "./sequence";

defineProps<{ effect: LineageEffect; phase: CombatPhase; intact: boolean; recovery: boolean }>();
</script>

<template>
  <svg class="lineage-flight" :data-lineage-flight="effect" :data-step="phase" viewBox="0 0 320 180" preserveAspectRatio="none">
    <g v-if="effect==='unite'">
      <g v-for="d in [-1,1]" :key="d" :style="{'--offset':d*55+'px','--angle':-d*19+'deg'}" class="merge">
        <path class="steel" d="M36 84L64 80 245 82 291 85 245 88 64 90Z"/>
        <path d="M45 74L65 85 45 96 51 85 M22 85H58"/>
      </g>
      <path v-if="phase==='impact'&&intact" d="M271 85L307 83 M283 46L275 84 253 119 M249 67L301 103"/>
    </g>
    <g v-else-if="effect==='twins'">
      <path class="flow" pathLength="1" d="M18 72C101 187 187 -20 282 92C325 144 228 151 240 107"/>
      <path class="flow fine" pathLength="1" d="M12 118C96 -2 201 199 281 91Q311 49 263 42"/>
      <g class="turn" transform-origin="42 94">
        <path d="M42 44C-18 59 98 141 42 144C97 130-16 52 42 44" class="steel"/>
        <ellipse cx="42" cy="94" rx="28" ry="52" stroke-dasharray="36 5 2 7"/>
      </g>
    </g>
    <g v-else-if="effect==='divide'">
      <g v-for="d in [-1,1]" :key="d" :transform="d===1?'':'translate(0 176) scale(1 -1)'">
        <path class="flow" pathLength="1" d="M165 88Q106 85 64 34Q43 9 1 22"/>
        <path class="flow fine" pathLength="1" d="M167 88Q100 96 49 36Q34 21 2 29"/>
      </g>
      <path class="steel dart" d="M39 87L131 83 271 87 131 91Z"/>
    </g>
    <g v-else-if="effect==='vein'">
      <path class="flow" pathLength="1" d="M259 134Q186 176 124 124C87 93 18 188 12 114S83 82 42 28"/>
      <path class="flow fine" pathLength="1" d="M42 136Q116 144 122 97Q126 70 156 68 M37 139Q-20 120 -13 77"/>
      <path v-for="(pt,i) in ['211 150','162 143','118 120','92 115','56 139','12 115','37 74']" :key="pt"
        :transform="'translate('+pt+') rotate('+(i%2?38:-58)+')'" class="bud" :style="{'--n':i}"
        d="M0 0Q-2 -19 20 -22Q19 -3 0 0M0 0Q-18 -2 -15 -16Q-2 -19 0 0"/>
    </g>
    <g v-else-if="effect==='axis'">
      <path class="flow fine" pathLength="1" d="M31 90L97 90L122 67L194 67L217 90L272 90"/>
      <g transform="translate(252 90)">
        <g class="turn">
          <circle r="54" stroke-dasharray="38 4 9 5"/>
          <path v-for="n in 8" :key="n" :transform="'rotate('+45*n+')'" d="M-14 -44H14 M-10 -38H10 M0 -33V-26"/>
        </g>
        <path d="M-21 -21H21V21H-21Z M0 -21L21 0 0 21 -21 0Z"/>
        <circle class="steel" r="5"/>
      </g>
    </g>
    <g v-else-if="effect==='frost'">
      <circle class="core" cx="56" cy="70" r="9"/>
      <path class="flow fine" pathLength="1" d="M42 81Q95 -8 257 28"/>
      <g v-for="n in 5" :key="n" :transform="'translate('+(94+n*35)+' '+(25+2*(n-3)**2)+') rotate('+(n-3)*10+')'">
        <g class="fall" :style="{'--n':n}">
          <path class="steel" d="M-2 0L-4 40 0 68 4 40 2 0Z M-12 10L0 3 12 10 0 7Z"/>
          <path d="M0 -6V-25"/>
        </g>
      </g>
    </g>
    <g v-else-if="effect==='lotus'">
      <path class="flow" pathLength="1" d="M24 102Q83 157 175 141Q256 126 305 154"/>
      <circle class="core" cx="57" cy="110" r="9"/>
      <g transform="translate(266 146)">
        <g v-for="n in 7" :key="n" :transform="'rotate('+(n-4)*23+')'">
          <path class="petal" d="M0 0Q-29 -37 0 -72Q28 -38 0 0Z"/>
        </g>
        <path class="fine" d="M-56 6Q0 16 56 6"/>
      </g>
    </g>
    <g v-else-if="effect==='orbit'">
      <g transform="translate(66 93)">
        <g class="turn">
          <ellipse v-for="d in [-1,1]" :key="d" :transform="'rotate('+d*36+')'" rx="61" ry="22"/>
          <path class="steel" d="M0 -29A29 29 0 0 0 0 29Q-20 14 0 0Q20 -14 0 -29Z"/>
          <circle r="29"/>
          <circle class="core" cx="49" cy="-35" r="5"/>
        </g>
      </g>
      <path v-if="phase==='strike'||intact" class="orbit-ray" d="M138 48Q206 90 138 132Q221 92 138 48Z"/>
    </g>
    <circle v-if="recovery && phase==='impact'" r="6" class="core return-light"/>
  </svg>
</template>

<style scoped>
.lineage-flight {width:100%;height:100%;overflow:visible;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round}
.fine{stroke:#fffbe4;stroke-width:1.2}
.steel,.core{fill:#fffde7;stroke:currentColor;stroke-width:1.3}
.core{filter:drop-shadow(0 0 6px currentColor)}
.bud,.petal,.orbit-ray{fill:currentColor;fill-opacity:.47;stroke:#fffed4;stroke-width:1}
[data-step=strike] .flow{stroke-dasharray:1;animation:draw var(--duration) ease-out both}
[data-step=strike] .merge{transform-origin:36px 85px;animation:merge var(--duration) ease-in both}
[data-step=strike] .dart{animation:dart var(--duration) both}
[data-step=strike] .turn{animation:spin var(--duration) ease-out both}
[data-step=strike] .bud,[data-step=strike] .fall{animation:fall calc(var(--duration)*.56) ease-in both;animation-delay:calc(var(--duration)*.06*var(--n))}
[data-step=strike] .petal{animation:open var(--duration) both}
[data-step=strike] .orbit-ray{animation:receive var(--duration) ease-in both}
[data-step=impact] .orbit-ray{animation:return-wave var(--duration) ease-out both}
[data-step=impact] .return-light{animation:return-light var(--duration) ease-in both}
[data-step=impact]>g{animation:fade var(--duration) ease-in both}
@keyframes draw{from{stroke-dashoffset:1}to{stroke-dashoffset:0}}
@keyframes merge{from{transform:translateY(var(--offset)) rotate(var(--angle)) scaleX(.38);opacity:.25}to{transform:none}}
@keyframes dart{from{transform:translateX(-86px) scaleX(.45)}}
@keyframes spin{from{transform:rotate(-150deg) scale(.42)}}
@keyframes fall{from{translate:0 -29px;opacity:0}to{translate:0 0;opacity:1}}
@keyframes open{0%,22%{scale:.12;opacity:0}to{scale:1;opacity:1}}
@keyframes receive{from{translate:167px;opacity:0}to{translate:-34px}}
@keyframes return-wave{from{translate:-34px}to{translate:115px;opacity:0}}
@keyframes return-light{from{translate:260px 133px}to{translate:22px 86px;opacity:0}}
@keyframes fade{to{opacity:0}}
</style>
