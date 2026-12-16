<script setup lang="ts">
import { ref } from "vue";
import type { shoreChart } from "./shore-chart";
defineProps<{ chart: NonNullable<ReturnType<typeof shoreChart>>; busy: boolean }>();
const held = ref(false);
</script>

<template>
  <div class="shore-chart">
    <template v-if="!held">
      <p>{{ chart.scene }}</p>
      <button type="button" :disabled="busy" @click="held = true">{{ chart.action }}</button>
    </template>
    <div v-else role="status">
      <figure>
        <svg viewBox="0 0 314 65" aria-hidden="true">
          <path d="M0 6l25 15 21 2 12 10 23 6 18-7 28 4 25-11 26 3 41-20 16 6 18-12 26 12 35 1V0H0" fill="#928960" opacity=".42"/>
          <g fill="none" stroke="#474834" stroke-linejoin="round">
            <path d="M0 6l25 15 21 2 12 10 23 6 18-7 28 4 25-11 26 3 41-20 16 6 18-12 26 12 35 1M2 2l26 16 22 1 16 12 12 3 16-7 27 4M286 7l19 3 9-1"/>
            <path d="M0 49l25 2 18 12 41-4 25 4 37-10 26 3 49-21 23 7 28-8 27 13 15-2M151 60l21 3 51-21 20 5"/>
            <path stroke="#346667" stroke-width="2.3" class="ink" d="M12 33Q36 31 55 44T117 47Q145 39 168 42T217 23" />
            <path stroke="#924833" stroke-width="2" d="M62 41l-3 12m62-12 2 11m46-17 1 12"/>
            <circle v-if="chart.survey === 'retreated'" cx="169" cy="41" r="9" stroke="#9f3921" stroke-width="2.8"/>
            <g v-if="chart.fresh && chart.survey === 'careful'" transform="translate(177 20) rotate(-12)" fill="#e9e5ce" stroke="#998867">
              <path d="M0 13Q-24 0-14-9Q-2-17 0 13Zm0 0Q-10-9-13-8M0 13Q-18-6-17-4"/>
              <path transform="translate(-14 45) rotate(155)" d="M0 13Q-24 0-14-9Q-2-17 0 13Zm0 0Q-10-9-13-8M0 13Q-18-6-17-4"/>
            </g>
          </g>
        </svg>
        <figcaption>{{ chart.mark }}</figcaption>
      </figure>
      <small>{{ chart.caption }}</small>
      <p>{{ chart.reply }}</p>
    </div>
    <small v-if="chart.fresh">测页刚带回古渡，图台次月可查。</small>
  </div>
</template>

<style scoped>
.shore-chart p { margin: 4px 0 7px; line-height: 1.45; color: #f1dfb3; }
.shore-chart figure { margin: 8px 0 4px; background: linear-gradient(110deg,#c8ac7d,#f1dfb7 49%,#d1b78f); color: #463821; box-shadow: inset 0 0 7px #89754b; }
.shore-chart svg { display: block; width: 100%; max-height: 78px; }
.shore-chart figcaption { text-align: center; padding: 2px 0 4px; font-size: .86em; letter-spacing: .1em; }
.shore-chart small { display: block; margin-top: 4px; }
@media (prefers-reduced-motion: no-preference) {
  .ink { stroke-dasharray: 240; animation: draw-waterline 1.1s ease-out; }
  @keyframes draw-waterline { from { stroke-dashoffset: 240; } }
}
</style>
