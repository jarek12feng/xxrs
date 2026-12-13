<script setup lang="ts">
import { computed, watch } from 'vue';
import { useTravelAudio } from './travel-audio';

const props = defineProps<{ progress: number; mentor: string }>();
const seconds = computed(() => props.progress * 15);
const audio = useTravelAudio();
watch(seconds, (s, before) => {
  if (before < 1 && s >= 1) audio?.cue("sword-lift");
  if (before < 14 && s >= 14) audio?.cue("sword-touchdown");
});
const ease = (x: number) => {
  const t = Math.max(0, Math.min(1,x));
  return t*t*(3-2*t);
};
const departure = computed(() => ease((seconds.value-.75)/2.2));
const cloud = computed(() => ease((seconds.value-2)/2.3) - ease((seconds.value-9.7)/2.7));
const crosswind = computed(() => ease((seconds.value-5)/1.7) - ease((seconds.value-7.2)/1.5));
const sun = computed(() => ease((seconds.value-7.4)/1.55) - ease((seconds.value-9.8)/2.4));
const pine = 'url(/art/wayfaring/lesson-pine.webp)';
const birds = [[0,0,1],[68,-34,.8],[118,21,.75],[171,-57,.62],[234,-77,.56]] as const;
</script>

<template>
  <div v-if="departure < 1" class="lesson-slope" :style="{
    transform: `translate(${-18*departure}%, ${23*departure}%) scale(${1-.25*departure})`,
    opacity: 1-departure
  }">
    <i class="teacher" :style="{ backgroundImage: `url(${mentor})` }" />
    <svg class="signal" viewBox="0 0 100 120">
      <path d="M6 102L10 14" stroke="#472e1f" stroke-width="7"/>
      <path d="M7 96L11 15" stroke="#ae8b54" stroke-width="2"/>
      <path fill="none" stroke="#b4331e" stroke-width="6" d="M5 25L15 26M5 30L15 29"/>
      <g :transform="`rotate(${77 - 75*departure + 6*Math.sin(seconds*6)} 11 26)`">
        <path d="M10 23 Q26 16 48 24 T92 22 L81 29 90 34 Q67 37 44 31 T10 31Z" fill="#982616"/>
        <path d="M11 24 Q26 16 48 24 T92 22 Q69 34 48 27 T11 28Z" fill="#ef7051"/>
      </g>
    </svg>
  </div>
  <div v-if="cloud" class="lesson-pass" :style="{opacity: cloud}">
    <i class="pine distant" :style="{backgroundImage: pine, transform: `translateX(${345-44*seconds}%) scaleX(-1)`}" />
    <svg class="flock" viewBox="0 0 1600 900" preserveAspectRatio="none">
      <g v-for="([x,y,scale],i) in birds" :key="i"
        :transform="`translate(${2260-196*seconds+x} ${560-33*seconds+y+11*Math.sin(seconds*2+i)}) scale(${scale})`">
        <path d="M-54 -2L-35 -3Q-20 -10 -7 -3Q9 -11 22 -5L44 -9 21 1Q4 7 -10 1L-33 -1Z" fill="#203a40" />
        <g v-for="side in [-1,1]" :key="side" :transform="`scale(${side} ${side*Math.sin(4*seconds+i*.7)*.8+.2})`">
          <path d="M-4 1Q-9 -21 2 -32L31 -51 22 -37 25 -37 12 -25 7 -7Z" fill="#213943"/>
          <path d="M-4 1Q-9 -21 2 -32L31 -51 3 -29Z" fill="#91a6a0"/>
        </g>
      </g>
    </svg>
    <i class="break-light" :style="{opacity:sun}" />
  </div>
  <i v-if="seconds>2 && seconds<6" class="pine near" :style="{
    backgroundImage: pine, transform: `translateX(${110-55*(seconds-2)}%)`
  }" />
  <svg v-if="crosswind" class="gust" viewBox="0 0 1600 900" preserveAspectRatio="none" :style="{opacity:crosswind}">
    <g v-for="i in 29" :key="i" :transform="`translate(${1710-((seconds*694+i*183)%1920)} ${115+i*163%635+56*Math.sin(seconds*3+i)}) rotate(${i*35+seconds*147}) scale(${.5+(i%6)*.25})`">
      <path d="M-20 0 Q-4 -7 11 -3L22 2 12 1 Q-10 6 -20 0" :fill="i%3?'#7e6439':'#e3bd72'" />
      <path d="M-17 0L18 1" stroke="#ffe5a4"/>
    </g>
  </svg>
  <i v-if="seconds>8 && seconds<12" class="pine verge" :style="{
    backgroundImage: pine, transform: `translateX(${116-59*(seconds-8)}%) scaleX(-1)`
  }" />
</template>

<style scoped>
.lesson-slope, .lesson-pass, .flock, .gust, .break-light { position:absolute; inset:0; width:100%; height:100%; pointer-events:none; }
.teacher, .pine { position:absolute; background-size:contain; background-repeat:no-repeat; background-position:center bottom; pointer-events:none; }
.teacher { left:6%; bottom:18%; height:34%; width:17%; transform:scaleX(-1); }
.signal { position:absolute; left:46%; bottom:26%; height:15%; filter:drop-shadow(0 2px 2px #12090677); }
.pine { background-size:100% auto; background-position:center top; left:0; }
.distant { width:36%; top:32%; bottom:-20%; opacity:.64; filter:saturate(.72); background-size:100% max(75vh,54vw); }
.near { width:92%; top:47%; bottom:-14%; z-index:1; }
.verge { width:88%; top:72%; bottom:-10%; z-index:1; filter:blur(2px); }
.gust { z-index:1; }
.break-light { background:radial-gradient(ellipse at 73% 12%,#fffdebc9,transparent 48%),linear-gradient(123deg, transparent 44%,#ffe7ac44 48%,transparent 49%,#ffe7ac40 56%, transparent 67%); }
</style>
