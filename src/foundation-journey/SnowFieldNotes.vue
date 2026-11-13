<script setup lang="ts">
import { computed } from "vue";
import type { State } from "../world";
import { snowFieldNotes } from "./snow-encounter";
const props = defineProps<{ game: State }>();
const notes = computed(() => snowFieldNotes(props.game));
</script>
<template>
  <aside class="snow-field-notes" aria-label="雪线现场观察">
    <strong>采髓点与旧门</strong>
    <p>{{ notes.observation }}</p>
    <p>{{ notes.connection }}</p>
    <small
      >交锋可主动撤退；败退伤势+2。已完成的护寒整备、路线选择和旧门实践保留，可疗伤、补给或调整功法后重试。</small
    >
  </aside>
</template>
<style scoped>
.snow-field-notes {
  padding: 12px;
  margin: 12px 0;
  background: #243c3a;
  border-left: 2px solid #b6c9c3;
  color: #eee5cf;
}
p,
small {
  line-height: 1.7;
}
p {
  margin: 8px 0;
}
</style>
