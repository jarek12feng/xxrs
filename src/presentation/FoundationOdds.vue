<script setup lang="ts">
import type { breakthroughDetails } from "../core";

defineProps<{ odds: ReturnType<typeof breakthroughDetails>; pills: number }>();
</script>

<template>
  <section class="foundation-odds pill-option" :class="{ missing: !pills }" aria-label="筑基把握">
    <div class="pill-state">
      <strong>{{ pills ? "筑基丹已备齐" : "缺少筑基丹" }}</strong>
      <span v-if="pills">持有 {{ pills }} 枚，成败均消耗 1 枚</span>
      <span v-else>筑基必需一枚筑基丹，暂不能叩关</span>
    </div>
    <div class="estimate">
      <span>{{ pills ? "当前突破成功率" : "服丹后预计成功率" }}</span>
      <span class="probability">{{ odds.chance }}<small>%</small></span>
      <span class="basis">{{ pills ? "已计入筑基丹加成" : "按服用 1 枚估算" }}<template v-if="odds.chance === odds.maximum"> · 已达上限</template></span>
    </div>
  </section>
  <p class="odds-note muted">
    三段行功零紊乱保留{{ pills ? "当前" : "预计" }}把握，留下紊乱可能降低最终成功率。
  </p>
  <details class="odds-source">
    <summary>查看把握来源</summary>
    <div class="break-details">
      <span v-for="part in odds.parts" :key="part.label">
        {{ part.label }}<template v-if="!pills && part.label === '筑基丹'">（预计）</template> {{ part.value > 0 ? "+" : "" }}{{ part.value }}%
      </span>
      <span v-if="odds.strainPenalty">行功紊乱 −{{ odds.strainPenalty }}%</span>
      <strong>本次上限 {{ odds.maximum }}%</strong>
    </div>
  </details>
</template>

<style scoped>
.foundation-odds {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px 24px;
  margin: 10px 0 6px;
  padding: 12px 20px;
  border-left: 3px solid #9cceb1;
  font-size: var(--scene-panel-text);
}
.pill-state { flex: 1 1 235px; display: grid; }
.pill-state strong { color: #bfe7c9; font-size: 1.2em; }
.missing { border-color: #edbb83; }
.missing strong { color: #ffcf98; }
.estimate { display: grid; text-align: center; line-height: 1.4; }
.estimate .probability { margin: 0; font-size: 48px; line-height: 1.1; }
.missing .probability { font-size: 34px; }
.basis, .odds-note, .break-details { font-size: var(--scene-panel-detail); }
.basis { color: var(--read-muted); }
.odds-note { margin: 2px 0; }
.odds-source summary { cursor: pointer; line-height: 1.6; }
.break-details { display: flex; flex-wrap: wrap; gap: 2px 16px; margin: 6px 0; }
.break-details > * { white-space: nowrap; }
.break-details strong { color: var(--read-gold); }
@media (max-width: 640px) {
  .foundation-odds { justify-content: center; gap: 6px; text-align: center; }
  .pill-state { flex-basis: 100%; }
}
</style>
