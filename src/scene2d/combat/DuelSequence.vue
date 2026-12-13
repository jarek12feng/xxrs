<script setup lang="ts">
import { computed, nextTick, ref } from 'vue';
import { maxSequence } from '../../combat/auto-plan';
import type { DuelPlan } from './auto-preferences';

const plan = defineModel<DuelPlan>({required:true});
defineProps<{ choices:{id:string;label:string}[]; missing:string[] }>();
const queue = ref<HTMLElement>();
const numerals = ['一','二','三','四','五','六','七','八','九','十','十一','十二','十三','十四','十五','十六','十七','十八'];
const length = computed(() => plan.value.opening.length);
async function append() {
  if (length.value >= maxSequence) return;
  plan.value.opening.push('');
  await nextTick();
  queue.value?.querySelector<HTMLSelectElement>('label:last-child select')?.focus();
}
function remove() {
  if (length.value <= 1) return;
  plan.value.opening.pop();
  if (plan.value.repeatFrom !== null && plan.value.repeatFrom >= length.value) plan.value.repeatFrom = null;
}
</script>

<template>
  <div class="sequence">
    <div class="sequence-tools">
      <b>招序</b>
      <span>{{ length }} / {{ maxSequence }}</span>
      <button type="button" :disabled="length >= maxSequence" @click="append">添一招</button>
      <button type="button" :disabled="length === 1" @click="remove">删末招</button>
      <label>循环
        <select v-model="plan.repeatFrom" aria-label="循环起点">
          <option :value="null">打完后临场应变</option>
          <option v-for="i in length" :key="i" :value="i-1">
            {{ i === length ? '重复第' + i + '招' : '重复第' + i + '至' + length + '招' }}
          </option>
        </select>
      </label>
    </div>
    <div ref="queue" class="opening">
      <label v-for="(_, i) in plan.opening" :key="i" :class="{ repeat: plan.repeatFrom !== null && i >= plan.repeatFrom }">
        <span>{{ i === plan.repeatFrom ? '↻' : '' }}{{ i + 1 }}</span>
        <select v-model="plan.opening[i]" :aria-label="'起手第' + numerals[i] + '招'">
          <option value="">临场应变</option>
          <option v-if="missing[i]" :value="plan.opening[i]" disabled>{{ missing[i] }} · 缺招</option>
          <option v-for="option in choices" :key="option.id" :value="option.id">{{ option.label }}</option>
        </select>
      </label>
    </div>
  </div>
</template>

<style scoped>
.sequence { margin-top:8px; padding-block:7px; border-block:1px solid #bea16f4d; }
.sequence-tools,label { display:flex; align-items:center; gap:7px; }
.sequence-tools { flex-wrap:wrap; color:#d1cbb4; }
.sequence-tools label { margin-left:auto; white-space:nowrap; }
.sequence-tools select { width:auto; }
b { color:#f5d394; }
.opening { display:grid; grid-template-columns:repeat(auto-fit,minmax(min(230px,100%),1fr)); gap:5px 10px; margin-top:6px; }
.opening label { min-width:0; }
.opening span { min-width:1.8em; text-align:right; font-variant-numeric:tabular-nums; }
select,button {
  box-sizing:border-box; min-width:0; border:1px solid #a5905f90; background:#19382f; color:#f1e5c9;
  font:inherit; border-radius:3px; min-height:32px; padding:4px 9px; cursor:pointer; margin:0;
}
button:disabled { opacity:.5; cursor:default; }
select:hover,button:enabled:hover { border-color:#f5d394; }
.opening select { flex:1; width:0; }
.repeat span { color:#ffe199; }
.repeat select { border-color:#c1a461; background:#293c2b; }
</style>
