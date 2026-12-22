<script setup lang="ts">
import RetreatShortcut from "../growth-continuity/RetreatShortcut.vue";
import { computed } from "vue";
import { actionError, type State, type Intent } from "../world";
import { retreatPlan } from "../retreat";
import { formatLifeMonths } from "../progression";
import { atFirstGate, firstBreathPlan } from "./first-breath";
import { retreatRisks, riskTiming } from "../correspondence/retreat-risks";

const props = defineProps<{ game: State; busy: boolean; shownLetter?: string }>();
const emit = defineEmits<{ act: [intent: Intent]; review: []; letter: [id: string]; practice: [] }>();
const next = computed(() => {
  const s = props.game;
  if (s.realm || s.status !== "alive" || s.pending || s.social.scene ||
      s.qiJourney.cultivation.work || actionError(s, "cultivate")) return;
  const first = firstBreathPlan(s);
  if (first) return first;
  if (!s.qiJourney.cultivation.middle) return;
  const plan = retreatPlan(s);
  if (plan.batchMonths && plan.batchGain > 0) {
    return { months: plan.batchMonths, gain: plan.batchGain, due: plan.stopsForStory };
  }
});
const risk = computed(() => next.value && retreatRisks(props.game, next.value.months)[0]);
function continuePractice() {
  if (!props.busy && next.value)
    emit("act", { type: "advance", activity: "cultivate", months: next.value.months });
}
</script>

<template>
  <p v-if="risk" class="expiry-note" role="status">
    <strong>续修将误期 · {{ riskTiming(game.month, risk.last, risk.practice) }}</strong>
    <br>{{ risk.warning }}
    <button v-if="risk.practice" :disabled="busy" @click="emit('practice')">查看机缘</button>
    <button v-else-if="risk.id !== shownLetter" :disabled="busy" @click="emit('letter', risk.id)">查看来信</button>
  </p>
  <div class="practice-again">
    <button v-if="next" :disabled="busy" @click="continuePractice">
      续修 {{ formatLifeMonths(next.months) }} · 修为 +{{ next.gain }}{{ next.due ? " · 逢约出关" : "" }}
    </button>
    <RetreatShortcut v-if="next" :game="game" :regular="next.months" :busy="busy" @act="emit('act', $event)" />
    <button :disabled="busy" @click="emit('review')">{{ atFirstGate(game) ? '查看小周天准备' : '查看修行安排' }}</button>
  </div>
</template>
<style scoped>
.expiry-note { margin: 8px 0 0; padding: 6px 10px; line-height: 1.5; color: #633219; background: #f8e8c3; border-left: 3px solid #975535; }
.expiry-note button { color: inherit; padding: 3px 6px; text-decoration: underline; border: none; background: transparent; }
</style>
