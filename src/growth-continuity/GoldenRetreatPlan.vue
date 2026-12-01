<script setup lang="ts">
import { computed } from "vue";
import { conclaveQuote } from "../conclave/rules";
import CommitmentTiming from "../correspondence/CommitmentTiming.vue";
import { formatStones } from "../economy";
import { formatLifeMonths } from "../progression";
import type { Intent, State } from "../world";
import { goldenRetreat, type GoldenRetreatGoal } from "./golden-retreat";

const props = defineProps<{ game: State; goal: GoldenRetreatGoal; busy?: boolean; nested?: boolean }>();
const emit = defineEmits<{ act: [intent: Intent] }>();
const plan = computed(() => goldenRetreat(props.game, props.goal));
const middleQuote = computed(() => props.goal === "goldenMiddle" && plan.value
  ? conclaveQuote(props.game, { kind: "mid" }) : null);
const meeting = computed(() => props.goal !== "nascentPreparation" ? plan.value?.opening : null);
const title = computed(() => props.goal === "goldenMiddle" ? "凝炼丹元前的修行"
  : props.goal === "conclaveMeeting" ? "修行与会期" : "叩关前积累丹元");
const actionLabel = computed(() => plan.value?.stopsForMeeting ? "修行至会期来信"
  : props.goal === "goldenMiddle" ? "闭关至 299 修为"
    : props.goal === "nascentPreparation" ? "闭关至 1200 丹元" : "候会期间修至 599");

function start() {
  if (!plan.value || props.busy || plan.value.error || !plan.value.batchMonths) return;
  emit("act", { type: "advance", activity: "cultivate", months: plan.value.batchMonths, until: props.goal });
}
</script>

<template>
  <section v-if="plan" class="golden-retreat-plan" :aria-label="title">
    <strong v-if="!nested">{{ title }} · {{ plan.current }} / {{ plan.target }}</strong>
    <p v-if="meeting != null && !nested">
      会谷第 {{ meeting }} 月开场。{{ meeting > game.month ? `距开场还有 ${formatLifeMonths(meeting - game.month)}。` : "开场后可赴会。错过正会可补试。" }}
    </p>
    <p v-if="middleQuote">修至 299 后可另行凝炼丹元，破境需 {{ formatLifeMonths(middleQuote.months) }}、灵石 {{ formatStones(middleQuote.stones) }}。</p>
    <p v-if="!plan.error">
      预计闭关 {{ formatLifeMonths(plan.batchMonths) }}，修为 +{{ plan.batchGain }}，出关余寿 {{ formatLifeMonths(plan.remainingMonths - plan.batchMonths) }}。
      {{ plan.stopsForMeeting ? "会期来信时收功。"
        : goal === 'conclaveMeeting' ? "先到修为上限会收功，余下年月可自行安排。"
          : goal === 'nascentPreparation' ? "本次安排为正式叩关留下年月。" : "" }}
    </p>
    <CommitmentTiming v-if="!plan.error" :game="game" :months="plan.batchMonths" />
    <button :disabled="busy || !!plan.error" @click="start">{{ actionLabel }}</button>
    <p v-if="plan.error" role="status">{{ plan.error }}</p>
  </section>
</template>

<style scoped>
.golden-retreat-plan { display: grid; gap: 7px; margin-block: 10px 14px; }
.golden-retreat-plan p { margin: 0; }
.golden-retreat-plan button { justify-self: start; }
</style>
