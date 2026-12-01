<script setup lang="ts">
import { computed } from "vue";
import CommitmentTiming from "../correspondence/CommitmentTiming.vue";
import { formatStones } from "../economy";
import { formatLifeMonths } from "../progression";
import type { Intent, State } from "../world";
import { foundationSteadyOptions } from "./late-preparation";
import type { foundationRetreat } from "./middle-retreat";

const props = defineProps<{ game: State; plan: ReturnType<typeof foundationRetreat>; busy?: boolean }>();
const emit = defineEmits<{ act: [intent: Intent] }>();
const options = computed(() => foundationSteadyOptions(props.game));

function start() {
  if (!props.plan?.batchMonths || props.plan.error || props.busy) return;
  emit("act", { type: "advance", activity: "cultivate", months: props.plan.batchMonths, until: "foundationLate" });
}
</script>

<template>
  <section v-if="plan || options.length" class="late-preparation" aria-label="照玄归来与稳脉">
    <template v-if="plan">
      <strong>照玄归来 · 筑基后期 {{ plan.current }} / {{ plan.target }}</strong>
      <p v-if="!plan.error">闭关 {{ formatLifeMonths(plan.batchMonths) }} · 修为 +{{ plan.batchGain }} · 出关余寿 {{ formatLifeMonths(plan.remainingMonths - plan.batchMonths) }}。无需灵石或丹药。</p>
      <CommitmentTiming v-if="!plan.error" :game="game" :months="plan.batchMonths" />
      <button :disabled="busy || !!plan.error || !plan.batchMonths" @click="start">
        {{ plan.stopsForStory ? "闭关至下一桩要事" : "闭关至筑基后期" }}
      </button>
      <p v-if="plan.error" role="status">{{ plan.error }}</p>
    </template>
    <strong v-else>筑基后期 · 学会稳脉</strong>
    <details v-if="options.length" :key="plan ? 'after-retreat' : 'steady-now'" :open="!plan">
      <summary>{{ plan ? "出关后可择一路学稳脉" : "查看稳脉去路" }}</summary>
      <div v-for="option in options" :key="option.method" class="steady-option">
        <strong>{{ option.label }}{{ option.chosen ? " · 学法已备" : "" }}</strong>
        <p><template v-if="option.canQuoteTravel">{{ option.chosen ? "余下" : "含路程及首次调息" }} {{ formatLifeMonths(option.months) }} · </template>灵石 {{ formatStones(option.stones) }}<template v-if="option.herbs"> · 灵草 {{ option.herbs }}</template></p>
        <button v-if="option.next" :disabled="busy || !!option.next.error"
          @click="emit('act', { type: 'foundationJourney', action: option.next.action })">
          {{ option.next.label }}<template v-if="option.travelMonths"> · {{ formatLifeMonths(option.travelMonths) }}</template>
        </button>
        <p v-if="option.next?.error" role="status">{{ option.next.error }}</p>
      </div>
      <p v-if="options.length > 1">也可在云外古道接应时向程砚请教。稳脉后修至 500，可贯通周天。</p>
    </details>
  </section>
</template>

<style scoped>
.late-preparation { display: grid; gap: 7px; margin-bottom: 12px; }
.late-preparation p { margin: 0; }
.late-preparation button { justify-self: start; }
.steady-option { display: grid; gap: 4px; padding-block: 6px; }
</style>
