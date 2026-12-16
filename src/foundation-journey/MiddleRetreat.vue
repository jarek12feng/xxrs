<script setup lang="ts">
import { computed, ref } from "vue";
import { estateChangedHands, nextEstate } from "./estate-shift";
import CommitmentTiming from "../correspondence/CommitmentTiming.vue";
import { cultivationProjection, formatLifeMonths, minorStageNames } from "../progression";
import { activityInterruption } from "../scene-activity";
import { preferredTravelMode, travelLocation, travelQuote } from "../wayfaring/rules";
import type { Intent, State } from "../world";
import { battlePreparationMonths, challenges, destinations, estateReliefHerbs, snowLanternTrainingCap } from "./content";
import SpringAppointmentNotice from "./SpringAppointmentNotice.vue";
import { firstTrialCultivation, springAppointments, type AppointmentSite } from "./spring-appointments";
import type { foundationMiddleRetreat } from "./middle-retreat";
import type { JourneyAction } from "./state";

const props = defineProps<{
  game: State;
  plan: NonNullable<ReturnType<typeof foundationMiddleRetreat>>;
  busy?: boolean;
}>();
const emit = defineEmits<{ act: [intent: Intent] }>();

const outingChoices = computed(() => (["estate", "snow"] as const)
  .filter(destination => !props.game.foundationJourney.won.includes(destination)));
const firstWinGain = computed(() => Math.max(0, ...outingChoices.value.map(site => firstTrialCultivation(props.game, site))));
const springNotice = computed(() => springAppointments(props.game));
function useNotice(action: JourneyAction) {
  emit("act", { type: "foundationJourney", action });
}
function showTravel(destination: AppointmentSite) {
  emit("act", { type: "foundationJourney", action: { kind: "travel", destination, mode: preferredTravelMode(props.game) } });
}
const comparing = ref(false);
const outings = computed(() => {
  const game = props.game;
  const mode = preferredTravelMode(game);
  return outingChoices.value
    .map(destination => {
      const trial = challenges[destination];
      const here = travelLocation(game) === destination && !game.wayfaring.trip;
      const quote = travelQuote(game, destination, mode);
      const elapsed = (here ? 0 : quote.remaining) + battlePreparationMonths;
      const cultivation = firstTrialCultivation(game, destination);
      const stonesMissing = Math.max(0, trial.cost - game.stones);
      const canCompare = (here ? !activityInterruption(game) : !quote.error) &&
        !stonesMissing && game.injury <= 2 && elapsed < props.plan.remainingMonths;
      const afterWin = canCompare ? cultivationProjection({
        ...game,
        age: game.age + elapsed,
        foundationJourney: { ...game.foundationJourney, cultivation: props.plan.current + cultivation },
      }, props.plan.target, 0).monthsToTarget : null;
      const timeToMiddle = afterWin === null ? null : elapsed + afterWin;
      const timeSaved = props.plan.monthsToTarget === null || timeToMiddle === null
        ? null : props.plan.monthsToTarget - timeToMiddle;
      const followup = destination === "estate"
        ? `可帮${estateChangedHands(game, game.month + elapsed) ? "许家药工和阙家掌柜" : "许芦和阙明棠"}查清药圃的旧账，交接后可得灵草 ${estateReliefHerbs}。`
        : `可带着季衡的门令和温蘅的诊页复查西门。${game.journey.known.includes("lantern") && game.growth.training.lantern >= snowLanternTrainingCap
          ? "照夜篇已通达，仍可查证旧事。" : "作证后可习得或研修照夜篇。"}`;
      return { destination, trial, here, quote, stonesMissing, timeToMiddle, timeSaved, followup };
    });
});
</script>

<template>
  <section class="middle-retreat" aria-label="筑基中期筹备">
    <strong>筑基中期 · {{ plan.current }} / {{ plan.target }}</strong>
    <p v-if="plan.monthsToTarget !== null">
      闭关 {{ formatLifeMonths(plan.batchMonths) }} · 修为 +{{ plan.batchGain }}<br />
      出关年龄 {{ formatLifeMonths(game.age + plan.batchMonths) }} · 余寿 {{ formatLifeMonths(plan.remainingMonths - plan.batchMonths) }}<br />
      无需灵石或丹药。
    </p>
    <p v-if="plan.stopsForStory">到要事发生的月份先收功。处理后可重新安排余下的修行。</p>
    <CommitmentTiming v-if="!plan.error" :game="game" :months="plan.batchMonths" />
    <button v-if="plan.monthsToTarget !== null"
      :disabled="busy || !!plan.error || plan.batchMonths <= 0"
      @click="emit('act', { type: 'advance', activity: 'cultivate', months: plan.batchMonths, until: 'foundationMiddle' })">
      {{ plan.stopsForStory ? '闭关至下一桩要事' : '闭关至筑基中期' }}
    </button>
    <p v-if="plan.error" role="status">{{ plan.error }}</p>
    <details v-if="springNotice">
      <summary>查看两地春约 · 同月择一</summary>
      <SpringAppointmentNotice :game="game" :busy="busy" @act="useNotice" @travel="showTravel" />
    </details>
    <details v-if="outingChoices.length" @toggle="comparing = ($event.currentTarget as HTMLDetailsElement).open">
      <summary>先出门历练<template v-if="firstWinGain"> · 首胜得 {{ firstWinGain }} 点筑基修为</template></summary>
      <template v-if="comparing">
      <p>入中期前，两地首胜与春约共享一次行功所得。两场各自的谢礼与后续照常。</p>
      <div v-for="outing in outings" :key="outing.destination" class="middle-outing">
        <strong>{{ outing.trial.name }}</strong>
        <p>阵势相当于筑基{{ minorStageNames[outing.trial.stage] }}。交锋需灵石 {{ outing.trial.cost }}、{{ formatLifeMonths(battlePreparationMonths) }}；首胜得灵石 {{ outing.trial.prize }}。</p>
        <p>{{ outing.followup }}</p>
        <p v-if="outing.stonesMissing">行囊还差灵石 {{ outing.stonesMissing }}。</p>
        <p v-else-if="game.injury > 2">先静养至伤势不超过 2 层，再入阵。</p>
        <p v-if="outing.timeToMiddle !== null">
          若首战取胜、途中顺利，约 {{ formatLifeMonths(outing.timeToMiddle) }} 可到中期<template v-if="outing.timeSaved !== null">{{
            outing.timeSaved === 0 ? '，与直接闭关用时相同' : `，比直接闭关${outing.timeSaved > 0 ? '少' : '多'} ${formatLifeMonths(Math.abs(outing.timeSaved))}`
          }}</template>。
        </p>
        <span v-if="outing.here">{{ game.foundationJourney.sides[outing.destination].step === 0
          ? (outing.destination === 'estate' ? `已到药庄。先找${estateChangedHands(game) ? nextEstate.worker : '许芦'}问问药圃的事。` : '已到雪线。先去碑脚查看旧令。')
          : (outing.destination === 'estate' ? '去育苗渠闸入阵。' : '去西门留引入阵。') }}</span>
        <template v-else>
          <button :disabled="busy || !!outing.quote.error"
            @click="emit('act', { type: 'foundationJourney', action: { kind: 'travel', destination: outing.destination, mode: outing.quote.mode } })">
            查看去{{ destinations[outing.destination].name }}的路{{ outing.quote.error ? '' : ` · ${formatLifeMonths(outing.quote.remaining)}` }}
          </button>
          <small v-if="outing.quote.error">{{ outing.quote.error }}</small>
        </template>
      </div>
      </template>
    </details>
  </section>
</template>

<style scoped>
.middle-retreat { display:grid; gap:8px; margin:0 0 16px; }
.middle-retreat p { margin:0; }
.middle-outing { display:grid; gap:5px; margin-top:10px; padding:8px 0; border-top:1px solid #b7aa7c55; }
.middle-retreat button { justify-self:start; }
.middle-retreat small { display:block; }
.middle-retreat summary:focus-visible, .middle-retreat button:focus-visible { outline:2px solid #ffe5a2; outline-offset:2px; }
</style>
