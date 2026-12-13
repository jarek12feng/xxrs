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
  following?: boolean;
}>();
const emit = defineEmits<{ apply: [ids: string[]] }>();
const suggestion = computed(() => {
  const { main, options, previous, herbs } = props;
  if (main !== "blade" && main !== "breath" && main !== "spring") return null;
  const opening = styleOpening(main, options, previous, herbs);
  return opening && { ...opening, main, name: techniques[main].name };
});
const approach = computed(() => {
  switch (suggestion.value?.main) {
    case "blade": return "乘隙抢攻";
    case "breath": return "守后发气刃";
    case "spring": return props.following && !props.limit ? "应变不用草" : "惜草久战";
  }
});
</script>

<template>
  <div v-if="suggestion" class="style-opening" :class="suggestion.main" aria-label="主修起手建议">
    <div class="school">
      <b>{{ suggestion.name }}</b>
      <small>{{ approach }}</small>
    </div>
    <div class="advice">
      <b>可选起手 · </b>{{ suggestion.labels.join(" → ") }}
      <span v-if="suggestion.cost"> · 灵草 {{ suggestion.cost }} 株{{ limit < suggestion.cost ? "，须另设用量" : "" }}</span>
      <small>{{ suggestion.reason }}<span v-if="following" class="cue"> · {{ readonly ? "已排招式优先" : "起手留空也会随主修应变" }}</span></small>
    </div>
    <button v-if="!readonly" type="button" @click="emit('apply', [...suggestion.ids])">填入起手</button>
  </div>
</template>

<style scoped>
.style-opening { display:flex; align-items:center; gap:10px; margin-top:8px; line-height:1.45; }
.blade { --accent:#edbc92; }
.breath { --accent:#aad0e5; }
.spring { --accent:#acd9ad; }
.school { border-left:2px solid var(--accent); padding-left:9px; }
.school b,.school small,.cue { color:var(--accent); }
.advice { flex:1; min-width:0; }
b, span { color:#f5d394; }
small { display:block; color:#c5d6c8; font-size:.94em; }
button { font:inherit; color:#f1e5c9; padding:6px 12px; background:#19382f; border:1px solid #a5905f90; min-height:34px; cursor:pointer; }
button:hover { border-color:#f5d394; }
@media (max-width: 600px) {
  .style-opening { flex-wrap:wrap; gap:4px 8px; }
  .school { flex-basis:100%; display:flex; gap:8px; align-items:baseline; }
}
</style>
