<script setup lang="ts">
import { computed } from "vue";
import type { State, Intent } from "../core";
import { techniques, techniqueCosts } from "../techniques";
import { trainingError } from "../growth";
import { canReviewMain } from "./first-breath";

const props = defineProps<{ game: State; busy: boolean }>();
const emit = defineEmits<{ train: [intent: Intent] }>();
const cost = techniqueCosts.train;
const main = computed(() => {
  const s = props.game, id = s.journey.main;
  if (!id || !canReviewMain(s) || trainingError(s, id)) return;
  return { id, name: techniques[id].name };
});
</script>

<template>
  <button v-if="main" type="button" class="train-at-mat" :disabled="busy"
    @click="emit('train', { type:'trainTechnique', technique:main.id })">
    就地研修{{ main.name }} · 入门 → 熟练
    <small>灵石 −{{ cost.stones }} · 灵草 −{{ cost.herbs }} · 不耗月</small>
  </button>
</template>
<style scoped>
.train-at-mat { color:#ffe3a2; background:#21473b; padding:6px 10px; border:1px solid #a49266; }
.train-at-mat small { display:block; color:#f2ead0; }
</style>
