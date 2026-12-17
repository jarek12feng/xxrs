<script setup lang="ts">
import { loadoutPreview } from "../feedback/loadout-preview";
import { formReading } from "../field-signs/reading";
import { computed } from 'vue';
import type { State, Intent } from '../core';
import { controlDescription, controlCosts, inspectEquipment, listEquipment, type EquipmentId } from './index';
import { treasureQuote } from '../treasures/rules';
const props = defineProps<{ game: State; busy: boolean; focus?: EquipmentId }>();
const emit = defineEmits<{ act: [intent: Intent] }>();
const items = computed(() => {
  const available = listEquipment().map(id => {
    const item = inspectEquipment(props.game, id);
    const action = { kind: item.active ? 'withdraw' as const : 'deploy' as const, item: id };
    const error = treasureQuote(props.game, action).error;
    return { id, ...item, action, error, form: formReading(props.game, id), preview: error ? "" : loadoutPreview(props.game, { kind: action.kind, id }) };
  }).filter(item => item.rank);
  if (props.focus) {
    const priority = (item: typeof available[number]) => {
      if (item.id === props.focus) return item.error ? 1 : 3;
      return item.active ? 2 : 0;
    };
    available.sort((a, b) => priority(b) - priority(a));
  }
  return available;
});
</script>
<template>
  <details class="field-loadout" :class="{ 'field-loadout--focused': focus }">
    <summary>整理随身器物 · {{ controlDescription(game) }}</summary>
    <p v-if="!focus">在此调整出战组合，不耗年月。温养完成的法宝仍需自行出战。</p>
    <div v-for="item in items" :key="item.id" class="field-item">
      <span>{{ item.definition.name }} · 容量 {{ controlCosts[item.id] }} · {{ item.active ? '已出战' : '在行囊中' }}</span>
      <p v-if="item.form">{{ item.form }}</p>
      <p v-if="item.preview && !focus">{{ item.preview }}</p>
      <button :disabled="busy || !!item.error" @click="emit('act', { type: 'treasure', action: item.action })">
        {{ item.active ? '收回' : '出战' }}{{ item.definition.name }}
      </button>
      <small v-if="item.error">{{ item.error }}</small>
      <details v-else-if="item.preview && focus" class="field-preview"><summary>比较器物效果</summary><p>{{ item.preview }}</p></details>
    </div>
    <p v-if="!items.length">行囊中还没有可出战的器物。</p>
    <p role="status" v-if="game.treasures.last">{{ game.treasures.last }}</p>
  </details>
</template>
<style scoped>
.field-item { padding: 8px 0; border-bottom: 1px solid #bca26b44; }
.field-item span, .field-item small { display: block; }
.field-item small { color: #dfcfaa; }
.field-loadout--focused .field-item {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  align-items: center;
  gap: 4px 8px;
  padding-block: 4px;
}
.field-loadout--focused .field-item button { margin-block: 0; }
.field-loadout--focused .field-item > :is(small, .field-preview) { grid-column: 1 / -1; }
</style>
