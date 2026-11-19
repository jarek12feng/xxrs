<script setup lang="ts">
import { formatStones } from "../economy";
import { materialText } from "../economy/realm";
import type { artifactActions } from "./progress";
import type { ArtifactAction } from "./rules";

defineProps<{ rows: ReturnType<typeof artifactActions>; busy: boolean }>();
defineEmits<{ act: [action: ArtifactAction] }>();
</script>
<template>
  <div v-for="row in rows" :key="row.label">
    <button :disabled="busy || !!row.quote.error" @click="$emit('act', row.action)">
      {{ row.label }}
    </button>
    <small>
      {{ row.quote.months ? row.quote.months + ' 个月' : '不耗月份' }}
      <template v-if="row.quote.stones"> · 灵石 {{ formatStones(row.quote.stones) }}</template>
      <template v-if="row.quote.materialCount"> · {{ materialText(2, row.quote.materialCount) }}</template>
      <template v-if="row.quote.herbs"> · 灵草 {{ row.quote.herbs }}</template>
    </small>
    <p v-if="row.quote.error">{{ row.quote.error }}</p>
  </div>
</template>
<style scoped>
small { display: block; }
button { margin-top: .6rem; }
</style>
