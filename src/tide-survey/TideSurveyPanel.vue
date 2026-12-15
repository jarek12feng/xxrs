<script setup lang="ts">
import { finishedMirror, mirrorSense } from "../outer-sea/beacon/record";
import TideReading from "./TideReading.vue";
import { resultText } from "./outcomes";
import { formatStones } from "../economy";
import { computed } from "vue";
import type { State, Intent } from "../world";
import { deepSenseRequired, tideKnown, tideQuote } from "./index";
import { canJoinSuSurvey, suAgendaEncounter, suAgendaShoreText, suAgendaStatus } from "../friend-journey/agenda";
const props = defineProps<{ game: State; busy: boolean; chartAvailable?: boolean }>();
const emit = defineEmits<{ act: [intent: Intent]; chart: [] }>();

const shallow = computed(() => tideQuote(props.game, "careful"));
const deep = computed(() => tideQuote(props.game, "deep"));
const lastReading = computed(() => {
  const { finished, outcome } = props.game.tideSurvey;
  const entry = props.game.log.find(line => line.month === finished && line.kind === "major" &&
    /^(左岸苔阶|右岸石梁)/.test(line.text));
  return entry?.text ?? resultText[outcome];
});
const alreadyExplored = computed(() => props.game.tideSurvey.edition === shallow.value.edition);
const sharedError = computed(() => shallow.value.error === deep.value.error ? shallow.value.error : "");
const encounter = computed(() => suAgendaEncounter(props.game));
const together = computed(() => canJoinSuSurvey(props.game));
const surveyStatus = computed(() => suAgendaStatus(props.game));
const surveyResult = computed(() => props.game.suAgenda?.result);
</script>
<template>
  <section v-if="tideKnown(game)" aria-label="潮隙侧廊" class="tide-survey">
    <p v-if="together">苏婉宁将潮尺探入石缝：「我量水线，你定走多远。浅处贴壁，深处靠你辨潮纹。」</p>
    <template v-else-if="encounter === 'waiting' && game.suAgenda">
      <p v-if="game.suAgenda.interruptedAt !== undefined">苏婉宁抚平湿页上的折痕：「上回量到这儿。余下那截，我再走一趟。」</p>
      <p v-else-if="game.suAgenda.reply?.answer === 'declined'">苏婉宁将绳头系回腰间：「信收到了。你忙你的，近壁这几笔我自己量。」</p>
      <p v-else-if="alreadyExplored">{{ surveyStatus }}。</p>
      <p v-else>苏婉宁拿指甲在潮尺上掐住一格：「要一道走，回我那封信。我给你留一股绳。」</p>
    </template>
    <p v-else-if="encounter === 'away'">湿石上搁着她的副图夹。守潮人指向刚露出的水线，她已沿近壁下去。</p>
    <div v-else-if="encounter === 'returned' && game.suAgenda && surveyResult" class="survey-record" role="status">
      <p>{{ suAgendaShoreText(game.suAgenda) }}</p>
      <small v-if="game.month === surveyResult.occurredAt">测页刚带回古渡，图台次月可查。</small>
    </div>
    <p v-else-if="game.suAgenda && !game.suAgenda.result">{{ surveyStatus }}。</p>
    <button v-if="chartAvailable && (encounter === 'returned' || alreadyExplored)" type="button" :disabled="busy" @click="emit('chart')">到图台查看测记</button>
    <p v-if="sharedError" class="availability">{{ sharedError }}</p>
    <template v-if="!alreadyExplored">
      <small>第{{ shallow.opens }}月退潮，第{{ shallow.closes }}月前返渡。<br />每趟耗灵石{{ formatStones(shallow.cost.stones) }}、灵草{{ shallow.cost.herbs }}。</small>
      <p v-if="!sharedError">绳钉顺着近壁的石阶排下去。过了深廊折角，两道水痕都往暗处收拢。</p>
      <div class="survey-choice">
        <button :disabled="busy || !!shallow.error" @click="emit('act', { type: 'tideSurvey', action: 'careful' })">
          {{ together ? "与苏婉宁核测浅廊" : "循旧绳勘察浅廊" }} · {{ shallow.months }}月
        </button>
        <small v-if="shallow.error && !sharedError">{{ shallow.error }}</small>
      </div>
      <div class="survey-choice">
        <button :disabled="busy || !!deep.error" @click="emit('act', { type: 'tideSurvey', action: 'deep' })">
          {{ together ? "与苏婉宁深入辨潮纹" : "深入侧廊辨潮纹" }} · {{ deep.months }}月
        </button>
        <small class="survey-risk">辨不清深处回潮须折返，伤势 +1。</small>
        <small v-if="deep.error && !sharedError">{{ deep.error }}</small>
      </div>
      <TideReading v-if="!deep.error" :key="game.month" :month="game.month" :sense="deep.effectiveSense"
        :mirror="finishedMirror(game) === 'glass' ? mirrorSense : 0" :threshold="deepSenseRequired" :months="deep.months" :busy="busy" :together="together"
        @travel="emit('act', { type: 'tideSurvey', action: 'deep', bank: $event })" />
      <details v-if="!sharedError" class="survey-estimate">
        <summary>查看神识与采获估算</summary>
        <small>不借潮力时，深廊神识{{ deepSenseRequired }}，现有{{ deep.effectiveSense }}。浅廊可采灵草{{ shallow.reward.herbs }}；{{ deep.success ? `深廊可采灵草${deep.reward.herbs}、玄铁料${deep.reward.iron}。` : `以现有神识走深廊会折返，只能带回灵草${deep.reward.herbs}。` }}</small>
      </details>
    </template>
    <p v-if="game.tideSurvey.edition" class="last">上回探潮 · 第{{ game.tideSurvey.finished }}月<br>{{ lastReading }}</p>
  </section>
</template>
<style scoped>
.tide-survey p { margin: 4px 0; line-height: 1.45; }
.tide-survey > :not(:first-child) { margin-top: 8px; }
.survey-choice button { padding-block: 6px; }
.survey-choice button small { margin-top: 1px; }
.survey-risk { color: #f5bd97; }
.availability { color: #f0d89e; }
.survey-record { color: #f1dfb3; }
.tide-survey .last { margin-top: 12px; color: #e8d5a1; }
button { min-height: 36px; }
</style>
