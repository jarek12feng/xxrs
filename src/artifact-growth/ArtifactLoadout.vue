<script setup lang="ts">
import { computed } from "vue";
import type { State, Intent } from "../world";
import { artifactLoadout } from "./loadout";
const props = defineProps<{ game: State; busy: boolean }>();
const emit = defineEmits<{ act: [intent: Intent] }>();
const view = computed(() => artifactLoadout(props.game));
</script>
<template>
  <section class="artifact-loadout" aria-label="温养台御器安排">
    <strong>御器 {{ view.control.used }} / {{ view.control.capacity }}</strong>
    <p>换装不耗年月。收回后，器物和修炼成果都还在。</p>
    <div v-for="row in view.rows" :key="row.action.item">
      <button
        :disabled="busy || !!row.quote.error"
        @click="emit('act', { type: 'treasure', action: row.action })"
      >
        {{ row.active ? "收回" : "出战" }}{{ row.name }} ·
        {{ row.active ? "释放" : "占用" }}容量{{ row.cost }}
      </button>
      <small v-if="row.quote.error">{{ row.quote.error }}</small>
      <details v-if="row.preview">
        <summary>{{ row.active ? "收回后" : "出战后" }}，反击有何不同？</summary>
        <p>{{ row.preview }}</p>
      </details>
    </div>
  </section>
</template>
<style scoped>
.artifact-loadout {
  margin: 12px 0;
  padding: 12px;
  border: 1px solid #c1aa7866;
}
p,
small {
  line-height: 1.65;
}
button {
  min-height: 42px;
  margin: 6px 0;
}
button:focus-visible {
  outline: 2px solid #ffe5a2;
  outline-offset: 3px;
}
small {
  display: block;
  color: #edba9c;
}
</style>
