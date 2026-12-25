<script setup lang="ts">
import { herbBundle, herbLots } from "./prices";
defineProps<{ disabled: boolean }>();
const bundles = defineModel<number>({ required: true });
</script>
<template>
  <select v-model="bundles" aria-label="购入灵草数量" :disabled="disabled">
    <option v-for="n in herbLots" :key="n" :value="n">
      {{ herbBundle.reward.herbs * n }} 株 · {{ herbBundle.cost.stones * n }} 下品灵石
    </option>
  </select>
</template>
<style scoped>
select { padding: 6px 8px; font: inherit; color: #f3dfad; background: #132d2a; border: 1px solid #9e8553; border-radius: 4px; }
</style>
