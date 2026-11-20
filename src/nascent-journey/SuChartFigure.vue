<script setup lang="ts">
import { computed } from "vue";
import { visitPoseAtlas, visitPoseFrames } from "../friend-journey/visit-poses";

const props = defineProps<{ pose:"unfold"|"trace"|"close"; label:string }>();
const frame = computed(() => visitPoseFrames[props.pose]);
</script>

<template>
  <svg class="chart-figure" :viewBox="`${frame.x} 0 440 724`" preserveAspectRatio="xMidYMax meet"
    role="img" :aria-label="label" focusable="false">
    <image :href="visitPoseAtlas" width="2172" height="724"/>
  </svg>
</template>
<style scoped>
.chart-figure {pointer-events:none;overflow:hidden;filter:drop-shadow(0 3px 2px #15281e70)}
</style>
