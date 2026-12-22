<script setup lang="ts">
import RetreatShortcut from "../growth-continuity/RetreatShortcut.vue";
import { computed } from "vue";
import type { State, Intent } from "../world";
import { formatLifeMonths } from "../progression";
import { nascentGateAction } from "../nascent-journey/growth";
import { nascentJourneyQuote } from "../nascent-journey/rules";
import { arrayRetreat } from "../retreat";
import { formatStones } from "../economy";
import { nextRetreat } from "./next-retreat";

const props = defineProps<{ game: State; planned: number | null; longLimit?: number; busy: boolean }>();
const emit = defineEmits<{ act: [intent: Intent]; review: []; leave: [] }>();
const next = computed(() => nextRetreat(props.game, props.planned));
const array = computed(() => {
  const plan = next.value.plan;
  if (!plan || props.game.realm < 2) return;
  const q = arrayRetreat(props.game, "long", plan.target, plan.batchMonths);
  if (!q.deficit && q.plan.batchGain > plan.batchGain) return q;
});
const gate = computed(() => {
  const kind = props.game.realm === 3 && nascentGateAction(props.game);
  if (!kind || nascentJourneyQuote(props.game, kind).error) return;
  return {
    kind,
    label: {
      advanceMiddle: "合念收功 · 晋入元婴中期",
      advanceLate: "合域收功 · 晋入元婴后期",
      prepareUnity: "依小试定法 · 进入归一准备",
    }[kind],
  } as const;
});
const exit = computed(() => {
  if (props.game.realm !== 3) return "出关 · 回到行旅";
  const j = props.game.nascentJourney;
  if (j.growth.cultivation === 599) return "出关 · 寻访机缘";
  if (j.growth.cultivation === 1199) return "出关 · 查看试航水路";
  if (j.growth.cultivation === 2399 && j.fullWorks.phase === 3) return "出关 · 往工程现场归一";
  return "出关 · 查看天门与工程";
});
</script>

<template>
  <div class="resume-retreat">
    <p v-if="next.plan">
      出关年龄约 {{ formatLifeMonths(next.plan.exitAge) }}，余寿 {{ formatLifeMonths(next.plan.remainingAtExit) }}。{{
        next.reason
      }}。
    </p>
    <p v-else-if="next.stop && !gate">{{ next.stop }}</p>
    <div class="practice-again">
      <button
        v-if="next.plan"
        :disabled="busy"
        @click="emit('act', { type: 'advance', activity: 'cultivate', months: next.plan.batchMonths })"
      >
        续修至多 {{ formatLifeMonths(next.plan.batchMonths) }} · {{ game.realm === 3 ? "婴元" : "修为" }}
        {{ next.plan.current }} → {{ next.plan.current + next.plan.batchGain }}
      </button>
      <button
        v-else-if="gate"
        :disabled="busy"
        @click="emit('act', { type: 'nascentJourney', action: { kind: gate.kind } })"
      >
        {{ gate.label }}
      </button>
      <button v-else-if="next.stop" :disabled="busy" @click="emit('leave')">{{ exit }}</button>
      <button v-if="array" :disabled="busy"
        @click="emit('act', {type:'advance', activity:'cultivate', months:array.plan.batchMonths, spiritArray:true})">
        布阵续修 {{ formatLifeMonths(array.plan.batchMonths) }} · 至 {{ array.plan.current + array.plan.batchGain }} · 耗 {{ formatStones(array.total) }} 灵石
      </button>
      <RetreatShortcut v-if="next.plan" :game="game" :regular="next.plan.batchMonths" :long-limit="longLimit"
        :busy="busy" @act="emit('act', $event)" />
      <button :disabled="busy" @click="emit('review')">查看修行安排</button>
    </div>
  </div>
</template>
<style scoped>
.resume-retreat p {
  margin: 10px 0 0;
  font-size: 14px;
  line-height: 1.55;
  color: #e6d8b2;
}
.resume-retreat .practice-again {
  margin-top: 8px;
  gap: 6px;
}
.resume-retreat .practice-again button {
  padding: 8px 10px;
  line-height: 1.45;
}
</style>
