<script setup lang="ts">
import { computed } from 'vue';
import windField from './golden-wind-field.svg?inline';
import FlightSpriteWarp from './FlightSpriteWarp.vue';

const props = defineProps<{ src: string; elapsed: number; strength: number }>();
const wind = computed(() => {
  const phase = props.elapsed * 2 * Math.PI / 2250;
  const gust = (delay: number) => props.strength *
    (0.78 * Math.sin(phase - delay) + 0.22 * Math.sin(phase * 1.65 - delay));
  const hair = gust(0);
  const sleeve = gust(0.56);
  const hem = gust(1.12);
  // Half intensity means zero displacement. Black areas of the field stay still.
  return `${hair * 0.18} ${sleeve * 0.23} ${hem * 0.32} 0 .5
          ${hair * 0.44} ${sleeve * 0.40} ${hem * 0.50} 0 .5
          0 0 0 0 0
          0 0 0 0 1`;
});
</script>

<template>
  <FlightSpriteWarp class="golden-wind" :src="src" :field="windField" :matrix="wind" :width="1024" :height="1536" />
</template>

<style scoped>
.golden-wind { width: 62%; height: 100%; margin-left: 18%; }
</style>
