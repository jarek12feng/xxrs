<script setup lang="ts">
import { computed } from 'vue';
import type { Intent, State } from '../core';
import { monthlyGatherIncome, monthlyWorkIncome, preparationRates } from '../preparation-rates';
import { activityInterruption } from '../scene-activity';
import { actionError } from '../world';
import { firstSpringRetry, qiSites } from './content';
import type { SpringRetry } from './return-feedback';

const props = defineProps<{ game: State; busy: boolean; retry: SpringRetry }>();
const emit = defineEmits<{ act: [intent: Intent]; inspect: [] }>();
const activity = computed(() => props.game.injury ? 'rest' : props.retry.activity);
const blocked = computed(() => activityInterruption(props.game) ||
  (activity.value ? actionError(props.game, activity.value) : ''));
function prepare() {
  if (!activity.value || blocked.value || props.busy) return;
  emit('act', { type: 'advance', activity: activity.value, months: 1 });
}
</script>

<template>
  <section class="spring-retry" aria-label="返山整备">
    <div>修为与行前历练保留。{{ firstSpringRetry }}</div>
    <div>再入谷需一月、灵石 {{ qiSites[0].fee }}。{{ retry.hint }}</div>
    <div class="retry-actions">
      <button v-if="activity" :disabled="busy || !!blocked" @click="prepare">
        <template v-if="activity === 'rest'">免费静养一月 · 伤势 −{{ preparationRates.healing }}</template>
        <template v-else-if="activity === 'work'">劳作一月 · 灵石 +{{ monthlyWorkIncome(game) }}</template>
        <template v-else>采药一月 · 灵草 +{{ monthlyGatherIncome(game) }}</template>
      </button>
      <button :disabled="busy || !!game.pending" @click="emit('inspect')">查看入谷办法</button>
    </div>
    <div v-if="blocked">{{ blocked }}</div>
  </section>
</template>

<style scoped>
.spring-retry { font-size: 14px; line-height: 1.55; }
.retry-actions { display: flex; flex-wrap: wrap; gap: 5px; margin-top: 4px; }
.retry-actions button { background: #254836; color: #fff0ce; border: 1px solid #746445; font-size: 13px; cursor: pointer; }
.retry-actions button:disabled { opacity: .65; cursor: default; }
</style>
