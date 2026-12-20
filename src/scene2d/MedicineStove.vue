<script setup lang="ts">
import { computed } from "vue";
const props = defineProps<{ step: string }>();
const instruction: Record<string, string> = {
  取药: "三味药，各取一撮。",
  研药: "慢慢碾，叶脉碎了就好。",
  温药: "拨开两块炭。用文火，等这股辛味散了。",
  封装: "闻到清香了？好，收药，扎紧袋口。",
};
const warming = computed(() => props.step === "温药");
</script>
<template>
  <div class="medicine-stove" :class="{ warming }">
    <p role="status"><strong>温蘅</strong>{{ instruction[step] }}</p>
    <svg viewBox="0 0 140 174" aria-hidden="true">
      <defs>
        <linearGradient id="fired-clay">
          <stop stop-color="#241b17"/><stop offset=".35" stop-color="#986642"/>
          <stop offset=".64" stop-color="#633923"/><stop offset="1" stop-color="#231914"/>
        </linearGradient>
        <radialGradient id="coal">
          <stop stop-color="#fff0a4"/><stop offset=".4" stop-color="#ed8032"/><stop offset="1" stop-color="#951f0e"/>
        </radialGradient>
      </defs>
      <ellipse cx="70" cy="161" rx="58" ry="9" fill="#0e1211" opacity=".62"/>
      <path d="M38 107L30 151Q32 169 70 166Q111 166 110 151L102 107Z" fill="url(#fired-clay)" stroke="#412d1c"/>
      <path d="M46 151V137Q70 127 94 137V151Q70 157 46 151" fill="url(#coal)" stroke="#362014" stroke-width="4"/>
      <ellipse cx="70" cy="111" rx="41" ry="14" fill="#38201a" stroke="#b88456" stroke-width="3"/>
      <path class="fire" fill="url(#coal)" d="M35 109Q26 101 30 81L46 99L52 69L74 98L85 71L88 102L108 86L103 110Q72 128 35 109"/>
      <path d="M33 89Q1 73 12 96L35 100M107 89Q139 73 128 96L105 100" stroke="#553b26" stroke-width="6" fill="none"/>
      <path d="M22 80Q30 118 70 114Q109 118 118 80" fill="url(#fired-clay)" stroke="#302018" stroke-width="2"/>
      <ellipse cx="70" cy="80" rx="48" ry="10" fill="#51361c" stroke="#c59761" stroke-width="4"/>
      <g v-if="warming" fill="none" stroke-linecap="round">
        <path d="M35 79q13 -5 32 -2m13 4 24 -3" stroke="#c3bc67" stroke-width="4"/>
        <g fill="#b8b665">
          <path v-for="i in 5" :key="i" class="leaf" :style="{animationDelay: i*.09+'s'}"
            :d="'M'+ (41+i*9) +' 79q2 -7 9 -6q-3 6 -9 6'"/>
        </g>
        <path v-for="i in 3" :key="i" class="steam" :style="{animationDelay: -i * .52 + 's'}"
          :d="'M'+ (25+i*22) +' 77q-12 -13 0 -24t-2 -25'" stroke="#fff2cc" stroke-width="7"/>
      </g>
    </svg>
  </div>
</template>
<style scoped>
.medicine-stove { position:absolute; inset:0; pointer-events:none; z-index:2; }
p { position:absolute; left:clamp(12px,13%,180px); bottom:calc(28% + min(20vw,31%) + 16px);
  color:#fff3db; padding:10px 18px; background:#12261ff2; border:1px solid #cfa97488; border-radius:6px;
  max-width:min(78%,27em); line-height:1.7; margin:0; }
strong { color:#e7c588; margin-right:1em; }
svg { position:absolute; left:27.5%; bottom:20%; width:min(10vw,15vh); transform:translateX(-50%); overflow:visible; }
.fire { transform-origin:70px 113px; transform:scaleY(.28); }
.warming .fire { filter:drop-shadow(0 0 9px orange); animation:flame .38s ease-in-out infinite alternate; }
.steam { filter:blur(3px); animation:rise 1.65s ease-out infinite; }
.leaf { animation:pour .55s ease-in both; }
@keyframes pour { from { opacity:0; transform:translate(58px,-49px) } 22% { opacity:1 } }
@keyframes rise { from { opacity:0 } 26% { opacity:.88 } to { opacity:0; transform:translate(9px,-52px) } }
@keyframes flame { from { transform:scaleY(.65) } to { transform:scaleY(1) } }
@media(prefers-reduced-motion:reduce) { .steam, .warming .fire, .leaf { animation:none } }
</style>
