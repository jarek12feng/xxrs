<script setup lang="ts">
import { computed } from 'vue';
import type { State } from '../world';
import { formatStones } from '../economy';
import { qiQuote } from './rules';

const props = defineProps<{ game: State; busy: boolean }>();
const emit = defineEmits<{
  refine: [method: 'refine' | 'mentor' | 'artisan'];
  prepare: [];
}>();
const methods = [
  { id: 'refine', name: '自行炼化', requirement: '心得 2' },
  { id: 'mentor', name: '请师门护脉', requirement: '须已入门' },
  { id: 'artisan', name: '请坊市匠师', requirement: '' },
] as const;

const options = computed(() => methods.map(method => {
  const quote = qiQuote(props.game, method.id);
  const { stones, herbs, contribution } = quote.settlement.cost;
  const cost = [
    stones && formatStones(stones, 'speech'),
    herbs && `灵草 ${herbs} 株`,
    contribution && `贡献 ${contribution}`,
    method.requirement,
  ].filter(Boolean).join(' · ');
  const shortfall = (stones ?? 0) - props.game.stones;
  const reason = quote.error.startsWith('需要灵石') && shortfall > 0
    ? `还差 ${formatStones(shortfall, 'speech')}，可回洞府劳作。`
    : quote.error;
  return { ...method, cost, reason };
}));
</script>

<template>
  <section class="spring-refinement" aria-label="炼化凝露草">
    <p>凝露草已带回。择一法炼化，耗时一月，打通后期瓶颈。</p>
    <p class="refinement-supplies">现有 {{ formatStones(game.stones, 'speech') }}、灵草 {{ game.herbs }} 株、心得 {{ game.study }}。</p>
    <div class="refinement-methods">
      <button v-for="option in options" :key="option.id" type="button"
        :disabled="busy || !!option.reason" @click="emit('refine', option.id)">
        <strong>{{ option.name }}</strong>
        <small>{{ option.cost }}</small>
        <small v-if="option.reason">{{ option.reason }}</small>
      </button>
    </div>
    <button v-if="options.every(option => option.reason)" type="button" class="refinement-return"
      :disabled="busy" @click="emit('prepare')">回洞府筹备</button>
  </section>
</template>

<style scoped>
.spring-refinement p { margin: 0 0 6px; line-height: 1.45; }
.refinement-supplies { color: #e4d3a9; }
.refinement-methods { display: grid; gap: 5px; }
.refinement-methods button { text-align: left; }
.spring-refinement .refinement-methods button:disabled { opacity: 1; background: #22352c; color: #d5d4c5; }
.refinement-methods small { display: block; }
.refinement-return { margin-top: 7px; }
</style>
