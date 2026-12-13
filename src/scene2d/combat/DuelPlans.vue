<script setup lang="ts">
import { computed, ref } from "vue";
import type { loadPlans } from "./auto-preferences";

const book = defineModel<ReturnType<typeof loadPlans>>({ required: true });
defineProps<{ saved: boolean; heavy?: boolean }>();
const active = computed(() => book.value.slots[book.value.active]);
const expanded = ref(false);
const count = computed(() => Object.values(active.value.rules).filter(Boolean).length);
</script>

<template>
  <div class="plans">
    <b>方案</b>
    <select v-model="book.active" aria-label="斗法方案">
      <option v-for="(slot, index) in book.slots" :key="index" :value="index">
        {{ index + 1 }} · {{ slot.name.trim() || "未命名" }}
      </option>
    </select>
    <input v-model="active.name" maxlength="12" aria-label="方案名称" placeholder="为方案取名" />
    <small>{{ saved ? "本机自动保存" : "无法保存，仅本次有效" }}</small>
    <button aria-label="应变条件" :aria-expanded="expanded" @click="expanded = !expanded">
      应变条件 · {{ count }}/3 {{ expanded ? "▴" : "▾" }}
    </button>
  </div>
  <div v-if="expanded" class="rules">
    <label><input type="checkbox" v-model="active.rules.recover" aria-label="低气势回气" />自身气势 ≤ 30% 时回气</label>
    <label><input type="checkbox" v-model="active.rules.defend" aria-label="遇重击守势" />遇重击用守势</label>
    <label><input type="checkbox" v-model="active.rules.pursue" aria-label="低敌血追击" />对手气势 ≤ 30% 时追击</label>
    <small>优先按招序出招。临场应变时依次判断以上条件，均不适用时按策略出招。{{ heavy === undefined ? "本场未标明重击。" : "" }}</small>
  </div>
</template>

<style scoped>
.plans,.rules,label { display:flex; align-items:center; gap:10px; flex-wrap:wrap; }
.plans { margin-top:9px; }
b { color:#f5d394; }
small { font-size:.93em; color:#c6cbb9; }
.plans :is(select,input,button) {
  box-sizing:border-box; font:inherit; color:#f1e5c9; padding:6px 12px; background:#19382f;
  border:1px solid #a5905f90; min-height:34px; margin:0; border-radius:3px;
}
.plans input,.plans select { width:min(15em, 100%); }
.plans input { background:#0d221d; }
.plans input::placeholder { color:#bcc6b8; }
.plans button { margin-left:auto; color:#ffdf9f; cursor:pointer; }
.plans button[aria-expanded=true] { background:#4c482a; border-color:#e2c37f; }
.rules { background:#08191580; margin-top:7px; padding:9px 12px; gap:8px 25px; }
label, select { cursor:pointer; }
.rules input { margin:0; width:16px; height:16px; accent-color:#efcc88; }
@media(max-width:900px) { .plans input,.plans select { width:11em; } }
</style>
