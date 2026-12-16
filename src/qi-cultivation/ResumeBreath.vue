<script setup lang="ts">
import { computed } from "vue";
import { actionError, type State, type Intent } from "../world";
import { retreatPlan } from "../retreat";
import { formatLifeMonths } from "../progression";
import { atFirstGate, firstBreathPlan } from "./first-breath";

const props = defineProps<{ game: State; busy: boolean }>();
const emit = defineEmits<{ act: [intent: Intent]; review: [] }>();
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
function continuePractice() {
  if (!props.busy && next.value)
    emit("act", { type: "advance", activity: "cultivate", months: next.value.months });
}
</script>

<template>
  <div class="practice-again">
    <button v-if="next" :disabled="busy" @click="continuePractice">
      续修 {{ formatLifeMonths(next.months) }} · 修为 +{{ next.gain }}{{ next.due ? " · 逢约出关" : "" }}
    </button>
    <button :disabled="busy" @click="emit('review')">{{ atFirstGate(game) ? '查看小周天准备' : '查看修行安排' }}</button>
  </div>
</template>
