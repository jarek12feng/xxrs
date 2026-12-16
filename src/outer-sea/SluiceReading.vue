<script setup lang="ts">
import { outerVaultRisk, type sluiceReading, type SluiceChoice } from "./sluice";
defineProps<{
  reading: NonNullable<ReturnType<typeof sluiceReading>>;
  busy: boolean;
  error: string;
}>();
defineEmits<{ enter: [choice: SluiceChoice] }>();
</script>

<template>
  <div class="sluice-reading">
    <p>{{ reading.clue }}</p>
    <small>试水便与镇潮石卫交锋。看走眼仍可照常迎战。</small>
    <button v-for="choice in reading.choices" :key="choice.id" type="button"
      :disabled="busy || !!error" @click="$emit('enter', choice.id)">{{ choice.label }}</button>
    <small>{{ error || outerVaultRisk }}</small>
  </div>
</template>

<style scoped>
.sluice-reading { display: grid; gap: 6px; padding-bottom: 12px; }
.sluice-reading p { margin: 0; }
.sluice-reading small { color: #eeddb8; }
.sluice-reading small:last-child { text-align: center; }
</style>
