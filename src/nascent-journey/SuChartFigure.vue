<script setup lang="ts">
import { usePeerArt } from "../presentation/use-peer-art";
const outfit = usePeerArt();
import { suAttire } from "../presentation/su-attire";
import { computed, ref, useId } from "vue";
import { visitPoseAtlas, visitPoseFrames } from "../friend-journey/visit-poses";

const props = defineProps<{ pose:"unfold"|"trace"|"close"; label:string }>();
const dressed = computed(() => outfit("苏婉宁", "brush"));
const frame = computed(() => visitPoseFrames[props.pose]);
const atlasReady = ref(false);
const clip = useId();
</script>

<template>
  <svg class="chart-figure" :viewBox="`${frame.x} 0 440 724`" preserveAspectRatio="xMidYMax meet"
    role="img" :aria-label="label" focusable="false">
    <defs><clipPath :id="clip"><rect :x="frame.x" y="0" width="440" height="724"/></clipPath></defs>
    <image v-if="dressed || !atlasReady" :href="dressed ?? suAttire.tide" transform-origin="center" style="transform:scaleX(-1);transform-box:fill-box" :x="frame.x" width="440" height="724" preserveAspectRatio="xMidYMax meet"/>
    <image v-if="!dressed" :href="visitPoseAtlas" width="2172" height="724" :clip-path="`url(#${clip})`" @load="atlasReady=true" @error="atlasReady=false"/>
  </svg>
</template>
<style scoped>
.chart-figure {pointer-events:none;overflow:hidden;filter:drop-shadow(0 3px 2px #15281e70)}
</style>
