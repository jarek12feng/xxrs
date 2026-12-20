<script setup lang="ts">
import { computed, nextTick, ref, useId, watch } from "vue";
import type { Intent, State } from "../core";
import { formatLifeMonths } from "../progression";
import {
  preparationCompleted,
  preparationOutcome,
  preparationPlan,
  preparationShortfallText,
  type PreparationSelection,
} from "./preparation";
import { workshopQuote, type WorkshopOrder } from "./rules";
import { canBuyInQuantity } from "./recipes";
import { foundationFiring } from "./breakthrough";
import { validPurchaseCount } from "../economy/realm";
import PurchaseCount from "./PurchaseCount.vue";

const props = defineProps<{ game: State; busy: boolean; orders: WorkshopOrder[] }>();
const emit = defineEmits<{ act: [intent: Intent] }>();
const selection = defineModel<PreparationSelection | null>("selection", { default: null });
const ordersId = useId();

function actionLabel(order: WorkshopOrder) {
  if ("relic" in order) {
    const action = order.temper === "plain" ? "恢复原纹" : "刻纹";
    return `${order.method === "craft" ? "自行" : "委托"}${action}`;
  }
  if (order.method === "buy") return order.product === "iron" ? "购买玄铁料" : "购买成品";
  const refining = (order.product === "sword" || order.product === "vial") && props.game.journey.relics[order.product];
  return `${order.method === "craft" ? "自行" : "委托"}${refining ? "精炼" : "炼制"}`;
}

function isSelected(order: WorkshopOrder) {
  const current = selection.value?.order;
  if (!current || current.method !== order.method) return false;
  if ("relic" in order) return "relic" in current && current.relic === order.relic && current.temper === order.temper;
  return "product" in current && current.product === order.product;
}

const buyCount = ref(1);
const purchase = computed(() => props.orders.find(canBuyInQuantity));
const stock = computed(() => purchase.value ? Number(preparationOutcome(props.game, purchase.value)) : 0);
watch([() => purchase.value?.product, stock], () => {
  const prior = selection.value?.order;
  buyCount.value = purchase.value && prior?.method === "buy" && prior.product === purchase.value.product &&
    !preparationCompleted(props.game, selection.value!) ? prior.count ?? 1 : 1;
}, { immediate:true });
function editCount(count: number) {
  buyCount.value = count;
  if (selection.value?.order.method === "buy") selection.value = null;
}

const choices = computed(() => props.orders.map((base) => {
  const bulk = purchase.value === base;
  const order = bulk && buyCount.value !== 1 ? { ...base, count:buyCount.value } : base;
  const quote = workshopQuote(props.game, order);
  const selected = isSelected(order);
  const completed = selected && preparationCompleted(props.game, selection.value!);
  const shortfall = quote.blocker ? "" : preparationShortfallText(props.game, quote);
  return {
    order,
    bulk,
    quote,
    label: actionLabel(order),
    interrupted: selected && !!selection.value?.interrupted,
    shortfall,
    completed,
    plan: selected && !completed && !quote.blocker ? preparationPlan(props.game, order, quote) : null,
  };
}));
const commonBlocker = computed(() => {
  if (purchase.value && !validPurchaseCount(buyCount.value)) return "";
  const first = choices.value[0]?.quote.blocker;
  return first && choices.value.every(({ quote }) => quote.blocker === first) ? first : "";
});

function select(order: WorkshopOrder) {
  selection.value = { order, outcome: preparationOutcome(props.game, order) };
}

async function togglePreparation(order: WorkshopOrder, expanded: boolean) {
  if (expanded) {
    selection.value = null;
    await nextTick();
    if (document.activeElement === document.body) document.getElementById(`${ordersId}-${order.method}-action`)?.focus();
    return;
  }
  select(order);
  await nextTick();
  const panel = document.getElementById(`${ordersId}-${order.method}-prep`);
  panel?.focus({ preventScroll: true });
  panel?.scrollIntoView({ block: "nearest" });
}
</script>

<template>
  <p v-if="commonBlocker" class="order-reason">{{ commonBlocker }}</p>
  <div class="workshop-orders">
    <article v-for="choice in choices" :key="choice.order.method" class="workshop-order">
      <div class="order-main">
        <div>
          <h4>{{ choice.label }}</h4>
          <PurchaseCount v-if="choice.bulk" :model-value="buyCount" @update:model-value="editCount"
            unit="份" :stock="stock" :price="choice.quote.stones / choice.quote.quantity" :disabled="busy || !!commonBlocker" />
          <p v-else-if="choice.quote.cost">花费 {{ choice.quote.cost }}</p>
          <p v-if="!choice.bulk" class="order-terms">
            {{ choice.quote.months ? `耗时 ${formatLifeMonths(choice.quote.months)}` : "不耗月份" }}
            <span v-if="choice.quote.study">需心得 {{ choice.quote.study }}</span>
            <span v-if="'product' in choice.order && ['healing', 'clarity', 'spirit', 'ward'].includes(choice.order.product)">
              产出 {{ choice.quote.quantity }} 份
            </span>
          </p>
          <p v-if="choice.quote.saving" class="muted">{{ choice.quote.saving }}</p>
          <p v-if="'product' in choice.order && choice.order.product === 'foundation'" class="muted">
            每炉另需玉髓芝 1 株。<template v-if="choice.order.method === 'craft'">控火失败会毁丹。</template>
            <template v-else>丹师合炉，比自炼快{{ foundationFiring.craft - choice.quote.months }}个月。</template>
          </p>
          <p v-if="choice.shortfall" class="order-reason">缺{{ choice.shortfall }}</p>
          <p v-else-if="choice.quote.error && !commonBlocker && (!choice.bulk || validPurchaseCount(buyCount))" class="order-reason">{{ choice.quote.error }}</p>
        </div>
        <div class="order-actions">
          <button v-if="choice.completed" :disabled="busy" @click="select(choice.order)">再筹备一批</button>
          <template v-else>
            <button :id="`${ordersId}-${choice.order.method}-action`" type="button" :disabled="busy || !!choice.quote.error"
              @click="emit('act', { type: 'workshop', order: choice.order })">
              {{ choice.interrupted ? `重新${choice.label}` : choice.label }}
            </button>
            <button v-if="!choice.interrupted && (choice.shortfall || choice.plan)" type="button" class="quiet" :disabled="busy"
              :aria-expanded="!!choice.plan" :aria-controls="choice.plan ? `${ordersId}-${choice.order.method}-prep` : undefined"
              @click="togglePreparation(choice.order, !!choice.plan)">
              {{ choice.plan ? "收起补料" : "补齐缺口" }}
            </button>
          </template>
        </div>
      </div>
      <div v-if="choice.interrupted" class="interrupted-order">
        <p>筹备在来信或赴约时暂停。已过年月计入寿元，材料仍在。重新开炉按上方报价结算。</p>
        <button type="button" class="quiet" :disabled="busy" @click="selection = null">先搁下这次筹备</button>
      </div>
      <section v-if="choice.plan || choice.completed" :id="`${ordersId}-${choice.order.method}-prep`" tabindex="-1"
        class="order-preparation" aria-label="当前筹备方案">
        <p v-if="choice.completed" role="status">本批已完成。</p>
        <template v-else-if="choice.plan">
          <div v-for="purchase in choice.plan.purchases" :key="purchase.label" class="preparation-option">
            <button :disabled="busy || !!purchase.error" @click="emit('act', purchase.intent)">
              {{ purchase.intent.type === 'supplies' ? '购买灵草' : purchase.intent.type === 'workshop' ? '购买玄铁料' : purchase.label }}
            </button>
            <span v-if="purchase.intent.type === 'supplies'">获得 4 株 · 花费 8 下品灵石</span>
            <span v-else-if="purchase.cost">花费 {{ purchase.cost }}</span>
            <small v-if="purchase.error">{{ purchase.error }}</small>
          </div>
          <div v-for="step in choice.plan.steps" :key="step.label" class="preparation-option">
            <button :disabled="busy || !!step.error" @click="emit('act', step.intent)">{{ step.label }}</button>
            <span>最多 {{ formatLifeMonths(step.months) }} · 预计 +{{ step.gain }}</span>
            <small v-if="step.error">{{ step.error }}</small>
          </div>
          <p v-if="!choice.quote.error">材料齐备，可执行上方操作。</p>
          <small v-else-if="choice.plan.steps.length">遇事、赴约或寿尽可能提前停下。</small>
        </template>
      </section>
    </article>
  </div>
</template>

<style scoped>
.workshop-order + .workshop-order { border-top: 1px solid var(--line, #706249); }
.workshop-order { padding: .65rem 0; }
.order-main { display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: .5rem 1rem; align-items: start; }
.order-main h4 { margin: 0 0 .25rem; }
.order-main p, .order-preparation p { margin: .18rem 0; }
.order-terms, .preparation-option { display: flex; flex-wrap: wrap; gap: .2rem .75rem; align-items: baseline; }
.order-terms { opacity: .85; }
.order-actions { display: flex; flex-wrap: wrap; justify-content: end; align-items: start; gap: .25rem; }
.order-actions button, .preparation-option button { margin: 0; }
.order-reason { color: var(--workshop-warm, #f2cea0); }
.order-preparation { border-inline-start: 2px solid var(--line, #706249); padding: .35rem .75rem; margin-top: .55rem; }
.interrupted-order { margin-top: .45rem; color: var(--workshop-warm, #f2cea0); }
.interrupted-order p { margin: 0 0 .3rem; }
.preparation-option { margin-bottom: .3rem; }
.preparation-option small { color: var(--workshop-warm, #f2cea0); }
@media (max-width: 600px) {
  .order-main { grid-template-columns: 1fr; }
  .order-actions { justify-content: start; }
}
</style>
