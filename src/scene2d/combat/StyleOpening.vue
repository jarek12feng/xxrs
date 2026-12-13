<script setup lang="ts">
import { computed } from "vue";
import { styleOpening } from "../../combat/style-opening";
import { techniques } from "../../techniques/catalog";
import type { CombatOption } from "./CombatBar.vue";

const props = defineProps<{
  main: string | null;
  options: CombatOption[];
  previous: string;
  herbs: number;
  limit: number;
  readonly?: boolean;
}>();
const emit = defineEmits<{ apply: [ids: string[]] }>();
const suggestion = computed(() => {
  const { main, options, previous, herbs } = props;
  if (main !== "blade" && main !== "breath" && main !== "spring") return null;
  const opening = styleOpening(main, options, previous, herbs);
  return opening && { ...opening, name: techniques[main].name };
});
</script>

<template>
  <div v-if="suggestion" class="style-opening" aria-label="主修起手建议">
    <div>
      <b>{{ suggestion.name }}建议 · </b>{{ suggestion.labels.join(" → ") }}
      <span v-if="suggestion.cost"> · 灵草 {{ suggestion.cost }} 株{{ limit < suggestion.cost ? "，须另设用量" : "" }}</span>
      <small>{{ suggestion.reason }}</small>
    </div>
    <button v-if="!readonly" type="button" @click="emit('apply', [...suggestion.ids])">填入起手</button>
  </div>
</template>

<style scoped>
.style-opening { display:flex; align-items:center; gap:10px; margin-top:8px; line-height:1.45; }
.style-opening > div { flex:1; }
b, span { color:#f5d394; }
small { display:block; color:#c5d6c8; font-size:.94em; }
button { font:inherit; color:#f1e5c9; padding:6px 12px; background:#19382f; border:1px solid #a5905f90; min-height:34px; cursor:pointer; }
button:hover { border-color:#f5d394; }
</style>
