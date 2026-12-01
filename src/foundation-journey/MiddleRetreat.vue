<script setup lang="ts">
import { computed } from "vue";
import CommitmentTiming from "../correspondence/CommitmentTiming.vue";
import { formatLifeMonths } from "../progression";
import { preferredTravelMode, travelLocation, travelQuote } from "../wayfaring/rules";
import type { Intent, State } from "../world";
import { challenges, destinations, victoryCultivation } from "./content";
import type { foundationMiddleRetreat } from "./middle-retreat";

const props = defineProps<{
  game: State;
  plan: NonNullable<ReturnType<typeof foundationMiddleRetreat>>;
  busy?: boolean;
}>();
const emit = defineEmits<{ act: [intent: Intent] }>();

const outings = computed(() => {
  const mode = preferredTravelMode(props.game);
  return (["estate", "snow"] as const)
    .filter(destination => !props.game.foundationJourney.won.includes(destination))
    .map(destination => ({
      destination,
      name: destinations[destination].name,
      trial: challenges[destination].name,
      here: travelLocation(props.game) === destination,
      quote: travelQuote(props.game, destination, mode),
    }));
});
</script>

<template>
  <section class="middle-retreat" aria-label="筑基中期筹备">
    <strong>筑基中期 · {{ plan.current }} / {{ plan.target }}</strong>
    <p v-if="plan.monthsToTarget !== null">
      本次预计闭关 {{ formatLifeMonths(plan.batchMonths) }}，修为 +{{ plan.batchGain }}。
      出关年龄 {{ formatLifeMonths(game.age + plan.batchMonths) }}，余寿 {{ formatLifeMonths(plan.remainingMonths - plan.batchMonths) }}。
      行功无须另备灵石或丹药。
    </p>
    <p v-if="plan.stopsForStory">到要事发生的月份先收功。处理后可重新安排余下的修行。</p>
    <CommitmentTiming v-if="!plan.error" :game="game" :months="plan.batchMonths" />
    <button v-if="plan.monthsToTarget !== null"
      :disabled="busy || !!plan.error || plan.batchMonths <= 0"
      @click="emit('act', { type: 'advance', activity: 'cultivate', months: plan.batchMonths, until: 'foundationMiddle' })">
      {{ plan.stopsForStory ? '闭关至下一桩要事' : '闭关至筑基中期' }}
    </button>
    <p v-if="plan.error" role="status">{{ plan.error }}</p>
    <details v-if="outings.length">
      <summary>也可先出门历练</summary>
      <p>药庄护圃与雪线留引各有一场交锋，首胜得 {{ victoryCultivation }} 点筑基修为，可缩短此番闭关。中期后可在药庄、雪线、古道中择一路取材。</p>
      <div v-for="outing in outings" :key="outing.destination">
        <span v-if="outing.here">已到{{ outing.name }}，可在当地接触「{{ outing.trial }}」。</span>
        <button v-else :disabled="busy || !!outing.quote.error"
          @click="emit('act', { type: 'foundationJourney', action: { kind: 'travel', destination: outing.destination, mode: outing.quote.mode } })">
          {{ outing.name }} · 查看{{ outing.trial }}的路程{{ outing.quote.error ? '' : `（${formatLifeMonths(outing.quote.remaining)}）` }}
        </button>
        <small v-if="!outing.here && outing.quote.error">{{ outing.quote.error }}</small>
      </div>
    </details>
  </section>
</template>

<style scoped>
.middle-retreat { display:grid; gap:8px; margin:0 0 16px; }
.middle-retreat p { margin:0; }
.middle-retreat details > div { margin-top:6px; }
.middle-retreat button { justify-self:start; }
.middle-retreat small { display:block; }
</style>
