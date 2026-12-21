<script setup lang="ts">
import { riskTiming, type RetreatRisk } from "./retreat-risks";
import { formatLifeMonths } from "../progression";
defineProps<{ risks: RetreatRisk[]; month: number; months: number }>();
defineEmits<{ letter: [id: string]; practice: []; proceed: []; cancel: [] }>();
</script>
<template>
  <div class="expiry">
    <p>
      这次要用 {{ formatLifeMonths(months) }}，到第
      {{ month + months }} 月再处理就迟了。
    </p>
    <section v-for="risk in risks" :key="risk.id">
      <strong>{{ riskTiming(month, risk.last, risk.practice) }}</strong>
      <p>{{ risk.warning }}</p>
      <button v-if="risk.practice" class="primary" @click="$emit('practice')">先看{{ risk.practice }}</button>
      <button v-else class="primary" @click="$emit('letter', risk.id)">
        {{ risk.id === "stone:ask" ? "先看温蘅的信" : "先看来信" }}
      </button>
    </section>
    <div>
      <button class="secondary" @click="$emit('cancel')">暂缓，另作安排</button>
      <button class="quiet" @click="$emit('proceed')">
        照常继续，接受误期
      </button>
    </div>
  </div>
</template>
<style scoped>
.expiry {
  line-height: 1.6;
}
.expiry section {
  border-left: 3px solid #bd985c;
  padding: 8px 14px;
  margin-bottom: 14px;
  background: #142e27;
  color: #fcf3d8;
}
.expiry strong {
  color: #f1cf8a;
}
.expiry p {
  margin: 0 0 10px;
}
.expiry div {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}
</style>
