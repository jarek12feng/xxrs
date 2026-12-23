<script setup lang="ts">
import { computed, useId } from 'vue';

const props = defineProps<{ realm: number; stage: number; progress: number }>();
const gradient = useId();
// Follow the same clock as the sound and pose. Stop on a quiet, fully formed seal.
const release = computed(() => Math.min(1, Math.max(0, (props.progress - .32) / .56)));
const gather = computed(() => Math.min(1, props.progress / .32));
const distance = computed(() => 174 * (1 - gather.value) ** 2 + 14 + 139 * (1 - (1 - release.value) ** 3));
const orbit = computed(() => 103 + 16 * props.stage);
const petals = computed(() => [6, 8, 12, 16][props.realm]!);
</script>

<template>
  <svg class="aura" viewBox="-180 -180 360 360" aria-hidden="true">
    <defs>
      <radialGradient :id="gradient">
        <stop stop-color="#fff9d2" />
        <stop offset=".32" stop-color="currentColor" stop-opacity=".65" />
        <stop offset="1" stop-color="currentColor" stop-opacity="0" />
      </radialGradient>
    </defs>
    <circle :r="distance + 50" :fill="'url(#' + gradient + ')'" :opacity=".28 + .62 * (1 - release) * gather" />
    <g v-if="progress < .88" :transform="`rotate(${progress * 150})`" :opacity="1 - release">
      <g v-for="i in 24" :key="i" :transform="`rotate(${15*i})`">
        <path :d="`M0 ${-distance} q${distance*.17} -12 ${distance*.22} -48`"
          :stroke-width="i%3 === 0 ? 1.6 : .65" stroke="currentColor" fill="none" opacity=".7" />
        <circle :cy="-distance" :r="1 + (i%3)" fill="#fffcd8" />
      </g>
    </g>
    <g v-if="release > 0" fill="none" stroke="currentColor">
      <g v-for="ring in stage" :key="ring" :transform="`rotate(${ring%2 ? 90 : -90})`">
        <circle :r="88 + 13*ring" pathLength="1" :stroke-dasharray="`${Math.min(1, Math.max(0, release*1.6 - (ring-1)*.26))} 1`"
          :opacity="ring === stage ? .88 : .45" :stroke-width="ring === stage ? 2 : 1" />
      </g>
      <circle v-if="release < 1" :r="12+235*(1-(1-release)**2)" :opacity="1-release" :stroke-width="6-5*release" />
      <g :transform="`scale(${.64+.36*Math.min(1,release*3)}) rotate(${release * 24})`" :opacity=".75 - .35*release">
        <circle :r="orbit" />
        <circle :r="orbit-5" stroke-dasharray="2 6" />
        <g v-for="i in petals" :transform="`rotate(${360*i/petals})`" :key="i">
          <path v-if="realm === 0" d="M0 -98 Q-62 -92 -88 -6 Q-56 -79 0 -98" />
          <path v-else-if="realm === 1" d="M0 -109 Q-50 -64 0 -6 Q50 -64 0 -109 L0 -82" />
          <path v-else-if="realm === 2" d="M0 -108 L-12 -84 L0 -46 L12 -84 Z M0 -112 V-86" />
          <path v-else d="M0 -115 Q36 -91 0 -57 T0 0 M-3 -106 L0 -113 L3 -106" />
          <path :transform="`translate(0 ${-orbit})`" d="M0 -6 L3 0 L0 6 L-3 0Z" fill="#fff7cb" />
        </g>
      </g>
    </g>
  </svg>
</template>

<style scoped>
.aura { position: absolute; width: 96%; left: 2%; top: 56%; transform: translateY(-50%); color: var(--light); overflow: visible; pointer-events: none; }
</style>
