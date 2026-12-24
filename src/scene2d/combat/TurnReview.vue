<script setup lang="ts">
import { computed, ref } from "vue";
import { reviewStart, type ReviewedTurn } from "./turn-review";

const props = defineProps<{ steps: ReviewedTurn[]; highlight?: number; resumed: boolean }>();
const picked = ref<number>();
const index = computed(() => picked.value ?? reviewStart(props.steps, props.highlight));
const active = computed(() => props.steps[index.value]);
const rows = computed(() => {
  const step = active.value;
  if (!step) return [];
  return step.alternative ? [step, step.alternative] : [step];
});
</script>

<template>
  <section v-if="active" class="turn-review" aria-label="逐合复盘">
    <ol v-if="steps.length > 1" aria-label="实际出招顺序" class="turn-order">
      <li v-for="(step, i) in steps" :key="i">
        <button type="button" :aria-pressed="i === index" @click="picked = i">
          {{ i + 1 }} · {{ step.name }}{{ step.source ? " · " + step.source : "" }}
        </button>
      </li>
    </ol>
    <div class="turn-reading" aria-live="polite">
      <strong>{{ resumed ? '续战' : '' }}第 {{ index + 1 }} 合</strong>
      <span v-if="active.alternative"> · {{ active.art ? '与同向基础招对照' : '换招试算' }}，只看这一合</span>
      <span v-else-if="active.answered"> · 应对得当</span>
      <span v-else-if="active.answered === false"> · 未破来招</span>
      <div v-for="(row, i) in rows" :key="i" class="turn-line" :class="{ alternate: i }">
        <span class="turn-name">{{ i ? '若用' : '实战' }}「{{ row.name }}」{{ row.source ? " · " + row.source : "" }}</span>
        <span>削势 {{ row.damage }}</span><span>承伤 {{ row.incoming }}</span>
        <span v-if="row.healing">回气 {{ row.healing }}</span>
        <span v-if="row.herbs">耗草 {{ row.herbs }}</span>
        <span v-if="row.outcome === 'loss'" class="lost">本合落败</span>
        <span v-else-if="row.outcome === 'win'">本合取胜</span>
        <span v-else-if="row.remaining != null">余势 {{ row.remaining }}</span>
      </div>
    </div>
  </section>
</template>

<style scoped>
.turn-review { margin-block: 6px 10px; font-size: max(14px, .92em); line-height: 1.55; color: #f3e8d3; }
.turn-order {
  display: flex; gap: 5px; margin: 0; padding: 3px; list-style: none;
  overflow-x: auto; scrollbar-width: thin;
}
.turn-order li { flex: none; }
.turn-order button {
  display: block; background: #152d28; border: 1px solid #6f8475; color: #d2e3d7;
  font: inherit; min-height: 34px; width: auto; padding: 4px 9px; margin: 0; border-radius: 4px;
}
.turn-order button:hover, .turn-order button:focus-visible { border-color: #ffdf9b; }
.turn-order button[aria-pressed="true"] { color: #ffdf9b; border-color: #cfac62; background: #384837; }
.turn-reading { padding: 6px 9px; background: #081f1a99; }
.turn-reading strong { color: #ffdf9b; }
.turn-reading .lost { color: #ffbe9a; }
.turn-line { display: flex; flex-wrap: wrap; gap: 0 12px; margin-top: 4px; font-variant-numeric: tabular-nums; }
.turn-name { min-width: min(12em,100%); }
.turn-line span:not(.turn-name) { min-width: 5em; white-space: nowrap; }
.turn-line.alternate { color: #b7dfca; }
</style>
