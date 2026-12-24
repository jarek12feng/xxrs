<script setup lang="ts">
import TideVisit from "./TideVisit.vue";
import { echoTiming } from "../progression/echo-record";
import { computed, ref, watch } from "vue";
import type { State, Intent } from "../world";
import { echoPractice } from "../progression/echo-practice";
import { tideLetter } from "../progression/tide-letters";
import { formatLifeMonths } from "../progression/cultivation";
import { nextRetreat } from "../growth-continuity/next-retreat";
import { retreatPlan } from "../retreat";
import { actionError } from "../world";
const props = defineProps<{
  game: State;
  busy: boolean;
  receipt?: boolean;
  maximum?: number | null;
}>();
const emit = defineEmits<{ act: [action: Intent] }>();
const row = computed(() => {
  const s = props.game;
  if (s.realm === 3) {
    const q = echoPractice(s);
    if (!q) return;
    return {
      ...q,
      echo: true as const,
      options: q.options.map((o) => ({
        ...o,
        detail: o.text,
        act: { type: "echoPractice", choice: o.choice } as const,
      })),
    };
  }
  const q = tideLetter(s);
  if (!q) return;
  return { ...q, echo: false as const };
});
const open = ref(false);
const confirmWork = ref(false);
function accept(intent: Intent) {
  // Leave the visit before a competing appointment can request confirmation.
  if (props.busy || !open.value) return;
  open.value = false;
  emit("act", intent);
}
watch(
  () => props.game,
  () => {
    open.value = false;
    confirmWork.value = false;
  },
);
const closing = computed(() => {
  const r = row.value;
  if (!r?.ready || !r.until || !props.maximum) return false;
  const plan = nextRetreat(props.game, props.maximum).plan;
  return plan && plan.current + plan.batchGain >= r.until;
});
const ahead = computed(() => {
  const r = row.value,
    s = props.game;
  if (!r || r.ready || actionError(s, "cultivate")) return;
  const limit = props.receipt
    ? nextRetreat(s, props.maximum ?? null).plan?.batchMonths
    : props.maximum;
  if (props.receipt && !limit) return;
  const plan = retreatPlan(s, "long", r.at, limit ?? undefined);
  if (props.receipt && (!plan.reachesTarget || plan.batchMonths >= limit!))
    return;
  if (plan.target === r.at && plan.batchMonths > 0) return plan;
});
</script>
<template>
  <section
    v-if="row && (row.ready || ahead)"
    class="tide-letter"
    :aria-label="row.echo ? '两岸传音' : '水路消息'"
  >
    <button
      v-if="row.ready"
      class="tide-open"
      :disabled="busy"
      :aria-expanded="open"
      @click="open = !open"
    >
      {{ row.title }} ·
      {{ open ? "收起" : row.echo ? "听两岸传音" : "看渡口来讯"
      }}<small v-if="closing">照原计划清修将错过</small
      ><small v-else-if="row.years">距上次 {{ row.years }} 年</small>
    </button>
    <button
      v-else-if="ahead"
      class="tide-wait"
      :disabled="busy"
      @click="
        emit('act', {
          type: 'advance',
          activity: 'cultivate',
          months: ahead.batchMonths,
        })
      "
    >
      {{ row.title }} · {{ row.echo ? "婴元" : "修为" }} {{ row.at }} 时有消息
      <small
        >清修 {{ formatLifeMonths(ahead.batchMonths)
        }}{{ ahead.reachesTarget ? " 至来讯" : " · 先修一段" }}</small
      >
    </button>
    <TideVisit
      v-if="open && row.ready && !row.echo"
      :game="game"
      :visit="row"
      :busy="busy"
      @close="open = false"
      @act="accept"
    />
    <div v-else-if="open && row.ready && row.echo">
      <p>{{ row.scene }}</p>
      <button
        v-for="o in row.options"
        :key="o.choice"
        :class="'tide-' + o.choice"
        :disabled="busy || !!o.error"
        @click="emit('act', o.act)"
      >
        {{ o.label
        }}<small>{{ o.detail }}{{ o.error ? " · " + o.error : "" }}</small>
      </button>

      <button
        v-if="row.work"
        class="echo-work"
        :disabled="
          busy ||
          game.limit - game.age <= row.work + row.months ||
          !!actionError(game, 'work')
        "
        @click="
          confirmWork
            ? emit('act', {
                type: 'advance',
                activity: 'work',
                months: row.work,
              })
            : (confirmWork = true)
        "
      >
        {{ confirmWork ? "确认承接阵务" : "筹温养灵石" }} ·
        {{ formatLifeMonths(row.work) }} <small>只筹资，仍需再选温养</small>
      </button>
      <p v-if="row.clash">旧闸约期不足，若要保留接应，请先去续守。</p>
      <small
        ><template v-if="!row.prior"
          >用去本阶段阵图，不能再卖图或合阵。归一后须做完全域工程，在婴元
          {{ echoTiming.reply.at }} 至
          {{ echoTiming.reply.until - 1 }} 时听回音。</template
        >只能择一。{{
          row.until
            ? "婴元到 " + row.until + " 前可应下。"
            : "破境后便不能回头。"
        }}
        行程占用年月，约期照常计算。</small
      >
    </div>
  </section>
</template>
<style scoped>
.tide-letter {
  margin-bottom: 6px;
  color: #efddb6;
  line-height: 1.45;
}
.tide-letter button {
  display: flex;
  align-items: baseline;
  flex-wrap: wrap;
  gap: 4px 12px;
  width: 100%;
  padding: 6px 10px;
  justify-content: space-between;
  color: #fce5ab;
  background: #273f3b;
  border: 1px solid #947d4b;
  text-align: left;
}
.tide-letter button:hover:enabled {
  background: #365448;
}
.tide-letter small {
  font-size: 13px;
  color: #c0dbcb;
}
.tide-letter div {
  padding: 6px 10px;
  background: #162a26;
}
.tide-letter p {
  margin: 2px 0 7px;
}
.tide-letter div button {
  margin-bottom: 6px;
}
</style>
