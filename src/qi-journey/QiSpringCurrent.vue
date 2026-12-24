<script setup lang="ts">
import { springRetryText } from './entry';
import { computed, onMounted, ref } from 'vue';
import type { State } from '../world';
import { springCord } from "./caravan";
import { flagStep } from "../arena/escort-flag";
import { qiSites } from './content';
import { springPaths, vaultPassages, passagePlan, type Passage } from './passage';
import { qiPower } from './rules';
import { springCrossingForecast, springReserve } from './battle-forecast';

const props = defineProps<{ game: State; busy: boolean; reading: string }>();
const emit = defineEmits<{ choose: [action: Passage | 'withdraw' | 'pluckByRoot'] }>();
const site = qiSites[0];
const section = ref<HTMLElement>();
const options = computed(() => {
  const maxVigor = qiPower(props.game).hp;
  const { journey, qiJourney } = props.game;
  const discoveries: Passage[] = springPaths.filter(action => {
    switch (action) {
      case 'mossStep': return qiJourney.traces?.includes("moss");
      case 'rootBridge': return !!qiJourney.shadows?.badger?.best;
      case 'baitSnake': return qiJourney.people.beastLesson;
      case 'cutWater': return journey.main === 'blade';
      case 'drawRoots': return journey.main === 'spring';
      case 'holdBreath': return journey.main === 'breath';
      case 'readEddy': return qiJourney.cultivation.middle;
    }
  });
  if (springCord(props.game)) discoveries.push('caravanCord');
  if (flagStep(props.game)) discoveries.push('escortStep');
  return [...discoveries, ...vaultPassages.filter(a => a !== 'meridian')].map(action => {
    const plan = passagePlan(props.game, action, maxVigor);
    const first = springCrossingForecast(props.game, plan);
    const reserve = first && springReserve(first.battle.hp, first.battle.maxHp ?? maxVigor);
    return { action, ...plan, displayCost: crossingCost(action, plan, first), first, reserve };
  });
});
const available = computed(() => options.value.filter(option => !option.error));
const unavailable = computed(() => options.value.filter(option => option.error));

onMounted(() => {
  if (window.matchMedia('(max-width: 900px)').matches)
    section.value?.closest('.narrative-inspector')?.scrollIntoView({ block: 'center', behavior: 'instant' });
});

function crossingCost(action: Passage, plan: ReturnType<typeof passagePlan>, first: ReturnType<typeof springCrossingForecast>) {
  if (first && (action === 'cutWater' || action === 'holdBreath' || action === 'drawRoots')) {
    const move = action === 'holdBreath' ? '气刃截袭' : action === 'cutWater' ? '横剑反击' : '守势挡袭';
    const lead = plan.lead ? '先削势 ' + plan.lead + '，不回气。' : plan.herbs ? '耗草 ' + plan.herbs + '，首合守势不再耗草。' : '';
    const risk = action === 'cutWater' ? '。追斩须接扫尾' : '';
    return lead + '首合' + move + '削势 ' + first.damage + (first.incoming ? '，承伤 ' + first.incoming : '，免伤') + risk;
  }
  if (action === 'cutWater') return plan.cost;
  if (action === 'mossStep') return '踏雾林石纹，绕到蟒背后出手';
  if (action === 'baitSnake') return `灵草 ${plan.herbs} 株，诱它撞向石沿`;
  if (action === 'rootBridge' || plan.braced || plan.discerned || action === 'drawRoots' || action === 'escortStep' || action === 'caravanCord') return plan.cost;
  if (plan.herbs) return `灵草 ${plan.herbs} 株`;
  if (plan.ward) return `护脉丹 ${plan.ward} 枚`;
  return plan.injury ? '不耗材，' + plan.cost : '不耗材';
}

function missing(action: Passage, plan: ReturnType<typeof passagePlan>) {
  if (action === 'herbs') return `灵草还差 ${plan.herbs - props.game.herbs} 株。`;
  if (action === 'ward') return '缺一枚护脉丹。';
  if (action === 'relic') return '入谷前须装配一阶以上归元灵瓶。';
  return plan.error;
}
import {useTraining} from "../scene2d/combat/training";
const training=useTraining();
</script>

<template>
  <section ref="section" class="spring-current" aria-label="淬脉泉逆流通行">
    <p>{{ reading }}过了这道回水便是{{ site.enemies[1].name }}。 <span class="current-vigor">剩余气势 <strong>{{ game.qiJourney.vigor }}</strong></span></p>
    <p v-if="game.qiJourney.cultivation.middle" class="eddy-tell"><template v-if="available.some(o => o.discerned)">水下的青影拐向浅滩。</template>石桥边，一尾石鱼背上冒着水珠。</p>
    <div class="current-choices">
      <details v-if="available.some(o => o.action === 'drawRoots')" class="quiet-harvest">
        <summary>长春诀 · 循根取草，不惊青蟒</summary>
        <p>细根已攀上石缝。此刻收手，能带回凝露草，但再无机会探泉底、取蟒蜕或领胜阵报酬。</p>
        <button type="button" :disabled="busy" @click="emit('choose', 'pluckByRoot')">耗灵草 1 株，只取凝露草回山</button>
      </details>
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
        <span>迎战气势 {{ option.vigor }}</span>
        <small v-if="option.first?.outcome === 'loss'" class="crossing-risk">首合有败退风险</small>
      </button>
    </div>
    <button class="current-retreat" type="button" :disabled="busy" @click="emit('choose', 'withdraw')">
      <strong>撤回山下</strong>
      <small>撤回不添伤，也不再耗月。已用补给不退。再入谷需一月、灵石 {{ site.fee }}。{{ springRetryText(game) }}</small>
    </button>
    <details v-if="training" class="crossing-preview">
      <summary>过水后的首合推演</summary>
      <ul>
        <li v-for="option in available" :key="option.action">
          <template v-if="option.first">
            <strong>{{ option.label }}</strong><template v-if="option.lead"> 先削势 {{ option.lead }}</template> ·
            <template v-if="option.discerned">浅滩抢攻削势 {{ option.first.damage }} · 承伤 {{ option.first.incoming }} · 自身余 {{ option.first.battle.hp }}</template>
            <template v-else-if="option.action === 'cutWater'">横剑拦扑 · 破绽反击免伤</template>
            <template v-else-if="option.action === 'drawRoots'">牵根挡袭 · 守势化劲免伤</template>
            <template v-else-if="option.action === 'holdBreath'">气刃截袭 · 削势 {{ option.first.damage }} · 承伤 {{ option.first.incoming }}</template>
            <template v-else>辨影试探</template>
            <b v-if="option.first.outcome === 'loss'" class="crossing-risk"><template v-if="!option.discerned"> · 承伤 {{ option.first.incoming }} · 自身余 {{ option.first.battle.hp }}</template> · 败退</b>
            <template v-else-if="!option.discerned"> · {{ option.reserve }}</template>
          </template>
        </li>
      </ul>
    </details>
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

.spring-current p { line-height: 1.4; margin:0; }
.current-vigor { color: #ead7a3; font-variant-numeric: tabular-nums; }
.eddy-tell { color: #b7e0d8; font-size: var(--scene-panel-detail, 14px); }
.current-choices { display: grid; gap: 4px; }

.spring-current .current-choice {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 0 8px;
  padding: 3px 8px;
  line-height:1.3;
}

.current-choice span {
  margin-inline-start: auto;
  color: #f1dca3;
  font-size: var(--scene-panel-detail, 14px);
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}
.spring-current .crossing-risk { color: #ffbd97; font-weight: bold; }

.spring-current .current-choice small { margin: 0; line-height: 1.3; }
@media (min-width: 901px) and (max-height: 820px) {
  .spring-current { gap: 4px; }
  .spring-current .current-choice { column-gap:6px; min-height:34px; font-size:15px; }
  .spring-current .current-choice :is(small,span) { font-size:13px; }
  .spring-current button.current-retreat { display:flex; align-items:center; gap:10px; padding:4px 8px; }
  .current-retreat strong { flex:none; }
  .spring-current .current-retreat small { margin:0; font-size:13px; line-height:1.35; }
}
.spring-current .current-retreat { padding-block: 5px; background: #20342b; }
.spring-current details { margin: 0; }
.spring-current summary { color: #d7c6a0; }
.spring-current .quiet-harvest { padding:5px 8px; border-left:2px solid #9ec691; background:#234c411f; }
.quiet-harvest summary { cursor:pointer; }
.quiet-harvest p { margin:4px 0; font-size:14px; }
.spring-current ul { margin: 6px 0 0; padding-inline-start: 1.3em; }
.spring-current li { font-size: var(--scene-panel-detail, 14px); line-height: 1.5; }
</style>
