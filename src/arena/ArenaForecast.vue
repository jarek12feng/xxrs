<script setup lang="ts">
import type { previewArenaAction } from "../combat";
import { arenaWarnings as warnings } from "./forecast";
defineProps<{ preview: ReturnType<typeof previewArenaAction>; numbers: boolean }>();
function format([min, max]: readonly [number, number]) {
  return min === max ? String(min) : `${min}–${max}`;
}
</script>

<template>
  <small class="combat-numbers">
    <span v-if="numbers">伤敌 {{ format(preview.forecast.enemyLoss) }}</span>
    <span v-if="numbers">承伤 {{ format(preview.forecast.playerLoss) }}</span>
    <span v-if="preview.firstStrike">{{ preview.forecast.playerLoss[1] === 0 ? '剑经抢先，免受反击' : '剑经抢攻，未胜承伤更重' }}</span>
    <span v-if="preview.breath">归元识阵，增伤护身</span>
    <span v-if="preview.basicSpring && !preview.herbs">长春缺草，仍可守息</span>
    <span v-if="preview.heal || preview.active" class="combat-heal">
      <span v-if="preview.forecast.healing[1]">回气 {{ format(preview.forecast.healing) }}</span>
      <span v-if="preview.forecast.herbs[1]">耗草 {{ format(preview.forecast.herbs) }}</span>
    </span>
    <span v-if="preview.risk" class="arena-danger">{{ warnings[preview.risk] }}</span>
  </small>
</template>

<style scoped>
.combat-heal > span { display: block; white-space: nowrap; }
.combat-numbers .arena-danger { color: #ffcca4; font-weight: 700; }
</style>
