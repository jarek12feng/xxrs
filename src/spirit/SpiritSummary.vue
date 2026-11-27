<script setup lang="ts">
import { computed, ref, watch } from "vue";
import type { State, Intent } from "../core";
import { senseLimit, spiritReadiness, controlCapacity, maxControlCapacity } from "../spirit";
import { spiritQuote } from "./rules";
import { dailyMedicineQuote } from "../medicines";
import { medicineError } from "../growth";
const props = defineProps<{ game: State; busy: boolean; atWell?: boolean; hideSense?: boolean }>();
const emit = defineEmits<{ act: [intent: Intent] }>();
const readiness = computed(() => spiritReadiness(props.game));
const recover = computed(() => spiritQuote(props.game, { kind: "recover" }));
const recentResult = ref("");
watch(() => props.game.spirit.last, result => { recentResult.value = result; });

const training = computed(() => {
  const { manual, jade } = props.game.spirit;
  const options = [
    { kind: "study", label: "研修分念诀", found: manual === "found", gain: "神识上限 +6 · 神识 +3" },
    { kind: "refine", label: "炼化澄神玉髓", found: jade === "found", gain: "神识上限 +6 · 神识 +6" },
  ] as const;
  return options.filter(option => option.found).map(option => ({
    ...option,
    quote: spiritQuote(props.game, { kind: option.kind }),
  }));
});
</script>
<template>
  <section class="spirit-summary" aria-label="神识与炼神成果">
    <ul v-if="game.spirit.manual === 'learned' || (!atWell && game.spirit.jade === 'refined')" class="spirit-milestones">
      <li v-if="game.spirit.manual === 'learned'">
        <strong>分念诀已习得</strong><span>神识永久上限 +6</span>
      </li>
      <li v-if="!atWell && game.spirit.jade === 'refined'">
        <strong>澄神玉髓已炼化</strong><span>神识永久上限 +6</span>
      </li>
    </ul>
    <p v-if="recentResult" class="spirit-note" role="status">{{ recentResult }}</p>
    <dl class="spirit-stats">
      <div v-if="!hideSense"><dt>神识</dt><dd>{{ game.sense }} / {{ senseLimit(game.realm, game.spirit) }}</dd></div>
      <div v-if="!atWell"><dt>御器容量</dt><dd>{{ controlCapacity(game.sense) }}</dd></div>
      <div><dt>护神抗性</dt><dd>{{ readiness.resistance }}</dd></div>
      <div v-if="readiness.effectiveSense !== game.sense"><dt>有效神识</dt><dd>{{ readiness.effectiveSense }}</dd></div>
      <div v-if="game.spirit.trauma"><dt>识海创伤</dt><dd>{{ game.spirit.trauma }} / 3</dd></div>
    </dl>
    <p v-if="atWell && game.spirit.manual === 'found'" class="spirit-note">石台上的残篇记着两件事：听见落水，也听清自己的呼吸。</p>
    <p v-if="!atWell && game.realm === 1 && game.spirit.manual === 'none' && !game.foundationJourney.won.includes('application')" class="spirit-note">筑基中期前须研修分念诀。击退沉井石偶后，可在无名渡内室的回声阵取法。</p>
    <button v-for="option in training" :key="option.kind" :disabled="busy || !!option.quote.error" @click="emit('act', { type: 'spirit', action: { kind: option.kind } })">
      {{ option.label }}<small>{{ option.quote.months }} 个月 · {{ option.gain }}</small>
      <small v-if="option.quote.error">{{ option.quote.error }}</small>
    </button>
    <template v-if="game.spirit.trauma">
      <p class="spirit-note">识海创伤影响专御，御器容量仍按原神识计算。</p>
      <button :disabled="busy || !!recover.error" @click="emit('act', { type: 'spirit', action: { kind: 'recover' } })">
        免费调息<small>{{ recover.months }} 个月 · 识海创伤 −1</small>
        <small v-if="recover.error">{{ recover.error }}</small>
      </button>
      <button v-for="id in ['clarity','spirit'] as const" :key="id" :disabled="busy || !!medicineError(game, id, true, 'restore')" @click="emit('act', { type: 'consume', medicine: id, purpose: 'restore' })">
        {{ id === 'clarity' ? '清心丹' : '养神丹' }}疗复<small>识海创伤 −{{ dailyMedicineQuote(game, id, 'restore').restored }}</small>
        <small v-if="medicineError(game, id, true, 'restore')">{{ medicineError(game, id, true, 'restore') }}</small>
      </button>
    </template>
    <details v-if="!atWell" class="spirit-details">
      <summary>神识详情</summary>
      <dl class="spirit-stats">
        <div><dt>本境常规上限</dt><dd>{{ senseLimit(game.realm) }}</dd></div>
        <div><dt>御器容量上限</dt><dd>{{ maxControlCapacity }}</dd></div>
      </dl>
      <p v-if="game.spirit.manual === 'learned'" class="spirit-note">分念诀随身修行，不占主修或辅修槽。</p>
      <p v-if="game.realm === 2 && game.spirit.jade === 'none'" class="spirit-note">可循归潮深处的拓本，在古渡潮隙寻找澄神玉髓。</p>
    </details>
    <details v-if="game.spirit.last && !recentResult" class="spirit-details">
      <summary>最近炼神经过</summary>
      <p class="spirit-note">{{ game.spirit.last }}</p>
    </details>
  </section>
</template>
<style scoped>
.spirit-summary {display:grid;gap:12px;min-width:0;text-align:left;line-height:1.5;}
.spirit-milestones {display:grid;gap:5px;margin:0;padding:0;list-style:none;border-inline-start:2px solid #ab8e55;padding-inline-start:12px;}
.spirit-milestones li,.spirit-stats {display:flex;flex-wrap:wrap;align-items:baseline;gap:4px 16px;margin:0;}
.spirit-milestones span,.spirit-stats div {white-space:nowrap;}
.spirit-stats div {display:inline-flex;align-items:baseline;gap:6px;}
.spirit-stats dd {margin:0;font-variant-numeric:tabular-nums;font-weight:650;}
.spirit-summary .spirit-note {max-width:36em;margin:0;}
.spirit-details summary {cursor:pointer;width:fit-content;}
.spirit-details > :not(summary) {margin-top:6px;}
button {display:block;text-align:left;width:100%;margin:0;}
small {display:block;}
</style>
