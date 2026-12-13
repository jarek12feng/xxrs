<script setup lang="ts">
import { computed } from "vue";
import type { State } from "./core";
import { growthPreview, type GrowthPreviewRequest } from "./growth-preview";
import CombatGrowth from "./feedback/CombatGrowth.vue";
const props = defineProps<{
  game: State;
  request: GrowthPreviewRequest;
  compact?: boolean;
  highlights?: boolean;
}>();
const preview = computed(() => growthPreview(props.game, props.request));
const visibleCount = computed(() => {
  if (props.request.kind !== "relic") return 2;
  const effects = preview.value.lines.findIndex(line => line.startsWith("卸下") || line.startsWith("换上"));
  return effects < 0 ? 2 : Math.min(2, effects);
});
</script>
<template>
  <section v-if="highlights" class="growth-preview growth-highlights" :aria-label="preview.title">
    <p>{{ preview.note }}</p>
    <div v-for="line in preview.lines.slice(0, visibleCount)" :key="line">{{ line }}</div>
    <details v-if="preview.lines.length > visibleCount">
      <summary>更多效果与取舍</summary>
      <p v-for="line in preview.lines.slice(visibleCount)" :key="line">{{ line }}</p>
    </details>
  </section>
  <component v-else
    :is="compact ? 'details' : 'section'"
    class="growth-preview"
    :aria-label="preview.title"
  >
    <summary v-if="compact">
      {{ preview.title }} · {{ preview.requiresEquip ? "装配后生效" : "查看变化" }}
      <CombatGrowth v-if="preview.sample" :sample="preview.sample" compact />
    </summary>
    <template v-else>
      <strong>{{ preview.title }}</strong>
      <CombatGrowth v-if="preview.sample" :sample="preview.sample" />
    </template>
    <p>{{ preview.note }}</p>
    <ul v-if="preview.lines.length">
      <li v-for="line in preview.lines.slice(0, 4)" :key="line">{{ line }}</li>
    </ul>
    <p v-else-if="request.kind !== 'healing'">当前基础攻守不变，其他效果见本项说明。</p>
    <details v-if="preview.lines.length > 4">
      <summary>更多效果与取舍</summary>
      <ul>
        <li v-for="line in preview.lines.slice(4)" :key="line">{{ line }}</li>
      </ul>
    </details>
    <small v-if="request.kind !== 'healing'"
      >攻守为当前境界的基础值；实际交锋还受招式、对手与临场效果影响。</small
    >
  </component>
</template>
<style scoped>
.growth-preview.growth-highlights {
  border: 0;
  border-left: 2px solid #b29a66;
  border-radius: 0;
  padding: 4px 10px;
  background: #122820;
  margin: 8px 0;
  font-size: .94em;
  line-height: 1.6;
  color: #bfe1cc;
}
.growth-highlights p { margin: 4px 0; color: #e1d9c6; }
.growth-highlights summary { cursor: pointer; color: #e3cb99; }
.growth-preview {
  margin: 0.75rem 0;
  padding: 0.8rem;
  border: 1px solid #887453;
  border-radius: 8px;
  background: #191e20;
  color: #f2e4cc;
  line-height: 1.65;
  overflow-wrap: anywhere;
  text-align: left;
}
.growth-preview summary {
  cursor: pointer;
}
.growth-preview p {
  margin: 0.4rem 0;
}
.growth-preview ul {
  margin: 0.5rem 0;
  padding-left: 1.3rem;
}
.growth-preview small {
  color: #d6cbb7;
}
</style>
