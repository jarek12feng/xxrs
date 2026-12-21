<script setup lang="ts">
import { computed, ref, watch } from "vue";
import type { State, Intent } from "../world";
import { tideLetter } from "../progression/tide-letters";
import { formatLifeMonths } from "../progression/cultivation";
import { retreatPlan } from "../retreat";
import { actionError } from "../world";
const props = defineProps<{
  game: State;
  busy: boolean;
  receipt?: boolean;
  maximum?: number | null;
}>();
const emit = defineEmits<{ act: [action: Intent]; review: [] }>();
const row = computed(() => tideLetter(props.game));
const open = ref(false);
watch(
  () => props.game,
  () => (open.value = false),
);
const ahead = computed(() => {
  const r = row.value,
    s = props.game;
  if (!r || r.ready || props.receipt || actionError(s, "cultivate")) return;
  const plan = retreatPlan(s, "long", r.at, props.maximum ?? undefined);
  if (plan.target === r.at && plan.batchMonths > 0) return plan;
});
</script>
<template>
  <section
    v-if="row && (row.ready || ahead)"
    class="tide-letter"
    aria-label="水路消息"
  >
    <button
      v-if="row.ready"
      class="tide-open"
      :disabled="busy"
      :aria-expanded="open"
      @click="receipt ? emit('review') : (open = !open)"
    >
      {{ row.title }} ·
      {{ receipt ? "回静室查看" : open ? "收起" : "看渡口来讯"
      }}<small v-if="row.years">距上次 {{ row.years }} 年</small>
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
      {{ row.title }} · 修为 {{ row.at }} 时有消息
      <small
        >清修 {{ formatLifeMonths(ahead.batchMonths)
        }}{{ ahead.reachesTarget ? " 至来讯" : " · 先修一段" }}</small
      >
    </button>
    <div v-if="open && row.ready">
      <p>{{ row.scene }}</p>
      <button
        v-for="o in row.options"
        :key="o.choice"
        :class="'tide-' + o.choice"
        :disabled="busy || !!o.error"
        @click="
          emit('act', {
            type: 'tideLetter',
            stage: row.stage,
            form: row.form,
            choice: o.choice,
          })
        "
      >
        {{ o.label }}<small>{{ o.error || o.detail }}</small>
      </button>
      <small
        >只能择一。{{
          row.until
            ? "修为到 " + row.until + " 前可应下。"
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
