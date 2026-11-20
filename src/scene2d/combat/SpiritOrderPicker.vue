<script setup lang="ts">
import {
  orderReason,
  spiritOrders,
  type SpiritPool,
  type SpiritOrder,
} from "../../combat";
defineProps<{
  pool: SpiritPool;
  growth: number;
  site: boolean;
  modelValue: SpiritOrder;
  disabled?: boolean;
}>();
defineEmits<{ "update:modelValue": [v: SpiritOrder] }>();
const hint: Record<SpiritOrder, string> = {
  rest: "回一念，至多六念",
  shelter: "二念 · 本体减伤三成",
  anchor: "二念 · 阵眼减损三成",
  echo: "二念 · 辨对下合反击增两成",
  field: "三念 · 阵眼维持两合／抵消场冲",
};
</script>
<template>
  <fieldset class="spirit-orders" :disabled="disabled">
    <legend>
      神念 {{ pool.points }} / 6
      <small v-if="pool.echo"> · 已映出反击破绽</small
      ><small v-if="pool.field"> · 定域尚余一合</small>
    </legend>
    <button
      v-for="(text, k) in spiritOrders"
      v-show="site || k !== 'anchor'"
      :key="k"
      type="button"
      :aria-pressed="modelValue === k"
      :title="orderReason(pool, k, growth, site) || hint[k]"
      :disabled="!!orderReason(pool, k, growth, site)"
      @click="$emit('update:modelValue', k)"
    >
      {{ text }}<small>{{ hint[k] }}</small>
    </button>
  </fieldset>
</template>
<style scoped>
.spirit-orders {
  margin: 6px 0;
  border: 1px solid #708e88;
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  color: inherit;
}
.spirit-orders button {
  font: inherit;
  font-size: 13px;
  padding: 4px 7px;
}
.spirit-orders button[aria-pressed="true"] {
  outline: 2px solid #d8b879;
}
.spirit-orders small {
  display: block;
  font-size: 10px;
}
</style>
