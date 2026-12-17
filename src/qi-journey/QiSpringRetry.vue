<script setup lang="ts">
import { repeatSpringEntry } from "./spring-entry";
import { springRetryText, type SpringEntry } from './entry';
import { computed, ref, watch } from 'vue';
import type { Intent, State } from '../core';
import { monthlyGatherIncome, monthlyWorkIncome, preparationRates } from '../preparation-rates';
import { activityInterruption } from '../scene-activity';
import { actionError } from '../world';
import { qiSites } from './content';
import { qiEntryMedicineHerbs } from './entry';
import { passageHerbs } from './passage';
import type { SpringRetry } from './return-feedback';

const props = defineProps<{ game: State; busy: boolean; retry: SpringRetry }>();
const emit = defineEmits<{ act: [intent: Intent]; inspect: []; depart: [action: SpringEntry]; scout: [] }>();
const repeat = computed(() => repeatSpringEntry(props.game));
const activity = computed(() => props.game.injury ? 'rest' : props.retry.activity);
const blocked = computed(() => activityInterruption(props.game) ||
  (activity.value ? actionError(props.game, activity.value) : ''));
const progress = ref('');
const batch = computed(() => {
  if (activity.value !== "gather") return;
  const income = monthlyGatherIncome(props.game);
  const needed = (props.game.qiJourney.route === "medicine" ? qiEntryMedicineHerbs : 0) + passageHerbs;
  const months = Math.ceil((needed - props.game.herbs) / income);
  if (months > 1 && months <= 12) return { months, herbs: income * months };
});
watch(() => props.game, (after, before) => {
  const months = after.month - before.month;
  progress.value = months > 0 && !after.pending && after.status === "alive" ? [
    '已过 ' + months + ' 月',
    after.herbs !== before.herbs && '灵草 ' + before.herbs + ' → ' + after.herbs,
    after.stones !== before.stones && '灵石 ' + before.stones + ' → ' + after.stones,
    after.injury !== before.injury && '伤势 ' + before.injury + ' → ' + after.injury,
  ].filter(Boolean).join(' · ') : '';
});
function prepare(months = 1) {
  if (!activity.value || blocked.value || props.busy) return;
  emit('act', { type: 'advance', activity: activity.value, months });
}
</script>

<template>
  <section class="spring-retry" aria-label="返山整备">
    <div v-if="repeat">行装可照旧，也可换路再战岩獾。</div>
    <div v-else>修为与行前历练保留。{{ springRetryText(game) }}</div>
    <div v-if="!repeat">再入谷需一月、灵石 {{ qiSites[0].fee }}。{{ retry.hint }}</div>
    <div v-if="progress" role="status" class="progress">{{ progress }}</div>
    <div class="retry-actions">
      <button v-if="repeat" class="repeat" :disabled="busy || !!game.pending" @click="emit('depart', repeat.action)">
        循旧径出发 · {{ repeat.name }}<br>{{ repeat.fare }} · 到回水气势 {{ repeat.vigor }}
      </button>
      <button v-if="activity" :disabled="busy || !!blocked" @click="prepare()">
        <template v-if="activity === 'rest'">免费静养一月 · 伤势 −{{ preparationRates.healing }}</template>
        <template v-else-if="activity === 'work'">劳作一月 · 灵石 +{{ monthlyWorkIncome(game) }}</template>
        <template v-else>采药一月 · 灵草 +{{ monthlyGatherIncome(game) }}</template>
      </button>
      <button v-if="batch" :disabled="busy || !!blocked" @click="prepare(batch.months)">
        连采 {{ batch.months }} 月 · 灵草 +{{ batch.herbs }}
      </button>
      <button v-if="game.qiJourney.vigor && !game.qiJourney.people.beastLesson"
        :disabled="busy || !!game.pending" @click="emit('scout')">问许照岚 · 识兽护身</button>
      <button :disabled="busy || !!game.pending" @click="emit('inspect')">查看入谷办法</button>
    </div>
    <div v-if="blocked">{{ blocked }}</div>
  </section>
</template>

<style scoped>
.spring-retry { font-size: 14px; line-height: 1.55; }
.progress { color:#634319; font-weight:600; }
.retry-actions { display: flex; flex-wrap: wrap; gap: 5px; margin-top: 4px; }
.retry-actions button { background: #254836; color: #fff0ce; border: 1px solid #746445; font-size: 13px; cursor: pointer; }
.retry-actions .repeat { width:100%; line-height:1.5; color:#ffeaaf; padding:4px; }
.retry-actions button:disabled { opacity: .65; cursor: default; }
</style>
