<script setup lang="ts">
import { computed } from "vue";
const props = defineProps<{ items: { id: string }[]; chosen: string }>();
defineEmits<{ inspect: [id: string, event: Event] }>();
const bell = computed(() => props.items.find(x => x.id === "castBell" || x.id === "gearbell"));
const pair = computed(() => props.items.some(x => x.id === "sword"));
</script>
<template>
  <div class="forge-table" :class="{ alone: !pair, duo: !bell }" role="group" aria-label="裴铸的器样">
    <svg class="bench" viewBox="0 0 300 200" aria-hidden="true">
      <defs>
        <linearGradient id="bench-oak">
          <stop stop-color="#211510"/><stop offset=".08" stop-color="#56311b"/>
          <stop offset=".55" stop-color="#9e6332"/><stop offset=".77" stop-color="#613f24"/>
          <stop offset="1" stop-color="#241812"/>
        </linearGradient>
        <linearGradient id="bench-shadow" x2="0" y2="1">
          <stop stop-color="#1b100ce6"/><stop offset=".3" stop-color="#44251166"/>
          <stop offset="1" stop-color="#120e0bda"/>
        </linearGradient>
        <radialGradient id="bench-ground">
          <stop stop-color="#140a06"/><stop offset=".75" stop-color="#21150894"/>
          <stop offset="1" stop-color="#110b0600"/>
        </radialGradient>
        <clipPath id="bench-edge"><path d="M7 99 30 76H270L293 99Z"/></clipPath>
        <g id="bench-leg">
          <path d="M-7 106H10Q6 122 6 135L4 175 8 181V185H-9V180L-5 176Z" fill="url(#bench-oak)" stroke="#1d110c" stroke-width="2"/>
          <path d="M-4 119V176M-7 180H6" stroke="#c99650"/>
          <path d="M-7 181H7V185H-7Z" fill="#654829" stroke="#251710"/>
        </g>
      </defs>
      <ellipse cx="153" cy="178" rx="150" ry="21" fill="url(#bench-ground)"/>
      <use href="#bench-leg" transform="translate(48 -16) scale(.87 .96)"/>
      <use href="#bench-leg" transform="translate(252 -16) scale(.87 .96)"/>
      <path d="M46 155H254M25 171 48 155M275 171 252 155" stroke="#231711" stroke-width="7"/>
      <use href="#bench-leg" x="25"/><use href="#bench-leg" x="275"/>
      <path d="M22 168H278" stroke="#362012" stroke-width="7"/>
      <path d="M22 165H278" stroke="#b48852" stroke-width="1.6"/>
      <path d="M14 103H286L276 142 264 132 259 121H170Q150 137 130 121H41L35 132 24 142Z"
        fill="url(#bench-oak)" stroke="#22150f" stroke-width="3"/>
      <path d="M16 107H284L268 131 260 118H166Q150 130 134 118H40L32 131Z"
        fill="url(#bench-shadow)" stroke="#926039"/>
      <path d="M25 124 31 117H23V113H139L150 121 161 113H277V117H269L275 124"
        fill="none" stroke="#c89050" stroke-width="1.7"/>
      <path d="M6 99H294V106L288 110H12L6 106Z" fill="url(#bench-oak)" stroke="#1e1209" stroke-width="2"/>
      <image href="/art/memory-cinema/table.webp" x="0" y="11" width="300" height="165"
        preserveAspectRatio="xMidYMid slice" clip-path="url(#bench-edge)" />
      <path d="M7 99 30 76H270L293 99Z" fill="#95612a30" stroke="#e1ae6f" stroke-width="1.7"/>
      <path d="M11 104H289" stroke="#271810" stroke-width="3"/>
      <path d="M13 106H288" stroke="#d09348"/>
      <g v-if="pair" :transform="bell ? '' : 'translate(31)'">
        <ellipse cx="96" cy="89" rx="70" ry="7" fill="url(#bench-ground)"/>
        <ellipse cx="187" cy="89" rx="28" ry="5" fill="url(#bench-ground)"/>
        <path d="M44 87H141M55 86V54M126 86V54" fill="none" stroke="#23160e" stroke-width="9"/>
        <path d="M43 84H142M54 83V55M125 83V55" fill="none" stroke="#ad743d" stroke-width="3"/>
        <path d="M48 46Q55 72 62 46M119 46Q126 72 133 46" fill="none" stroke="#482814" stroke-width="5"/>
        <path d="M48 46Q55 69 62 46M119 46Q126 69 133 46" fill="none" stroke="#e3bf78" stroke-width="2"/>
      </g>
      <g v-if="bell" :transform="pair ? '' : 'translate(-95)'">
        <ellipse cx="246" cy="89" rx="34" ry="7" fill="url(#bench-ground)"/>
        <path d="M216 86H275M220 86V21M271 86V21M211 22H280" stroke="#25130e" stroke-width="8"/>
        <path d="M216 84H275M218 84V21M269 84V21M211 20H280" stroke="#ac733e" stroke-width="2"/>
        <path d="M211 17 217 21H273L280 17M219 36 234 22M257 22 271 36" fill="none" stroke="#714028" stroke-width="4"/>
        <path d="M245 19V36" stroke="#c59645" stroke-width="3"/>
      </g>
    </svg>
    <button v-for="a in items" :key="a.id" :data-examine="a.id"
      :class="a === bell ? 'sample-bell' : a.id"
      :aria-label="a === bell ? '镇岳钟' : a.id === 'sword' ? '听松灵剑' : '归元灵瓶'"
      :aria-expanded="chosen === a.id" @click="$emit('inspect', a.id, $event)">
      <img :src="a === bell ? '/art/treasures/bell.webp' : '/art/items/' + a.id + '.webp'" alt="" />
    </button>
  </div>
</template>
<style scoped>
.forge-table {
  position: absolute;
  width: min(26%, 36vh);
  aspect-ratio: 3/2;
  left: 66%;
  transform: translateX(-50%);
  bottom: 15%;
  isolation: isolate;
}
.forge-table.alone { width: min(20%, 32vh); }
.bench { position: absolute; inset: 0; width: 100%; height: 100%; filter: drop-shadow(2px 4px 2px #1a1007a6); }
.forge-table button {
  position: absolute;
  pointer-events: auto;
  padding: 0;
  background: none;
  border: 0;
  cursor: pointer;
  filter: drop-shadow(2px 3px 2px #211107bc);
}
.forge-table img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: contain; }
.sword { left: 9%; width: 45%; height: 32%; top: 11%; }
.sword img { width: 80%; height: auto; top: 50%; left: 50%; transform: translate(-50%,-50%) rotate(46deg); }
.vial { left: 54%; width: 18%; top: 15%; height: 30%; }
.sample-bell { left: 74%; width: 16%; height: 27%; top: 14%; transform-origin: 50% 0; }
.duo button { translate: 23% 0; }
.duo .vial { translate: 57% 0; }
.alone .sample-bell { left: 42%; }
.forge-table button:is(:hover,:focus-visible,[aria-expanded="true"]) {
  filter: drop-shadow(0 0 5px #ffd683) brightness(1.24);
}
.forge-table button:focus-visible { outline: 1px solid #ffda8c; outline-offset: 2px; }
@media (prefers-reduced-motion:no-preference) {
  .sample-bell[aria-expanded="true"] { animation: ring .85s ease-out; }
  @keyframes ring { 20% { rotate: 9deg } 50% { rotate: -5deg } 75% { rotate: 3deg } }
}
</style>
