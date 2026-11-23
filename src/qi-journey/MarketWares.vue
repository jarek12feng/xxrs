<script setup lang="ts">
import { computed } from "vue";
import type { State } from "../core";
import { formatStones } from "../economy";
import ItemArt from "../presentation/ItemArt.vue";
import { products } from "../workshop/catalog";
import { qiQuote } from "./rules";

const props = defineProps<{ game: State; busy: boolean }>();
const emit = defineEmits<{ buy: [action: "buy:healing" | "buy:sword" | "buy:vial"]; inventory: [] }>();
const wares = computed(() => (["healing", "sword", "vial"] as const).map(id => {
  const game = props.game;
  const action = `buy:${id}` as const;
  const quote = qiQuote(game, action);
  const price = quote.settlement.cost.stones ?? 0;
  const owned = id !== "healing" && game.journey.relics[id] > 0;
  const holding = id === "healing" ? `袋中 ${game.growth.medicines.healing} 份`
    : owned ? game.journey.equipped === id ? "已佩用" : "已入袋" : "";
  // The shared workshop gives other locks priority over a resource shortfall.
  const deficit = game.stones < price && quote.error.startsWith("需要灵石");
  const reason = deficit ? `还差 ${formatStones(price - game.stones)}灵石` : quote.error;
  return { id, action, price, owned, holding, reason, name: products[id].name,
    use: id === "healing" ? products.healing.hint : products[id].hint.split("。")[0] + "。" };
}));
</script>

<template>
  <details class="market-wares">
    <summary>坊市成品 · 药罐与法器</summary>
    <ul>
      <li v-for="ware in wares" :key="ware.id" :data-ware="ware.id">
        <ItemArt :id="ware.id" :size="56" />
        <div class="ware-description">
          <strong>{{ ware.name }}</strong><small v-if="ware.holding">{{ ware.holding }}</small>
          <p>{{ ware.use }}</p>
        </div>
        <div class="ware-order">
          <template v-if="!ware.owned">
            <span>{{ formatStones(ware.price) }}灵石</span>
            <button type="button" :disabled="busy || !!ware.reason" :aria-describedby="ware.reason ? 'market-reason-' + ware.id : undefined"
              :aria-label="'买下' + ware.name" @click="emit('buy', ware.action)">买下{{ ware.id === 'healing' ? '一份' : '此器' }}</button>
          </template>
          <button v-else type="button" :disabled="busy" aria-label="打开储物袋" @click="emit('inventory')">查看储物袋</button>
        </div>
        <small v-if="!ware.owned && ware.reason" :id="'market-reason-' + ware.id" class="ware-reason">{{ ware.reason }}</small>
      </li>
    </ul>
  </details>
</template>

<style scoped>
.market-wares ul { margin: 4px 0 0; padding: 0; list-style: none; }
.market-wares li { display: grid; grid-template-columns: 56px minmax(0, 1fr) auto; gap: 2px 10px; align-items: center; padding: 10px 2px; border-top: 1px solid #9e946359; }
.ware-description strong { color: #f8e9cb; }
.ware-description small { display: inline-block; margin-left: 8px; color: #c7d0ad; }
.market-wares .ware-description p { font-size: 13px; line-height: 1.5; margin: 3px 0 0; color: #e0d6bd; }
.ware-order { display: grid; justify-items: end; gap: 4px; }
.ware-order span { font-size: 13px; color: #e4c991; }
.ware-order button { padding: 5px 10px; }
.ware-reason { grid-column: 2 / -1; color: #e6c6a0; }
@media (max-width: 480px) {
  .market-wares li { grid-template-columns: 40px minmax(0,1fr) auto; gap: 3px 6px; }
  .market-wares li img { width: 40px; height: 40px; }
  .ware-description small { display: block; margin-left: 0; }
}
</style>
