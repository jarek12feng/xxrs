<script setup lang="ts">
import { computed } from 'vue';
import type { State } from '../world';
import { formatStones, quoteSettlement, type ResourceAmounts } from '../economy';
import { herbBundle } from '../economy/prices';
import { refinementCost, refinementMethods, refinementStudy, type RefinementMethod } from './refinement';
import { qiQuote } from './rules';

const props = defineProps<{ game: State; busy: boolean; herbReceipt: string }>();
const emit = defineEmits<{
  refine: [method: RefinementMethod];
  inspectScales: [];
  buyHerbs: [];
  commission: [];
  prepare: [];
}>();
const names = { refine: '自行炼化', mentor: '请师门护脉', artisan: '请坊市匠师' };
const options = computed(() => refinementMethods.map(id => {
  const { settlement, error } = qiQuote(props.game, id);
  const { stones, herbs, contribution } = settlement.cost;
  const cost = [
    stones && formatStones(stones, 'speech'),
    herbs && `灵草 ${herbs} 株`,
    contribution && `贡献 ${contribution}`,
    id === 'refine' && `心得 ${refinementStudy}`,
    id === 'mentor' && '须已入门',
  ].filter(Boolean).join(' · ');
  return { id, name: names[id], cost, error };
}));
const purchase = computed(() => {
  const { herbs = 0, stones = 0 } = refinementCost('refine');
  const s = props.game;
  if (s.herbs >= herbs) return;
  const { cost, reward } = herbBundle;
  const { error } = quoteSettlement(s, cost, reward);
  const remaining = s.stones - cost.stones;
  return {
    error,
    detail: error || (remaining < stones
      ? `买后自炼还差 ${formatStones(stones - remaining, 'speech')}`
      : `买后余 ${formatStones(remaining, 'speech')}`),
  };
});
// The medicine choice includes two healing powders. The existing commission
// only accepts them once, and the player may still keep them for injuries.
const delivery = computed(() => {
  const s = props.game;
  if (s.qiJourney.people.scoutReward !== 'medicine' || !options.value.every(option => option.error)) return;
  const { error, months, settlement } = qiQuote(s, 'commission:healing');
  if (error) return;
  const { stones, contribution }: ResourceAmounts = settlement.reward;
  return { healing: settlement.cost.healing, months, stones, contribution };
});
</script>

<template>
  <section class="spring-refinement" aria-label="炼化凝露草">
    <p>凝露草 · 淬脉耗时一月，可提高修为上限。修为到 240 才入后期。</p>
    <p class="refinement-supplies">灵石 {{ formatStones(game.stones) }} · 灵草 {{ game.herbs }} 株 · 心得 {{ game.study }} · 贡献 {{ game.journey.contribution }}</p>
    <p v-if="herbReceipt" role="status">灵草{{ herbReceipt }}</p>
    <div class="refinement-methods">
      <button v-for="option in options" :key="option.id" type="button"
        :disabled="busy || !!option.error" @click="emit('refine', option.id)">
        <strong>{{ option.name }}</strong>
        <span>
          <small>{{ option.cost }}</small>
          <small v-if="option.error" class="shortfall">{{ option.error }}</small>
        </span>
      </button>
    </div>
    <div class="refinement-tools">
      <button v-if="game.qiJourney.people.scales" :disabled="busy || !!game.pending" type="button" @click="emit('inspectScales')">
        带蟒蜕去见许照岚
        <small>换灵石 {{ qiQuote(game, 'reward:scales-money').settlement.reward.stones }} 或药材 · {{ game.qiJourney.people.scout ? '一月' : '先相识再换物，各一月' }}</small>
      </button>
      <button v-if="purchase" :disabled="busy || !!game.pending || !!purchase.error" type="button" @click="emit('buyHerbs')">
        买灵草 {{ herbBundle.reward.herbs }} 株 · 灵石 {{ formatStones(herbBundle.cost.stones) }}
        <small>{{ purchase.detail }}</small>
      </button>
      <button v-if="delivery" type="button" :disabled="busy" @click="emit('commission')">
        交给季衡回春散 {{ delivery.healing }} 份
        <small>{{ delivery.months }} 月 · 灵石 +{{ delivery.stones }}<template v-if="delivery.contribution"> · 贡献 +{{ delivery.contribution }}</template> · 仅此一次</small>
      </button>
      <button v-if="options.every(option => option.error)" type="button" :disabled="busy" @click="emit('prepare')">回洞府筹备</button>
    </div>
  </section>
</template>

<style scoped>
.spring-refinement p { margin: 0 0 6px; line-height: 1.45; }
.refinement-supplies { color: #e4d3a9; }
.refinement-methods { display: grid; gap: 5px; }
.spring-refinement button { text-align: left; white-space: normal; padding: 6px 9px; }
.refinement-methods button { display: grid; grid-template-columns: 6em 1fr; gap: 8px; align-items: center; }
.spring-refinement .refinement-methods button:disabled { opacity: 1; background: #22352c; color: #d5d4c5; }
.spring-refinement small { display: block; margin-top: 0; }
.spring-refinement .shortfall { color: #ffcf9d; }
.refinement-tools { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 8px; }
.refinement-tools button { flex: 1 1 45%; }
@media (max-width: 800px) {
  .refinement-methods button { grid-template-columns: 1fr; gap: 2px; }
}
</style>
