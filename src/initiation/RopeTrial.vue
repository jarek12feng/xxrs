<script setup lang="ts">
import type { Initiation } from "./state";
import type { Intent } from "../core";
import BraidedRope from "../presentation/BraidedRope.vue";
defineProps<{ practice: Initiation["practice"]; busy: boolean }>();
defineEmits<{ act: [intent: Intent] }>();
</script>
<template>
  <div class="rig" :data-state="practice">
    <svg viewBox="0 0 440 215" aria-hidden="true">
      <defs>
        <linearGradient id="beam-wood" x2="0" y2="1">
          <stop stop-color="#b68346" />
          <stop offset=".48" stop-color="#67411f" />
          <stop offset="1" stop-color="#311d12" />
        </linearGradient>
        <pattern
          id="wicker"
          width="12"
          height="8"
          patternUnits="userSpaceOnUse"
        >
          <rect width="12" height="8" fill="#9e6638" />
          <path d="M0 1h7m-1 4h6" stroke="#e5b97a" stroke-width="3" />
          <path d="M0 7h12" stroke="#613920" />
        </pattern>
      </defs>
      <path d="M46 215V28M394 215V28" stroke="#50321b" stroke-width="17" />
      <rect
        x="17"
        y="23"
        width="406"
        height="24"
        rx="7"
        fill="url(#beam-wood)"
        stroke="#351f11"
        stroke-width="3"
      />
      <BraidedRope
        v-for="x in [46, 394]"
        :key="x"
        :d="'M' + (x - 9) + ' 19q-3 14 4 32q4 3 5-3l-3-29q0-5 5 0l5 31q5 5 6-1l-5-31'"
        :width="5"
      />
      <path
        class="mark"
        d="M149 25l4 20m5-20 5 18m6-16 2 12"
        stroke="#ffe3b5"
        stroke-width="4"
      />
      <g v-for="x in [94, 346]" :key="x" :transform="'translate(' + x + ' 0)'">
        <path
          d="M-20 193l5-66 14-6 16 6 5 66z"
          fill="#66685c"
          stroke="#37372f"
          stroke-width="3"
        />
        <path
          d="M-14 127l14 6 15-6M0 133v60"
          stroke="#b8b49e"
          stroke-width="3"
          fill="none"
        />
      </g>
      <g class="cord">
        <BraidedRope :width="7"
          :d="
            practice === 'passed'
              ? 'M105 171Q65 144 78 157Q102 166 113 155Q114 148 92 150L96 26'
              : 'M78 192Q119 102 142 28'
          "
        />
        <BraidedRope v-if="practice === 'passed'" d="M248 30Q283 31 293 32" :width="7" />
        <BraidedRope :width="7"
          :d="
            practice === 'retry'
              ? 'M293 30L346 142q36 17 0 17t-3-15'
              : 'M293 32Q303 195 350 195c60 0 17-43-12-14s48 27 31-3'
          "
        />
        <g class="load">
          <BraidedRope d="M146 27Q136 10 132 29L169 131" :width="7" />
          <BraidedRope d="M293 31q-3-23-13-3l-12 102" :width="7" />
          <path
            d="M161 128l14 54q48 12 85 0l12-54Z"
            fill="url(#wicker)"
            stroke="#5f3c1f"
            stroke-width="3"
          />
          <ellipse
            cx="216"
            cy="128"
            rx="57"
            ry="10"
            fill="#523319"
            stroke="#d5a262"
          />
        </g>
      </g>
    </svg>
    <template v-if="practice !== 'passed'">
      <button
        :disabled="busy"
        aria-label="绕左边的绳"
        @click="$emit('act', { type: 'qiJourney', action: 'entry:careful' })"
      />
      <button
        :disabled="busy"
        aria-label="绕右边的绳"
        @click="$emit('act', { type: 'qiJourney', action: 'entry:rush' })"
      />
    </template>
  </div>
</template>
<style scoped>
.rig {
  position: absolute;
  top: 19%;
  left: 45%;
  width: min(38%, 56vh);
  border-radius: 10px;
  border: 2px solid #bc9457;
  background:
    linear-gradient(#19251ed9, #293525ba),
    url(/art/initiation/tingsong-admission-court.webp) center bottom/cover;
  overflow: hidden;
  filter: drop-shadow(0 5px 4px #180a04a6);
}
svg {
  display: block;
  width: 100%;
}
.cord {
  stroke: #d6a561;
  stroke-width: 6;
  fill: none;
  stroke-linecap: round;
  filter: drop-shadow(1px 2px 1px #210f06);
}
.load {
  transform-origin: 216px 28px;
  transform: skewX(5deg);
  transition: transform 0.72s ease-out;
}
[data-state="retry"] .load {
  transform: skewX(12deg);
}
.load > :is(path, ellipse) {
  transform-origin: 216px 128px;
  transform: rotate(-5deg);
  transition: transform 0.72s ease-out;
}
[data-state="retry"] .load > :is(path, ellipse) {
  transform: rotate(-10deg);
}
[data-state="passed"] .load > :is(path, ellipse) {
  transform: none;
}
[data-state="retry"] .mark {
  stroke: white;
  stroke-width: 6;
}
[data-state="passed"] .load {
  transform: translateX(-45px);
}
.rig button {
  position: absolute;
  inset: 10% 62% 3% 11%;
  pointer-events: auto;
  background: transparent;
  border: 0;
  cursor: pointer;
  border-radius: 45%;
}
.rig button + button {
  inset: 10% 11% 3% 62%;
}
.rig button:is(:hover, :focus-visible) {
  background: #ffe8a52b;
  outline: 1px solid #ffecb0;
}
@media (prefers-reduced-motion: reduce) {
  .load, .load > :is(path, ellipse) {
    transition: none;
  }
}
</style>
