<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import type { State } from '../world';
import { firstSpringRetry, qiSites } from './content';
import { passageIds, passagePlan, type Passage } from './passage';
import { qiPower } from './rules';
import { springCrossingForecast } from './battle-forecast';

const props = defineProps<{ game: State; busy: boolean; reading: string }>();
const emit = defineEmits<{ choose: [action: Passage | 'withdraw'] }>();
const site = qiSites[0];
const section = ref<HTMLElement>();
const options = computed(() => {
  const maxVigor = qiPower(props.game).hp;
  return passageIds.filter(action => action !== 'meridian').map(action => {
    const plan = passagePlan(props.game, action, maxVigor);
    const displayCost = plan.herbs ? `灵草 ${plan.herbs} 株`
      : plan.ward ? `护脉丹 ${plan.ward} 枚`
      : plan.injury ? '不耗材，' + plan.cost : '不耗材';
    const first = springCrossingForecast(props.game, plan);
    return { action, ...plan, displayCost, first };
  });
});
const available = computed(() => options.value.filter(option => !option.error));
const unavailable = computed(() => options.value.filter(option => option.error));

onMounted(() => {
  if (window.matchMedia('(max-width: 900px)').matches)
    section.value?.closest('.narrative-inspector')?.scrollIntoView({ block: 'center', behavior: 'instant' });
});

function missing(action: Passage, plan: ReturnType<typeof passagePlan>) {
  if (action === 'herbs') return `灵草还差 ${plan.herbs - props.game.herbs} 株。`;
  if (action === 'ward') return '缺一枚护脉丹。';
  if (action === 'relic') return '入谷前须装配一阶以上归元灵瓶。';
  return plan.error;
}
</script>

<template>
  <section ref="section" class="spring-current" aria-label="淬脉泉逆流通行">
    <p>{{ reading }}过了这道回水便是{{ site.enemies[1].name }}。</p>
    <p class="current-vigor">剩余气势 <strong>{{ game.qiJourney.vigor }}</strong></p>
    <div class="current-choices">
      <button
        v-for="option in available"
        :key="option.action"
        type="button"
        class="current-choice"
        :disabled="busy"
        @click="emit('choose', option.action)"
      >
        <strong>{{ option.label }}</strong>
        <small>{{ option.displayCost }}</small>
        <span>迎战气势 {{ option.vigor }}<template v-if="option.first && option.first.outcome !== 'loss'"> · 辨影后余 {{ option.first.battle.hp }}</template></span>
        <small v-if="option.first?.outcome === 'loss'" class="crossing-risk">首合辨影也会败退</small>
      </button>
    </div>
    <button class="current-retreat" type="button" :disabled="busy" @click="emit('choose', 'withdraw')">
      <strong>撤回山下</strong>
      <small>撤回不添伤，也不再耗月。已用补给不退。再入谷需一月、灵石 {{ site.fee }}。{{ firstSpringRetry }}</small>
    </button>
    <details v-if="unavailable.length" class="current-shortages">
      <summary>缺哪些准备</summary>
      <ul>
        <li v-for="option in unavailable" :key="option.action">
          <strong>{{ option.label }}</strong> {{ missing(option.action, option) }}
        </li>
      </ul>
    </details>
  </section>
</template>

<style scoped>
.spring-current {
  display: grid;
  gap: 7px;
}

.spring-current p { line-height: 1.45; }
.current-vigor { color: #ead7a3; font-variant-numeric: tabular-nums; }
.current-choices { display: grid; gap: 5px; }

.spring-current .current-choice {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 0 8px;
  padding-block: 4px;
}

.current-choice span {
  margin-inline-start: auto;
  color: #f1dca3;
  font-size: var(--scene-panel-detail, 14px);
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}
.current-choice .crossing-risk { color: #ffbd97; font-weight: bold; }

.spring-current .current-choice small { margin: 0; }
.spring-current .current-retreat { padding-block: 5px; background: #20342b; }
.spring-current .current-shortages { margin: 0; }
.current-shortages summary { color: #d7c6a0; }
.current-shortages ul { margin: 6px 0 0; padding-inline-start: 1.3em; }
.current-shortages li { font-size: var(--scene-panel-detail, 14px); line-height: 1.5; }
</style>
