<script setup lang="ts">
import { finishedMirror, mirrorSense } from "../outer-sea/beacon/record";
import TideReading from "./TideReading.vue";
import { surveyReport } from "./outcomes";
import { formatStones } from "../economy";
import { computed } from "vue";
import { companionIntimacy } from "../companion-voice";
import type { State, Intent } from "../world";
import { deepSenseRequired, tideKnown, tideQuote } from "./index";
import { canJoinSuSurvey, suAgendaEncounter, suAgendaStatus } from "../friend-journey/agenda";
import ShoreInvitation from "../friend-journey/ShoreInvitation.vue";
import ShoreChart from "../friend-journey/ShoreChart.vue";
import { shoreChart } from "../friend-journey/shore-chart";
const props = defineProps<{ game: State; busy: boolean; chartAvailable?: boolean }>();
const emit = defineEmits<{ act: [intent: Intent]; chart: [] }>();

const shallow = computed(() => tideQuote(props.game, "careful"));
const deep = computed(() => tideQuote(props.game, "deep"));
const lastReading = computed(() => {
  const { finished } = props.game.tideSurvey;
  const entry = props.game.log.find(line => line.month === finished && line.kind === "major" &&
    /^(左岸苔阶|右岸石梁|你在浅廊采得|你辨清深处潮纹|你循旧潮路到侧廊|你以神识辨明回潮)/.test(line.text));
  return entry?.text ?? surveyReport(props.game.tideSurvey);
});
const alreadyExplored = computed(() => props.game.tideSurvey.edition === shallow.value.edition);
const sharedError = computed(() => shallow.value.error === deep.value.error ? shallow.value.error : "");
const encounter = computed(() => suAgendaEncounter(props.game));
const together = computed(() => canJoinSuSurvey(props.game));
const invitation = computed(() => ({
  spouse: "夫君，绳结还牢么？我量水线，你来辨潮，咱们走到哪儿算哪儿。",
  beloved: "绳头给你，我就放心往下量了。浅处贴壁，到了深处，得靠你辨潮纹。",
  ordinary: "我量水线，你定走多远。浅处贴壁，深处靠你辨潮纹。",
})[companionIntimacy(props.game)]);
const surveyStatus = computed(() => suAgendaStatus(props.game));
const chart = computed(() => encounter.value === "returned" && props.game.suAgenda
  ? shoreChart(props.game.suAgenda, props.game.friendJourney, props.game.month) : undefined);
const solo = computed(() => !together.value && encounter.value === "waiting" && !alreadyExplored.value);
</script>
<template>
  <section v-if="tideKnown(game)" aria-label="潮隙侧廊" class="tide-survey">
    <p v-if="together">苏婉宁将潮尺探入石缝：「{{ invitation }}」</p>
    <template v-else-if="encounter === 'waiting' && game.suAgenda">
      <p v-if="game.suAgenda.interruptedAt !== undefined">苏婉宁抚平湿页上的折痕：「上回量到这儿。余下那截，我再走一趟。」</p>
      <p v-else-if="game.suAgenda.reply?.answer === 'declined'">苏婉宁将绳头系回腰间：「信收到了。你忙你的，近壁这几笔我自己量。」</p>
      <p v-else-if="alreadyExplored">{{ surveyStatus }}。</p>
      <ShoreInvitation v-else :game="game" :busy="busy" :edition="game.suAgenda.edition" @act="emit('act', $event)" />
    </template>
    <p v-else-if="encounter === 'away'">湿石上搁着她的副图夹。守潮人指向刚露出的水线，她已沿近壁下去。</p>
    <ShoreChart v-else-if="chart" :key="game.month" :chart="chart" :busy="busy" />
    <p v-else-if="game.suAgenda && !game.suAgenda.result">{{ surveyStatus }}。</p>
    <button v-if="chartAvailable && (encounter === 'returned' || alreadyExplored)" type="button" :disabled="busy" @click="emit('chart')">到图台查看测记</button>
    <p v-if="game.tideSurvey.finding" class="survey-risk">{{ game.tideSurvey.finding === "pattern"
      ? "匣底潮纹 · 下次探潮若走逆流，辨潮神识另加 6。"
      : "泉底阵眼 · 下次探潮若走顺流，照水再省 2 中品。" }}</p>
    <p v-if="sharedError && !(chart && alreadyExplored)" class="availability">{{ sharedError }}</p>
    <template v-if="!alreadyExplored">
      <small>第{{ shallow.opens }}月退潮，第{{ shallow.closes }}月前返渡。<br />循绳或直接深入耗灵石{{ formatStones(shallow.cost.stones) }}、灵草{{ shallow.cost.herbs }}。</small>
      <p v-if="!sharedError && !encounter">绳钉顺着近壁的石阶排下去。过了深廊折角，两道水痕都往暗处收拢。</p>
      <div class="survey-choice">
        <button :disabled="busy || !!shallow.error" @click="emit('act', { type: 'tideSurvey', action: 'careful' })">
          {{ together ? "与苏婉宁核测浅廊" : solo ? "独自勘察浅廊" : "循旧绳勘察浅廊" }} · {{ shallow.months }}月
        </button>
        <small v-if="shallow.error && !sharedError">{{ shallow.error }}</small>
      </div>
      <div class="survey-choice">
        <button :disabled="busy || !!deep.error" @click="emit('act', { type: 'tideSurvey', action: 'deep' })">
          {{ together ? "与苏婉宁深入辨潮纹" : solo ? "独自深入辨潮纹" : "深入侧廊辨潮纹" }} · {{ deep.months }}月
        </button>
        <small class="survey-risk">辨不清深处回潮须折返，伤势 +1。</small>
        <small v-if="deep.error && !sharedError">{{ deep.error }}</small>
      </div>
      <TideReading v-if="!deep.error" :key="game.month" :game="game" :month="game.month" :sense="deep.effectiveSense"
        :gift="deep.gift" :mirror="finishedMirror(game) === 'glass' ? mirrorSense : 0" :threshold="deepSenseRequired" :months="deep.months" :busy="busy" :together="together"
        @travel="emit('act', { type: 'tideSurvey', action: 'deep', bank: $event })" />
      <details v-if="!sharedError" class="survey-estimate">
        <summary>查看神识与采获估算</summary>
        <small>不借潮力时，深廊神识{{ deepSenseRequired }}，现有{{ deep.effectiveSense }}。浅廊可采凝露灵草{{ shallow.materials }}；{{ deep.success ? `深廊可采凝露灵草${deep.materials}、玄铁料${deep.reward.iron}。` : `以现有神识走深廊会折返，只能带回灵草${deep.reward.herbs}。` }}</small>
      </details>
    </template>
    <details v-if="chart && alreadyExplored" class="survey-estimate">
      <summary>此行采获与下次退潮</summary>
      <p>{{ lastReading }}</p><small>{{ sharedError }}</small>
    </details>
    <p v-else-if="game.tideSurvey.edition" class="last">上回探潮 · 第{{ game.tideSurvey.finished }}月<br>{{ lastReading }}</p>
  </section>
</template>
<style scoped>
.tide-survey p { margin: 4px 0; line-height: 1.45; }
.tide-survey > :not(:first-child) { margin-top: 8px; }
.survey-choice button { padding-block: 6px; }
.survey-choice button small { margin-top: 1px; }
.survey-risk { color: #f5bd97; }
.availability { color: #f0d89e; }
.tide-survey .last { margin-top: 12px; color: #e8d5a1; }
button { min-height: 36px; }
</style>
