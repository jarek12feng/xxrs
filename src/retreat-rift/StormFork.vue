<script setup lang="ts">
import type { forkedStorm } from "./forked-storm";
defineProps<{ fork: NonNullable<ReturnType<typeof forkedStorm>> }>();
</script>

<template>
  <div class="fork" aria-hidden="true">
    <div
      v-for="(sign, i) in [fork.leftSign, fork.rightSign]"
      :key="sign"
      :class="{ lit: fork.right === !!i }"
    >
      <b>{{ sign }}</b>
      <svg viewBox="0 0 80 120" preserveAspectRatio="none">
        <path
          d="M37 0 53 28 30 33 60 63 39 66 48 81 34 86 40 108 M44 47 20 65 23 72 9 85"
        />
        <path
          v-if="fork.right === !!i"
          class="spark"
          d="m15 99 25 10 -9 -17 m27 -2 -18 19 30 -10 m-32 10 -28 6 m30 -6 23 8"
        />
      </svg>
    </div>
  </div>
</template>

<style scoped>
.fork {
  position: absolute;
  inset: 19% 40% 30%;
  display: flex;
  pointer-events: none;
}
.fork div {
  position: relative;
  flex: 1;
  text-align: center;
  color: #efe4ff;
}
.fork b {
  white-space: nowrap;
  font-size: clamp(13px, 1.1vw, 20px);
  background: #201b36df;
  padding: 4px 8px;
  border-radius: 4px;
}
svg {
  position: absolute;
  left: 0;
  top: 12%;
  width: 100%;
  height: 88%;
  stroke: #dbcaff;
  fill: none;
  stroke-width: 1.1;
  filter: drop-shadow(0 0 5px #927aff);
}
.lit svg {
  stroke: #fff1c4;
  filter: drop-shadow(0 0 5px #ff9226);
}
.spark {
  stroke-width: 3;
  stroke: #ffce74;
}
@media (prefers-reduced-motion: no-preference) {
  .lit svg {
    animation: flicker 1.6s ease-in-out infinite alternate;
  }
}
@keyframes flicker {
  to {
    filter: drop-shadow(0 0 10px #ff8911) brightness(1.4);
  }
}
</style>
