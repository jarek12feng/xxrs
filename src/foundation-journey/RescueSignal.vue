<script setup lang="ts">
import { computed } from "vue";
import type { RescueLine } from "./rescue-line";

const props = defineProps<{ line: RescueLine; onField: boolean; turn?: number }>();
const detail = computed(() => ({
  slack: "白布结垂在外桩下",
  held: "白布结悬起，石隙里露出灯口",
  answered: "石隙连亮两点，白布结随回绳跳动",
}[props.line]));
</script>
<template>
  <svg :key="turn" class="rescue-signal" :class="{ 'on-field': onField }" viewBox="0 0 320 100"
    :data-line="line" role="img" :aria-label="detail">
    <path d="M12 89l6-42 6-2-3 45z" fill="#483b2d" stroke="#c3a779" stroke-width="2"/>
    <g class="cord" fill="none" stroke-linecap="round">
      <path :d="line==='slack' ? 'M19 56Q118 134 206 67T290 21' : 'M19 56Q144 53 290 21'" stroke="#3a3025" stroke-width="5"/>
      <path :d="line==='slack' ? 'M19 56Q118 134 206 67T290 21' : 'M19 56Q144 53 290 21'" stroke="#d0ad78" stroke-width="2.6" stroke-dasharray="5 1.5"/>
      <g :transform="line==='slack' ? 'translate(103 92) rotate(9)' : 'translate(103 51) rotate(-8)'">
        <g v-if="line==='answered'" fill="none" stroke="#edcf88" stroke-width="1.8">
          <path d="M-4 0q-4 5-1 10M14 -3q6 5 4 11"/>
        </g>
        <path d="M0 -3l7 -1 2 6-8 2zM3 3l3 13 4-4-4-10" fill="#dcd3b4" stroke="#766854" stroke-width="1.4"/>
      </g>
    </g>
    <path d="M275 27l5-18 9-5 7 2 12 20-12-7-9 1z" fill="#172923" stroke="#62685b" stroke-width="2"/>
    <g v-if="line!=='slack'" class="inner-lamp">
      <ellipse cx="289" cy="16" rx="8" ry="5" fill="#ffd68c" opacity=".32"/>
      <ellipse cx="289" cy="16" rx="3" ry="2" fill="#fff1b1"/>
    </g>
  </svg>
</template>
<style scoped>
.rescue-signal {position:absolute;pointer-events:none;z-index:2;left:25%;bottom:13%;width:39%;height:auto;filter:drop-shadow(0 2px 2px #151d18);}
.rescue-signal.on-field {left:18%;bottom:30%;width:54%;}
[data-line="held"] .cord {animation:line-lift 450ms ease-out;}
[data-line="answered"] .cord {animation:line-tug 350ms ease-out 2;transform-origin:19px 56px;}
[data-line="answered"] .inner-lamp {animation:lamp-answer 430ms ease-in-out 2;}
@keyframes line-lift {from{transform:translateY(6px)}to{transform:translateY(0)}}
@keyframes line-tug {45%{transform:scaleY(.9) rotate(-1deg)}}
@keyframes lamp-answer {0%,100%{opacity:.38}45%{opacity:1;filter:drop-shadow(0 0 5px #ffe094)}}
@media(min-width:1100px){.rescue-signal.on-field {left:14%;bottom:29%;width:33%;}}
@media(prefers-reduced-motion:reduce){.rescue-signal .cord,.rescue-signal .inner-lamp{animation:none;}}
</style>
