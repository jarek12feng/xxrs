<script setup lang="ts">
import { computed } from "vue";

const props = defineProps<{
  choices: readonly { id: string; text: string; hint: string }[];
  disabled: boolean;
}>();
const emit = defineEmits<{ take: [id: string] }>();
const targets = computed(() =>
  props.choices.filter((a) => a.id === "wardLeft" || a.id === "wardRight"),
);
</script>

<template>
  <div
    v-if="targets.length"
    class="ward-targets"
    role="group"
    :aria-label="targets[0]!.hint"
  >
    <div>{{ targets[0]!.hint }}</div>
    <button
      v-for="a in targets"
      :key="a.id"
      :data-step="a.id"
      :disabled="disabled"
      @click="emit('take', a.id)"
    >
      {{ a.text }}
    </button>
  </div>
</template>

<style scoped>
.ward-targets {
  grid-column: 1 / -1;
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.4em;
  padding-block: 0.25em;
}
.ward-targets div {
  color: #f1d49d;
  grid-column: 1 / -1;
  line-height: 1.55;
  font-size: 0.9em;
}
.action-bank .ward-targets button {
  text-align: center;
  padding: 0.48em 0.18em;
  color: #fff0cf;
  background: #47371dac;
  border-color: #d4ac67;
}
</style>
