<script setup lang="ts">
import { activityInterruption } from "./scene-activity";
import { formatLifeMonths } from "./progression";
import { computed } from "vue";
import { actionError, medicineError, type State, type Intent } from "./core";
import { growthComparison } from "./growth-feedback";
import GrowthPreview from "./GrowthPreview.vue";
const props = defineProps<{ game: State; busy: boolean; compact?: boolean; showDetails?: boolean }>();
const emit = defineEmits<{ act: [intent: Intent] }>();
const restError = computed(() => activityInterruption(props.game) || actionError(props.game, 'rest'));
const restMonths = computed(() => Math.min(12, props.game.injury));
const impact = computed(() =>
  growthComparison({ ...props.game, injury: 0 }, props.game),
);
</script>
<template>
  <section v-if="game.injury" class="injury-impact" :class="{ compact }" aria-label="伤势影响">
    <template v-if="!compact">
      <strong>伤势 {{ game.injury }} · 与无伤时相比</strong>
      <p v-for="line in impact" :key="line">{{ line }}</p>
      <GrowthPreview :game="game" :request="{ kind: 'rest' }" compact />
    </template>
    <button
      :disabled="busy || !!restError"
      @click="emit('act', { type: 'advance', activity: 'rest', months: 1 })"
    >
      静养一月 · 免费
    </button>
    <button v-if="game.injury > 1" :disabled="busy || !!restError" @click="emit('act', { type: 'advance', activity: 'rest', months: restMonths })">
      静养至痊愈 · 最多{{ formatLifeMonths(restMonths) }} · 免费
    </button>
    <small v-if="!compact">遇事或寿尽，提前停下；痊愈后不再消耗月份。</small>
    <small v-if="restError">{{ restError }}</small>
    <GrowthPreview v-if="!compact" :game="game" :request="{ kind: 'healing' }" compact />
    <button
      :disabled="busy || !!medicineError(game, 'healing', true)"
      @click="emit('act', { type: 'consume', medicine: 'healing' })"
    >
      服回春散 · {{ compact ? '不耗年月 · ' : '' }}持有 {{ game.growth.medicines.healing }}
    </button>
    <small v-if="medicineError(game, 'healing', true)">{{ medicineError(game, "healing", true) }}</small>
    <details v-if="showDetails">
      <summary>伤势影响与疗效</summary>
      <p v-for="line in impact" :key="line">{{ line }}</p>
      <small>痊愈、遇事或寿尽时，静养提前结束。</small>
      <GrowthPreview :game="game" :request="{ kind: 'rest' }" compact />
      <GrowthPreview :game="game" :request="{ kind: 'healing' }" compact />
    </details>
  </section>
</template>
<style scoped>
.injury-impact {
  margin: 1rem 0;
  padding: 0.8rem;
  border: 1px solid #ae886a;
  border-radius: 8px;
  text-align: left;
}
.injury-impact p {
  margin: 0.4rem 0;
}
.injury-impact small {
  display: block;
}
.injury-impact.compact {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin: 0;
  padding: 0;
  border: 0;
}
.injury-impact.compact small { flex-basis: 100%; }
.injury-impact.compact button { width: auto; }
.injury-impact details { flex-basis: 100%; }
.injury-impact summary { cursor: pointer; color: #dec28e; }
</style>
