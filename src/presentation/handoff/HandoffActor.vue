<script setup lang="ts">
import { computed, ref, useId, watch } from 'vue';
import { handoffContent, type HandoffFrame, type HandoffProfile } from './content';
const props = defineProps<{
  profile: HandoffProfile; frame: HandoffFrame | null; fallback: string; label: string;
  /** Explicit scene geometry. Mirror artwork only, never caption or UI. */
  facing: -1 | 1; fallbackFacing: -1 | 1;
}>();
const content = computed(() => handoffContent[props.profile]);
const ready = ref(false), failed = ref(false);
const clip = useId();
watch(() => props.profile, () => { ready.value = false; failed.value = false; });
const index = computed(() => props.frame?.profile === props.profile ? props.frame.index : 3);
const x = computed(() => content.value.offsets[index.value] ?? content.value.offsets[3]);
const inset = computed(() => content.value.clipLeft[index.value] ?? 0);
const description = computed(() => props.frame ? content.value.labels[index.value] : props.label);
</script>
<template>
  <div class="handoff-actor" :data-outfit="profile" :data-facing="facing" :data-phase="frame?.phase ?? 'idle'">
    <img v-if="!ready || failed" :src="fallback" :alt="label" :style="{transform:`scaleX(${facing === fallbackFacing ? 1 : -1})`}" />
    <svg v-show="ready && !failed" :viewBox="`${x} 0 ${content.cellWidth} ${content.height}`" preserveAspectRatio="xMidYMax meet" role="img" :aria-label="description" :style="{transform:`scaleX(${facing === content.facing ? 1 : -1})`}">
      <defs><clipPath :id="clip"><rect :x="x + inset" y="0" :width="content.cellWidth - inset" :height="content.height" /></clipPath></defs>
      <image :href="content.atlas" :width="content.width" :height="content.height" :clip-path="`url(#${clip})`" @load="ready=true" @error="failed=true" />
    </svg>
  </div>
</template>
<style scoped>
.handoff-actor{pointer-events:none;filter:drop-shadow(0 10px 8px #0008)}
.handoff-actor img,.handoff-actor svg{width:100%;height:100%;object-fit:contain;object-position:bottom;overflow:hidden;display:block}
</style>
