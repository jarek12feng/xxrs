<script setup lang="ts">
import { computed } from "vue";
const props = defineProps<{ taut: boolean }>();
const line = computed(() => props.taut
  ? "M 598,2 Q 308,135 24,156"
  : "M 598,2 C 510,175 456,75 347,159 S 202,100 302,146 S 277,199 172,192");
</script>

<template>
  <svg viewBox="0 0 600 210" preserveAspectRatio="none" aria-hidden="true" :class="{ loose: !taut }">
    <g v-if="taut" transform="translate(24 156) rotate(-19)">
      <path d="M -5,-22 H 5 L 2,18 H -2 Z" fill="#a78244" stroke="#392115" stroke-width="2"/>
      <ellipse cy="-22" rx="9" ry="4" fill="#f5cf7e" stroke="#6c421e" stroke-width="3"/>
    </g>
    <g fill="none" stroke-linecap="round">
      <path :d="line" stroke="#39150c" stroke-width="6"/>
      <path :d="line" stroke="#b13220" stroke-width="4"/>
      <path :d="line" stroke="#fab575" stroke-width="1.4" stroke-dasharray="2 5" transform="translate(0 -1)"/>
    </g>
    <g v-if="!taut" fill="none" stroke="#ebfbff" stroke-width="1.5">
      <ellipse cx="212" cy="192" rx="20" ry="4" opacity=".75"/>
      <ellipse cx="212" cy="192" rx="36" ry="8" opacity=".4"/>
    </g>
  </svg>
</template>

<style scoped>
svg { position: absolute; top: 32.5%; right: 19.6%; width: 54%; height: 38%; pointer-events: none; filter: drop-shadow(0 3px 2px #081b22aa); }
.loose { mask-image: linear-gradient(to right, transparent 30%, black 40%); }
</style>
