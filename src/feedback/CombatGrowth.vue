<script setup lang="ts">
import type { CombatGrowth } from "./combat-growth";

defineProps<{ sample: CombatGrowth; compact?: boolean }>();
</script>

<template>
  <span :class="compact ? 'practice-preview' : 'practice-gain'" role="group" aria-label="试招前后对照">
    <span v-for="(trial, index) in [sample, ...(sample.other ?? [])]" :key="trial.move" class="practice-numbers">
      <span v-if="trial.rows.length">{{ index === 0 ? "应招试演 · " : "" }}{{ trial.move }}</span>
      <span v-for="row in trial.rows" :key="row.label" :data-good="row.good">
        {{ row.label }} <b>{{ row.after > row.before ? "+" : "−" }}{{ Math.abs(row.after - row.before) }}</b>
        <template v-if="!compact && index === 0">
          <span class="practice-range">{{ row.before }} → {{ row.after }}</span>
          <i aria-hidden="true"><em :style="{ width: Math.min(row.before, row.after) / Math.max(row.before, row.after) * 100 + '%' }" /></i>
        </template>
      </span>
    </span>
    <span v-if="sample.gained.length || sample.lost.length" class="practice-arts">
      <strong v-if="sample.gained.length">新招 · {{ sample.gained.join("、") }}</strong>
      <span v-if="sample.lost.length">停用 · {{ sample.lost.join("、") }}</span>
    </span>
    <span v-if="sample.tactic" class="practice-tactic">{{ sample.tactic }}</span>
  </span>
</template>

<style scoped>
.practice-gain,.practice-preview { display:block; margin:8px 0; padding:8px 12px; border-inline-start:2px solid #d6b87e; background:linear-gradient(100deg,#294539,#152923); color:#f5e3ba; font-size:14px; line-height:1.65; font-variant-numeric:tabular-nums }
.practice-preview { margin:4px 0 0; padding:0 8px; }
.practice-range { margin-inline-start:.5em; color:#d6dcd1; }
.practice-tactic { display:block; margin-top:4px; color:#ffe1a8; }
.practice-numbers + .practice-numbers { margin-top:4px; }
.practice-numbers + .practice-numbers b, .practice-preview .practice-numbers b { font-size:1em; }
.cinematic .practice-numbers { justify-content:center; font-size:16px }
.cinematic .practice-numbers b { font-size:22px }
.practice-numbers,.practice-arts { display:flex; flex-wrap:wrap; gap:4px 16px; align-items:baseline }
.practice-arts { color:#edc1a8 }
.practice-arts strong { color:#f3d899 }
.practice-numbers + .practice-arts { margin-top:5px }
.practice-numbers [data-good] { position:relative; color:#d6dcd1; white-space:nowrap; --tone:#95ecc5 }
.practice-numbers [data-good="false"] { --tone:#ffb297 }
.practice-numbers b { color:var(--tone); font-size:17px }
.practice-numbers i { display:block; height:2px; background:var(--tone); transform-origin:left; animation:reveal-power .42s ease-out both }
.practice-numbers em { display:block; height:100%; background:#869b90 }
@keyframes reveal-power { from {transform:scaleX(0)} }
@media (prefers-reduced-motion: reduce) { .practice-numbers i { animation:none } }
</style>
