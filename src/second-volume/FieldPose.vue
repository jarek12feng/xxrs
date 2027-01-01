<script setup lang="ts">
import SuChartFigure from "../nascent-journey/SuChartFigure.vue";
import { visitPoseFrames } from "../friend-journey/visit-poses";
import type { FieldMotion } from "./attire";

defineProps<{ motion: FieldMotion }>();
</script>

<template>
  <SuChartFigure class="survey" :pose="motion" :label="visitPoseFrames[motion].label" />
</template>

<style scoped>
.survey {
  display: block;
  width: 100%;
  height: 100%;
  transform-origin: bottom;
  transform: scale(-0.94, 0.94);
}
</style>
