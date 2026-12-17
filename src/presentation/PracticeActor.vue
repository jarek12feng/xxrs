<script setup lang="ts">
import { computed, ref, useId, watch } from 'vue';
import type { Activity } from '../core';
import CharacterSprite from './CharacterSprite.vue';
import { heroArt, type Pose } from './art';
import { practiceAtlas, practiceCell, practiceFacing, practiceBaseline } from './practice-motion';
const props = defineProps<{ activity: Activity; gender?: string | null; realm?: number; age?: number; frame: number | null; settled: boolean; pose: Pose; label: string }>();
const atlas = computed(() => practiceAtlas(props.activity, props.gender, props.realm, props.age));
const cell = computed(() => practiceCell(props.activity, props.frame, props.settled));
const x = computed(() => cell.value % 3 * 512);
const y = computed(() => Math.floor(cell.value / 3) * 512);
const groundY = computed(() => y.value + practiceBaseline(props.realm, cell.value, props.age) - 512);
const failed = ref(false);
const clip = useId();
watch(atlas, () => { failed.value = false; });
</script>
<template>
  <svg v-if="atlas && !failed" class="practice-actor" :data-cell="cell" :data-facing="practiceFacing" :viewBox="`${x} ${groundY} 512 512`" preserveAspectRatio="xMidYMax meet" role="img" :aria-label="label">
    <defs><clipPath :id="clip"><rect :x="x" :y="y" width="512" height="512" /></clipPath></defs>
    <image :href="atlas" width="1536" height="1024" :clip-path="`url(#${clip})`" @error="failed = true" />
  </svg>
  <CharacterSprite v-else :character="heroArt(gender, realm, age)" :pose="pose" :facing="practiceFacing" :label="label" />
</template>
<style scoped>
.practice-actor { display:block; width:100%; height:100%; overflow:hidden; filter:drop-shadow(0 3px 2px #15251d44); }
</style>
