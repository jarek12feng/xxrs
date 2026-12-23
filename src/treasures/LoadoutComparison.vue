<script setup lang="ts">
import { loadoutComparison } from "../feedback/loadout-preview";
import { computed, ref, watch } from "vue";
import { equipmentControl, getEquipment, inspectEquipment, type EquipmentId } from "../equipment";
import type { State } from "../world";
import { treasureQuote } from "./rules";

const props = defineProps<{ game: State; item: EquipmentId; busy: boolean }>();
const emit = defineEmits<{ withdraw: [id: EquipmentId] }>();
const equipped = computed(() => equipmentControl(props.game).ids);
const info = computed(() => inspectEquipment(props.game, props.item));
const active = computed(() => info.value.active);
const swap = ref<EquipmentId | "">("");
watch([equipped, active], () => {
  if (active.value || (swap.value && !equipped.value.includes(swap.value))) swap.value = "";
});
const preview = computed(() => loadoutComparison(props.game, {
  kind: active.value ? "withdraw" : "deploy", id: props.item,
}, swap.value || undefined));
const locked = computed(() => swap.value && treasureQuote(props.game, { kind: "withdraw", item: swap.value }).error);
</script>

<template>
  <section v-if="!info.error" class="loadout-comparison" aria-label="换器对照">
    <label v-if="!active && equipped.length">
      试换
      <select v-model="swap" aria-label="试换已出战器物">
        <option value="">保留现有器物</option>
        <option v-for="id in equipped" :key="id" :value="id">替下{{ getEquipment(id).name }}</option>
      </select>
    </label>
    <template v-if="preview.control">
      <strong>{{ preview.title }} · 御器 {{ preview.control.used }}/{{ preview.control.capacity }}</strong>
      <div class="turns">
        <span v-for="turn in preview.turns" :key="turn">{{ turn }}</span>
      </div>
      <small v-if="preview.sequences">{{ preview.sequences }}（已含基础修正）</small>
      <small v-if="preview.reforge">{{ preview.reforge }}</small>
      <small>按正确应对估算，实战另计境界压制、承伤下限与击倒免反击。</small>
      <template v-if="swap">
        <button :disabled="busy || !!locked" @click="emit('withdraw', swap)">先收回{{ getEquipment(swap).name }}</button>
        <small>{{ locked || "收回后须再手动装配新器。" }}</small>
      </template>
    </template>
    <small v-else-if="swap">{{ preview.error }}</small>
  </section>
  <slot v-if="!swap" />
</template>

<style scoped>
.loadout-comparison { margin: 6px 0; padding: 8px 12px; background: #0c1f1a9e; border-left: 2px solid #b39555; font-size: .92em; }
strong { display: block; color: #f2d897; }
label { display: flex; gap: 10px; align-items: center; }
select { padding: 5px; margin-bottom: 6px; max-width: 80%; color: #f4dfad; background: #273c33; border: 1px solid #ad9156; }
.turns { display: flex; flex-wrap: wrap; gap: 2px 16px; margin-block: 4px; color: #b2e3cb; line-height: 1.55; }
.loadout-comparison button { margin: 4px 10px 0 0; padding: 6px 10px; }
.loadout-comparison button + small { display: inline; }
small { display: block; }
</style>
