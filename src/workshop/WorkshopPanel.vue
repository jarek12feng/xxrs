<script setup lang="ts">
import { computed, nextTick, ref, watch } from "vue";
import HerbLot from "../economy/HerbLot.vue";
import { herbOrder } from "../economy/prices";
import type { State, Intent } from "../core";
import { formatStones, quoteSettlement } from "../economy";
import { materialNames, materialPrice, materialStock, buyMaterialError, validPurchaseCount, type MaterialTier } from "../economy/realm";
import { getEquipment, type Relic } from "../equipment";
import { growthPreview } from "../growth-preview";
import { formatLifeMonths } from "../progression";
import GrowthPreview from "../GrowthPreview.vue";
import ItemArt from "../presentation/ItemArt.vue";
import { treasureQuote } from "../treasures/rules";
import { products, type Method, type Product } from "./catalog";
import { preparationCompleted, preparationOutcome, workshopFundingStep, type PreparationSelection } from "./preparation";
import { tempers, temperInfo, type Temper } from "./state";
import { workshopLock, workshopLocationError, type WorkshopOrder } from "./rules";
import WorkshopOrders from "./WorkshopOrders.vue";
import PurchaseCount from "./PurchaseCount.vue";
import EarnedItem from "../feedback/EarnedItem.vue";
import { workshopYield, type ItemYield } from "../feedback/item-yield";

const props = defineProps<{ game: State; busy: boolean }>();
const emit = defineEmits<{ act: [intent: Intent] }>();
const selection = defineModel<PreparationSelection | null>("selection", { default: null });

const sections = { medicine: "丹药", relic: "法器", material: "材料" } as const;
type Category = keyof typeof sections;
type Item = Product | "herbs" | MaterialTier;
const category = ref<Category>(props.game.journey.relics.sword || props.game.journey.relics.vial ? "relic" : "medicine");
const item = ref<Item>(category.value === "relic" ? props.game.journey.equipped ?? (props.game.journey.relics.sword ? "sword" : "vial") : "healing");
const selectedTemper = ref<Temper | null>(null);
const result = ref<ItemYield>();
let submitted: WorkshopOrder | undefined;
function submit(intent: Intent) {
  submitted = intent.type === "workshop" ? intent.order : undefined;
  result.value = undefined;
  emit("act", intent);
}
watch(() => props.game, (after, before) => {
  result.value = submitted ? workshopYield(before, after, submitted) : undefined;
  submitted = undefined;
});
watch(item, () => { result.value = undefined; submitted = undefined; });

function isRelic(id: Item): id is Relic {
  return id === "sword" || id === "vial";
}

watch(() => selection.value?.order, (order) => {
  if (!order) return;
  if ("relic" in order) {
    category.value = "relic";
    item.value = order.relic;
    selectedTemper.value = order.temper;
  } else {
    item.value = order.product;
    category.value = isRelic(order.product) ? "relic" : order.product === "iron" ? "material" : "medicine";
  }
}, { immediate: true });

const itemIds = computed<Item[]>(() => {
  if (category.value === "relic") return ["sword", "vial"];
  if (category.value === "material") {
    return ["herbs", "iron", ...([1, 2, 3] as const).filter((tier) => props.game.realm >= tier)];
  }
  return ["healing", "clarity", ...(props.game.realm >= 2 ? ["spirit" as const] : []), "ward", "foundation"];
});

function selectCategory(next: Category) {
  if (category.value === next) return;
  category.value = next;
  selectItem(next === "relic" && props.game.journey.equipped ? props.game.journey.equipped : itemIds.value[0]!);
}

function selectItem(next: Item) {
  item.value = next;
  selectedTemper.value = null;
  selection.value = null;
}

function itemInfo(id: Item) {
  if (typeof id === "number") {
    return { name: materialNames[id], art: "herbs" as const, hint: "用于对应境界的丹药炼制与法宝培养。", rank: 0, status: `现有 ${materialStock(props.game, id)} 株` };
  }
  if (id === "herbs") {
    return { name: "灵草", art: id, hint: "用于炼制低阶丹药和温养灵器。", rank: 0, status: `现有 ${props.game.herbs} 株` };
  }
  const { name, hint } = products[id];
  const art = id === "foundation" ? "pills" : id;
  if (isRelic(id)) {
    const rank = props.game.journey.relics[id];
    const status = rank ? `${rank} 阶 · ${props.game.journey.equipped === id ? "已装配" : "在袋中"}` : "尚未持有";
    return { name, art, hint, rank, status };
  }
  return { name, art, hint, rank: 0, status: `现有 ${preparationOutcome(props.game, { product: id, method: "buy" })} 份` };
}

const items = computed(() => itemIds.value.map((id) => ({ id, ...itemInfo(id) })));
const current = computed(() => items.value.find(({ id }) => id === item.value) ?? items.value[0]!);
const relic = computed(() => isRelic(current.value.id) ? current.value.id : null);
const equipped = computed(() => props.game.journey.equipped);
const lock = computed(() => workshopLock(props.game));
const locationError = computed(() => workshopLocationError(props.game));
const swap = computed(() => {
  const id = relic.value;
  if (!id || !current.value.rank || equipped.value === id) return null;
  const error = lock.value || treasureQuote(props.game, { kind: "deploy", item: id }).error;
  return { error, lines: error ? [] : growthPreview(props.game, { kind: "relic", id }).lines };
});
const detailTitle = ref<HTMLElement | null>(null);
const swapButton = ref<HTMLButtonElement | null>(null);
watch(equipped, async (next) => {
  if (next !== relic.value || !swapButton.value || document.activeElement !== swapButton.value) return;
  await nextTick();
  detailTitle.value?.focus({ preventScroll: true });
});
const maxRank = computed(() => relic.value ? getEquipment(relic.value).maxRank : 0);
// Preserve the method chosen before opening the workshop. Expanding another
// recipe's shortfall in this panel must not move the button under the pointer.
const entryOrder = selection.value?.order;
const productOrders = computed<WorkshopOrder[]>(() => {
  const { id, rank } = current.value;
  if (typeof id === "number" || id === "herbs") return [];
  if (isRelic(id) && (rank >= maxRank.value || (rank && !props.game.realm))) return [];
  const methods: Method[] = id === "iron" ? ["buy"]
    : id === "foundation" || (isRelic(id) && rank) ? ["craft", "commission"]
    : ["craft", "buy", "commission"];
  if (entryOrder && "product" in entryOrder && entryOrder.product === id) {
    const selected = methods.indexOf(entryOrder.method);
    if (selected > 0) methods.unshift(...methods.splice(selected, 1));
  }
  return methods.map((method) => ({ product: id, method }));
});
const engraving = computed(() => {
  const id = relic.value;
  if (!id || !current.value.rank) return null;
  const active = props.game.workshop.temper[id];
  const options = Object.entries(tempers[id]).filter(([key]) => key !== active).map(([key, info]) => ({
    ...info,
    temper: key as Temper,
    orders: (["craft", "commission"] as const).map((method) => ({ relic: id, temper: key as Temper, method })),
  }));
  return { name: temperInfo(props.game.workshop, id).name, options };
});
const engravingOption = computed(() => engraving.value?.options.find(({ temper }) => temper === selectedTemper.value));
const completedRelicOrder = computed(() => {
  const chosen = selection.value;
  if (!chosen || !relic.value || !preparationCompleted(props.game, chosen)) return "";
  if ("relic" in chosen.order) return chosen.order.relic === relic.value ? "器纹已更新。" : "";
  if (chosen.order.product !== relic.value) return "";
  return chosen.outcome ? "精炼已完成。" : "已取得法器。";
});
const bundles = ref(1);
const order = computed(() => herbOrder(bundles.value)!);
const materialCount = ref(1);
const stock = computed(() => typeof current.value.id === "number" ? materialStock(props.game,current.value.id) : 0);
watch([item, () => props.game.herbs], () => { bundles.value = 1; });
watch([item, stock], () => { materialCount.value = 1; });
const materialError = computed(() => {
  if (lock.value) return lock.value;
  const id = current.value.id;
  if (typeof id === "number") return buyMaterialError(props.game, id, materialCount.value);
  return id === "herbs" ? quoteSettlement(props.game, order.value.cost, order.value.reward).error : "";
});
const supplyShortfall = computed(() => {
  const id = current.value.id;
  if (lock.value || !materialError.value) return 0;
  if (typeof id === "number" && !validPurchaseCount(materialCount.value)) return 0;
  const cost = typeof id === "number" ? materialPrice(id) * materialCount.value : id === "herbs" ? order.value.cost.stones : 0;
  return Math.max(0, cost - props.game.stones);
});
const supplyFunding = computed(() => supplyShortfall.value ? workshopFundingStep(props.game, supplyShortfall.value) : null);
</script>

<template>
  <section class="workshop" aria-label="丹药与法器准备">
    <div class="workshop-toolbar">
      <nav class="panel-tabs" aria-label="制作分类">
        <button v-for="(label, id) in sections" :key="id" type="button" :aria-pressed="category === id"
          @click="selectCategory(id)">{{ label }}</button>
      </nav>
      <p class="workshop-stock">灵石 {{ formatStones(game.stones) }} <span>灵草 {{ game.herbs }} 株</span></p>
    </div>

    <div class="workshop-layout">
      <nav class="workshop-items" aria-label="物品列表">
        <button v-for="entry in items" :key="entry.id" type="button" :aria-pressed="current.id === entry.id"
          @click="entry.id !== item && selectItem(entry.id)">
          <ItemArt :id="entry.art" :size="36" :tier="entry.rank" />
          <span><strong>{{ entry.name }}</strong><small>{{ entry.status }}</small></span>
        </button>
      </nav>

      <section class="workshop-detail" aria-label="物品详情">
        <header class="workshop-item-heading">
          <div>
            <h3 ref="detailTitle" tabindex="-1">{{ current.name }}</h3>
            <p>{{ current.status }}</p>
          </div>
          <button v-if="relic && swap" ref="swapButton" type="button" class="workshop-primary" :disabled="busy || !!swap.error"
            @click="emit('act', { type: 'equipRelic', relic })">
            {{ equipped ? '换上' : '装配' }}{{ current.name }}
          </button>
        </header>
        <EarnedItem v-if="result && result.label === current.name" :item="result" />
        <p v-else-if="relic === 'sword' && !current.rank && !game.realm && !game.expedition.cleared && !game.journey.learning.relic" class="workshop-purpose">
          先炼可带剑护车。也可等护送成功，从听松灵剑与归元灵瓶中选一件。
        </p>
        <p v-else class="workshop-purpose">{{ relic ? current.hint.split('。', 1)[0] + '。' : current.hint }}</p>
        <div v-if="relic && swap" class="workshop-comparison">
          <p>当前装配 {{ equipped ? products[equipped].name : '无' }}</p>
          <p v-if="swap.error" class="workshop-reason">{{ swap.error }}</p>
          <template v-else-if="swap.lines.length">
            <ul><li v-for="line in swap.lines.slice(0, 3)" :key="line">{{ line }}</li></ul>
            <details v-if="swap.lines.length > 3">
              <summary>更多换装效果</summary>
              <ul><li v-for="line in swap.lines.slice(3)" :key="line">{{ line }}</li></ul>
            </details>
          </template>
          <p v-else>基础攻守维持不变。</p>
        </div>
        <p v-if="completedRelicOrder && !result" role="status">{{ completedRelicOrder }}</p>

        <section v-if="relic && current.rank" class="workshop-section" aria-label="精炼">
          <h4>精炼 {{ current.rank }}/{{ maxRank }}</h4>
          <p v-if="current.rank >= maxRank" class="muted">已达最高阶</p>
          <p v-else-if="!game.realm" class="workshop-reason">筑基后可精炼</p>
          <template v-else>
            <GrowthPreview v-if="!lock && !locationError" :game="game" :request="{kind:'refine', id:relic}" compact />
            <WorkshopOrders v-model:selection="selection" :game="game" :busy="busy" :orders="productOrders" @act="submit" />
          </template>
        </section>
        <template v-else-if="productOrders.length">
          <GrowthPreview v-if="relic && !lock && !locationError" :game="game" :request="{kind:'refine', id:relic}" compact />
          <WorkshopOrders v-model:selection="selection" :game="game" :busy="busy" :orders="productOrders" @act="submit" />
        </template>

        <section v-if="relic && engraving" class="workshop-section" aria-label="器纹">
          <h4>器纹 · {{ engraving.name }}</h4>
          <p v-if="!game.realm" class="workshop-reason">筑基后可刻纹</p>
          <p v-else-if="lock || locationError" class="workshop-reason">{{ lock || locationError }}</p>
          <template v-else>
            <p>器纹仅在回合交锋中生效。每件法器保留一种器纹，更换或恢复原纹均需付费。</p>
            <div class="workshop-temper-options" aria-label="可选器纹">
              <button v-for="option in engraving.options" :key="option.temper" type="button"
                :aria-pressed="selectedTemper === option.temper"
                @click="selectedTemper = option.temper; selection = null">{{ option.name }}</button>
            </div>
            <template v-if="engravingOption">
              <p>{{ engravingOption.hint }}</p>
              <GrowthPreview :game="game" :request="{kind:'temper', id:relic, temper:engravingOption.temper}" compact />
              <WorkshopOrders v-model:selection="selection" :game="game" :busy="busy" :orders="engravingOption.orders" @act="submit" />
            </template>
          </template>
        </section>

        <div v-if="current.id === 'herbs' || typeof current.id === 'number'" class="workshop-supply">
          <HerbLot v-if="current.id === 'herbs'" v-model="bundles" :disabled="busy || !!lock" />
          <PurchaseCount v-else-if="typeof current.id === 'number'" v-model="materialCount"
            unit="株" :price="materialPrice(current.id)" :stock="stock" :disabled="busy || !!lock" />
          <button v-if="current.id === 'herbs'" :disabled="busy || !!materialError"
            @click="emit('act', {type:'supplies', bundles})">购买灵草</button>
          <button v-else-if="typeof current.id === 'number'" :disabled="busy || !!materialError"
            @click="emit('act', {type:'buyMaterials', tier:current.id, count:materialCount})">购买{{ current.name }}</button>
          <div v-if="supplyFunding" class="workshop-supply-funding">
            <p class="workshop-reason">缺灵石 {{ formatStones(supplyShortfall) }}</p>
            <button :disabled="busy || !!supplyFunding.error" @click="emit('act', supplyFunding.intent)">{{ supplyFunding.label }}</button>
            <span>最多 {{ formatLifeMonths(supplyFunding.months) }} · 预计 +{{ supplyFunding.gain }}</span>
            <p v-if="supplyFunding.error" class="workshop-reason">{{ supplyFunding.error }}</p>
          </div>
          <p v-else-if="materialError && validPurchaseCount(materialCount)" class="workshop-reason">{{ materialError }}</p>
        </div>

        <details v-if="category !== 'material'" class="workshop-notes">
          <summary>工期与中断</summary>
          <p>请匠师代炼也须备料。炼制途中若遇来信、约定或寿尽，已过月份照计，未完成的炉次不扣款、不出成品。</p>
        </details>
      </section>
    </div>
  </section>
</template>

<style scoped>
.workshop { min-width: 0; --workshop-warm: #f2cea0; }
.workshop-toolbar { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: .35rem 1rem; margin-bottom: .65rem; }
.workshop-toolbar .panel-tabs { margin: 0; }
.workshop-stock { display: flex; flex-wrap: wrap; gap: .3rem .9rem; margin: 0; }
.workshop-layout { display: grid; grid-template-columns: minmax(11rem, 1fr) minmax(0, 3fr); align-items: start; gap: .85rem; }
.workshop-items { display: grid; gap: .3rem; }
.workshop-items button { display: flex; align-items: center; gap: .55rem; min-height: 3rem; margin: 0; width: 100%; text-align: start; white-space: normal; }
.workshop-items small { display: block; font-weight: normal; }
.workshop-items button[aria-pressed="true"], .workshop-temper-options button[aria-pressed="true"], .workshop-primary:not(:disabled) {
  border-color: #d6b77b;
  background: #3c5140;
}
.workshop button:focus-visible { outline: 2px solid #f6dfae; outline-offset: 2px; }
.workshop-detail { min-width: 0; padding: .85rem 1rem; border: 1px solid var(--line, #706249); border-radius: 10px; }
.workshop-item-heading { display: flex; flex-wrap: wrap; gap: .4rem 1rem; justify-content: space-between; align-items: center; }
.workshop-detail .workshop-item-heading { padding-block:0 .25rem; margin-block:0 .35rem; }
.workshop-item-heading h3, .workshop-section h4 { margin: 0; }
.workshop-item-heading p, .workshop-section p { margin: .25rem 0; }
.workshop-item-heading button, .workshop-temper-options button { margin: 0; }
.workshop-purpose { margin: .5rem 0; }
.workshop-comparison { margin: .65rem 0; padding: .3rem .65rem; border-inline-start: 2px solid #bb9e68; }
.workshop-comparison p { margin: .2rem 0; }
.workshop-comparison ul { margin: .3rem 0; padding-inline-start: 1.2rem; }
.workshop-section { border-top: 1px solid var(--line, #706249); margin-top: .75rem; padding-top: .75rem; }
.workshop-temper-options { display: flex; flex-wrap: wrap; gap: .35rem; margin: .55rem 0; }
.workshop-notes { margin-top: .75rem; }
.workshop-notes summary { cursor: pointer; }
.workshop-reason { color: var(--workshop-warm); }
@media (max-width: 680px) {
  .workshop-layout { grid-template-columns: minmax(0, 1fr); }
  .workshop-items { grid-template-columns: repeat(auto-fit, minmax(min(100%, 8rem), 1fr)); }
}
</style>
