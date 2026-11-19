<script setup lang="ts">
import type { previewArenaAction } from "../combat";
defineProps<{ preview: ReturnType<typeof previewArenaAction> }>();
function format([min, max]: readonly [number, number]) {
  return min === max ? String(min) : `${min}–${max}`;
}
</script>

<template>
  <small class="combat-numbers">
    <span>伤敌 {{ format(preview.forecast.enemyLoss) }}</span>
    <span>承伤 {{ format(preview.forecast.playerLoss) }}</span>
    <span v-if="preview.firstStrike">剑经抢先，击倒免受反击</span>
    <span v-if="preview.heal || preview.active" class="combat-heal">
      回气 {{ format(preview.forecast.healing) }} · 耗草 {{ format(preview.forecast.herbs) }}
    </span>
  </small>
</template>
