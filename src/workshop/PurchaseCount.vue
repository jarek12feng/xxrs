<script setup lang="ts">
import { formatStones } from "../economy";
import { purchaseLimit, validPurchaseCount } from "../economy/realm";

defineProps<{ stock: number; unit: "份" | "株"; price: number; disabled: boolean }>();
const count = defineModel<number>({required: true});
function edit(event: Event) {
  count.value = (event.target as HTMLInputElement).valueAsNumber;
}
</script>

<template>
  <div class="purchase-count">
    <label>购入
      <input type="number" aria-label="购买数量" min="1" :max="purchaseLimit" step="1"
        :value="Number.isFinite(count) ? count : ''" :disabled="disabled"
        :aria-invalid="!validPurchaseCount(count)" @input="edit" />
      {{ unit }}
    </label>
    <template v-for="target in [3, 5, 10]" :key="target">
      <button v-if="target > stock" type="button" :disabled="disabled" :aria-pressed="count + stock === target"
        @click="count = target - stock">补至 {{ target }}</button>
    </template>
  </div>
  <p v-if="validPurchaseCount(count)" class="purchase-total" aria-live="polite">
    <span v-if="count > 1">每{{ unit }} {{ formatStones(price) }}灵石 ·</span>
    花费 灵石 {{ formatStones(price * count) }} · 不耗月份
    <strong>预计库存 {{ stock }} → {{ stock + count }} {{ unit }}</strong>
  </p>
  <p v-else class="purchase-error" role="status">购买数量须为 1 至 {{ purchaseLimit }} 的整数</p>
</template>

<style scoped>
.purchase-count,.purchase-count label,.purchase-total { display:flex; align-items:center; flex-wrap:wrap; gap:4px 8px; }
.purchase-count input { box-sizing:border-box; width:5em; min-height:38px; padding:5px 7px; font:inherit; color-scheme:dark; background:#0c231e; color:#ffe6ad; border:1px solid #9e8553; border-radius:4px; text-align:center; }
.purchase-count input:focus-visible { outline:2px solid #efd18b; outline-offset:2px; }
.purchase-count input[aria-invalid=true] { border-color:#ffae87; }
.purchase-count button { width:auto; margin:0; padding:5px 9px; }
.purchase-count button[aria-pressed="true"] { color:#fee5ad; background:#355c4a; border-color:#d6b77b; box-shadow:inset 0 -3px #d6b77b; }
.purchase-total,.purchase-error { margin:5px 0; }
.purchase-total strong,.purchase-error { color:var(--workshop-warm); font-weight:500; }
</style>
