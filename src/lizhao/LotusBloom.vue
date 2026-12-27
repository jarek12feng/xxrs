<script setup lang="ts">
import { computed } from "vue";
import type { Lotus } from "./lotus";
const props = defineProps<{ phase: Lotus["phase"] }>();
const open = computed(() => ["pool", "clash", "root"].includes(props.phase));
</script>
<template>
  <svg viewBox="0 0 112 88" aria-hidden="true" :key="phase" :class="{ deep: phase === 'dive' }">
    <ellipse cx="56" cy="69" rx="52" ry="10" fill="#5da99855" stroke="#d6fbea" />
    <path d="M56 68Q20 75 10 55Q44 51 56 68Q74 49 103 54Q89 75 56 68" fill="#4f9577" stroke="#cfe8b2"/>
    <g v-if="open || phase === 'dive'" fill="#fff4d9" stroke="#bea467">
      <path v-for="a in [-62,-32,0,32,62]" :key="a" :transform="'rotate('+a+' 56 66)'"
        d="M56 66Q34 47 56 9Q78 47 56 66Z" />
      <circle cx="56" cy="56" r="8" fill="#f9ce77"/>
    </g>
    <path v-else d="M56 69l-4-20m7 0l-7 5" stroke="#d4c269" stroke-width="3"/>
  </svg>
</template>
<style scoped>
svg { display:block; width:clamp(54px,6.4vw,106px); max-width:100%; filter:drop-shadow(0 0 9px #f8d181ab) }
.deep g { opacity:.45; transform-origin:56px 68px; transform:scale(.7) }
@media (prefers-reduced-motion:no-preference) {
  svg {animation:surface .38s ease-out both}
  @keyframes surface {from {opacity:0; transform:translateY(5px)}}
}
</style>
