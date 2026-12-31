<script setup lang="ts">
import { computed } from "vue";
const props = defineProps<{ name:string; phase:string; banks:boolean; reversed:boolean; turn:number }>();
const strike = computed(() => props.phase === "impact");
const well = computed(() => props.name === "双岸雷潮" && !props.banks);
</script>
<template>
<svg viewBox="0 0 520 480" width="100%" height="100%" :preserveAspectRatio="banks?'none':'xMidYMid meet'" fill="none">
  <defs>
    <linearGradient id="bolt-metal"><stop stop-color="#ecc575"/><stop offset=".18" stop-color="#653514"/><stop offset=".4" stop-color="#ffeebe"/><stop offset=".6" stop-color="#d4ae6a"/><stop offset=".79" stop-color="#4f2813"/><stop offset="1" stop-color="#d79f51"/></linearGradient>
    <linearGradient id="bolt-stone"><stop stop-color="#14212c"/><stop offset=".15" stop-color="#31545a"/><stop offset=".36" stop-color="#0d2733"/><stop offset=".7" stop-color="#3a7276"/><stop offset=".75" stop-color="#0a1927"/><stop offset="1" stop-color="#2d413f"/></linearGradient>
    <radialGradient id="bolt-core"><stop stop-color="white"/><stop offset=".15" stop-color="currentColor"/><stop offset="1" stop-color="currentColor" stop-opacity="0"/></radialGradient>
    <path id="bolt-spark" d="M0-78 4-6 70 0 4 6 0 78-4 6-70 0-4-6Z" fill="white"/>
    <g id="bolt-spire" stroke-linejoin="round">
      <ellipse cy="4" rx="136" ry="20" fill="#04101e" opacity=".66"/>
      <path d="M-96-23-61-32H61L96-23V-6L52 6H-52L-96-6Z" fill="url(#bolt-stone)" stroke="#ac916c" stroke-width="3"/>
      <path d="M-93-22-50-12H50L93-22M-62-28-34-44H34L62-28 37-21H-37Z" stroke="url(#bolt-metal)" stroke-width="5"/>
      <path d="M-39-35-24-92-20-201H20L24-92 39-35 0-29Z" fill="url(#bolt-stone)" stroke="url(#bolt-metal)" stroke-width="4"/>
      <path d="M0-48-16-100 0-123 16-100ZM0-82V-184M-13-178V-141L12-161V-128L-12-111" stroke="currentColor" stroke-width="3"/>
      <g v-for="s in [-1,1]" :key="s" :transform="'scale('+s+' 1)'">
        <path d="M2-27Q41-18 53-68L71-54 33-115Q44-74 2-27M9-184Q62-199 45-223L65-242Q34-237 35-214L17-230Z" fill="url(#bolt-metal)" stroke="#ecc881" stroke-width="1.5"/>
        <path d="M36-35 55-56 45-68 41-54 48-54M24-206Q53-200 40-224" stroke="#301d11" stroke-width="4"/>
      </g>
      <path d="M-35-180H35V-193H-35ZM-26-202H26L15-217 0-295-15-217Z" fill="url(#bolt-metal)" stroke="#fce3ab" stroke-width="2"/>
      <path d="M0-215V-288" stroke="currentColor" stroke-width="6"/>
      <circle cy="-280" r="58" fill="url(#bolt-core)"/>
      <use href="#bolt-spark" transform="translate(0 -280) scale(.74)"/>
    </g>
    <g id="bolt-tree" stroke-linejoin="bevel" stroke-linecap="round">
      <path d="M-109-130-67-112-65-91-27-77-32-66-3-56 14-29 4-26 0 0" :stroke-width="strike?7:3.4"/>
      <path d="M-33-78-14-100 5-103 28-131 69-149M14-29 49-71 52-62 100-99 137-104M-6-57-45-40-51-44-93-22M55-65 91-54 117-64M-66-102-110-83-128-89-185-55M5-103-8-127-37-136" stroke-width="1.6"/>
    </g>
  </defs>
  <g v-if="banks">
    <g v-for="s in [-1,1]" :key="s" :transform="'translate(278 236) scale('+s+' 1) translate(-102 0)'"
      :color="(s===1)!==reversed?'#63eaff':'#d3a0ff'">
      <use href="#bolt-spire" transform="scale(.46)"/>
      <g :transform="'translate(0 -129) scale(.77 '+(strike?.84:.66)+')'">
        <use href="#bolt-tree" stroke="currentColor" style="filter:blur(4px)"/>
        <use href="#bolt-tree" stroke="white"/>
      </g>
      <g stroke="currentColor">
        <path v-for="i in 5" :key="i" :d="'M0 -129 Q'+(93-i*18)+' '+(i*28)+' 102 '+(phase==='wave'?97:strike?22:-49)+' T204 -129'" stroke-width="2"/>
        <path d="M-52 1 24-6 45 25 81 29 70 38 102 62 115 128 123 132 102 191" stroke-width="3"/>
      </g>
      <path d="M0-129 14-75 32-84 34-54 78-33 69-18 102 0" stroke="white" :stroke-width="strike?5:2" class="arc"/>
      <ellipse rx="78" ry="17" fill="url(#bolt-core)"/>
    </g>
    <g v-if="phase==='wave' || strike" :transform="'translate(278 '+(strike?22:97)+')'">
      <circle r="83" color="#bfabff" fill="url(#bolt-core)"/><use href="#bolt-spark"/>
    </g>
  </g>
  <g v-else color="#67efff">
    <g v-if="well">
      <path v-for="i in 19" :key="i" :d="'M'+(i*24+18)+' 87 Q260 '+(350+i*6)+' '+(i*24+18)+' 421'" stroke="#7ecbff" stroke-width="2" opacity=".68"/>
      <path v-for="i in 7" :key="i" :d="'M41 '+(i*47)+' Q260 '+(i*25+227)+' 479 '+(i*47)" stroke="#b798ea" stroke-width="1.6"/>
      <use href="#bolt-tree" transform="translate(260 67) scale(-1.5 -2.6)" stroke="#ecffff"/>
    </g>
    <g v-else>
      <use href="#bolt-spire" transform="translate(260 421)"/>
      <g transform="translate(260 141) scale(1.19 .88)">
        <use href="#bolt-tree" stroke="#25edff" stroke-width="7" style="filter:blur(6px)"/>
        <use href="#bolt-tree" stroke="#e6ffff" class="arc"/>
        <use v-if="strike" href="#bolt-tree" transform="scale(-1 1)" stroke="#a2faff"/>
      </g>
      <g v-for="s in [-1,1]" :key="s" :transform="'translate(260 134) scale('+s+' 1)'">
        <path d="M0 0 40 41 33 51 86 66 72 88 125 148 103 155 85 201 118 204 132 260 186 278" stroke="currentColor" opacity=".7" :stroke-width="strike?5:1.4"/>
        <path v-if="strike || phase==='wave'" d="M36 60 46 106 30 131 77 175 57 193 106 232 117 268 198 289" stroke="white" stroke-width="2"/>
      </g>
    </g>
    <image href="/art/nascent-tribulation/lightning-impact-v1.webp" x="33" y="338" width="454" height="158" :opacity="strike?1:.66"/>
  </g>
</svg>
</template>
<style scoped>
@media(prefers-reduced-motion:no-preference) {
  .arc {animation: arc 2.2s linear infinite}
}
@keyframes arc {0%,65%,100%{opacity:.95}28%,81%{opacity:.38}}
</style>
