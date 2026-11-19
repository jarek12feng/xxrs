<script setup lang="ts">
import { activeCombatScale } from "../combat";
import { formatStones } from "../economy";
import {
  auxiliaryRefinement,
  auxiliaryTurnDescription,
  equipmentCategoryLabel,
  equipmentControl,
  controlCosts,
  controlDescription,
  focusedControlDescription,
  getEquipment,
  inspectEquipment,
  loadoutPreview,
  type EquipmentId,
} from "../equipment";
import AuctionNotices from "../auction/AuctionNotices.vue";
import { computed } from "vue";
import { type State, type Intent } from "../world";
import ItemArt from "../presentation/ItemArt.vue";
import { treasures, treasureIds } from "./catalog";
import { treasureQuote, type TreasureAction } from "./rules";
const props = defineProps<{ game: State; busy: boolean }>();
const emit = defineEmits<{ act: [intent: Intent] }>();
const unit = computed(() => activeCombatScale(props.game));
const control = computed(() => equipmentControl(props.game));
const loadoutPreviews = computed(() =>
  Object.fromEntries(
    [...treasureIds, "tideSeal", "spiritPearl", "tideBlade"].map((item) => {
      return [
        item,
        loadoutPreview(props.game, { kind: "deploy", id: item as EquipmentId }),
      ];
    }),
  ),
);
const artifacts = ["tideSeal", "spiritPearl", "tideBlade"] as const;
const reason = (action: TreasureAction) =>
  treasureQuote(props.game, action).error;
function act(action: TreasureAction) {
  emit("act", { type: "treasure", action });
}
</script>
<template>
  <section class="treasure-panel" aria-label="随身宝物">
    <h3>随身宝物</h3>
    <AuctionNotices :game="game" />
    <p>
      灵石 {{ formatStones(game.stones) }} ·
      {{ controlDescription(game) }}。容量随神识提升，每 3 点增加
      1，最高22；器物入袋后需自行出战，交锋与途中不能更换。
    </p>
    <details><summary>御器容量与单器专精</summary><p>
      有效神识达到 18 后，仅驾驭一件器物可{{
        focusedControlDescription(game)
      }}。多器共享一回合行动，按各器特性配合。
    </p>
    </details><p v-if="control.remaining < 4">
      余量
      {{ control.remaining }}；可先收回不需要的器物，或回洞府凝神、服养神药。
    </p>
    <button
      v-if="game.journey.equipped"
      :disabled="
        busy || !!reason({ kind: 'withdraw', item: game.journey.equipped })
      "
      @click="act({ kind: 'withdraw', item: game.journey.equipped })"
    >
      收回主器 · {{ getEquipment(game.journey.equipped).name }}
    </button><small v-if="game.journey.equipped">{{ reason({ kind: 'withdraw', item: game.journey.equipped }) }}</small>
    <details v-if="game.treasures.last"><summary>回看上次器物操作</summary><p>{{ game.treasures.last }}</p></details>
    <div v-if="game.realm >= 2" class="treasure-grid">
      <article v-for="id in artifacts" :key="id">
        <div><ItemArt :id="id" :size="72" /></div>
        <h4>{{ getEquipment(id).name }}</h4>
        <p>
          法宝 · 占用容量 {{ controlCosts[id] }} · 伤害 +{{
            getEquipment(id).damage * unit
          }}、护体 +{{ getEquipment(id).armor * unit }}
        </p>
        <div>
          <p v-if="id === 'tideBlade'">
            守势或辨影后正确反击：伤害+{{ 10 * unit }}、承伤+{{
              2 * unit
            }}，连攻不触发。先在外海读旧器谱，再赴离照可选器室争胚、温养。
          </p>
          <p v-else-if="id === 'tideSeal' && game.itemGrowth.golden.seal">
            潮图续炼：正确守势承伤−{{ 3 * unit }}，已计入行动预览。
          </p>
          <p v-else-if="id === 'spiritPearl' && game.itemGrowth.golden.pearl">
            拓本续炼：正确辨影承伤−{{ 3 * unit }}，已计入行动预览。
          </p>
          <p>
            {{
              inspectEquipment(game, id).rank
                ? game.treasures.artifacts.includes(id) ? "已出战" : "已取得；是否可出战见下方提示"
                : "需从秘境争取，此处不出售"
            }}
          </p>
          <details v-if="loadoutPreviews[id]"><summary>比较装配前后</summary><p>{{ loadoutPreviews[id] }}</p></details>
        </div>
        <button
          :disabled="busy || !!reason({ kind: 'deploy', item: id })"
          @click="act({ kind: 'deploy', item: id })"
        >
          出战法宝
        </button>
        <small>{{ reason({ kind: "deploy", item: id }) }}</small>
        <div>
          <button
            v-if="game.treasures.artifacts.includes(id)"
            :disabled="busy || !!reason({ kind: 'withdraw', item: id })"
            @click="act({ kind: 'withdraw', item: id })"
          >
            收回此宝
          </button><small v-if="game.treasures.artifacts.includes(id)">{{ reason({ kind: 'withdraw', item: id }) }}</small>
        </div>
      </article>
    </div>
    <div class="treasure-grid">
      <article v-for="id in treasureIds" :key="id">
        <div><ItemArt :id="id" :size="72" /></div>
        <h4>{{ treasures[id].name }}</h4>
        <p>
          {{ treasures[id].quality }} · {{ equipmentCategoryLabel(id) }} ·
          {{
            game.treasures.owned[id] === 2
              ? "已精炼"
              : game.treasures.owned[id]
                ? "未精炼"
                : "未持有"
          }}
        </p>
        <div>
          <p>{{ auxiliaryTurnDescription(id, game.treasures.owned[id] || 1, unit) }}。占用容量 {{ controlCosts[id] }}。</p>
          <p v-if="game.realm === 1 && id === 'bell'">守势后正确换招可再减承伤，连守不触发。</p>
          <p v-if="game.realm === 1 && id === 'mirror'">守势或反击后正确辨影可再增伤，连续辨影不触发。</p>
          <p v-if="game.treasures.owned[id]" class="refinement-effect">
            {{ game.treasures.owned[id] === 2 ? "精炼所得" : "精炼可得" }} · {{ auxiliaryRefinement(id, unit) }}
          </p>
          <details v-if="loadoutPreviews[id]"><summary>比较装配前后</summary><p>{{ loadoutPreviews[id] }}</p></details>
        </div>
        <template v-if="!game.treasures.owned[id]">
          <button
            :disabled="busy || !!reason({ kind: 'commission', item: id })"
            @click="act({ kind: 'commission', item: id })"
          >
            委托炼制 · {{ formatStones(treasures[id].price) }}灵石 / 一月
          </button>
          <small>{{ reason({ kind: "commission", item: id }) }}</small>
          <div></div>
        </template>
        <template v-else>
          <button
            :disabled="busy || !!reason({ kind: 'equip', item: id })"
            @click="act({ kind: 'equip', item: id })"
          >
            {{ game.treasures.equipped.includes(id) ? "已装配" : "装配辅器" }}
          </button>
          <small v-if="!game.treasures.equipped.includes(id)">{{ reason({ kind: "equip", item: id }) }}</small>
          <div>
            <button
              v-if="game.treasures.equipped.includes(id)"
              :disabled="busy || !!reason({ kind: 'withdraw', item: id })"
              @click="act({ kind: 'withdraw', item: id })"
            >
              收回此器
            </button>
            <button
              v-if="game.treasures.owned[id] < 2"
              :disabled="busy || !!reason({ kind: 'refine', item: id })"
              @click="act({ kind: 'refine', item: id })"
            >
              精炼 ·
              {{
                formatStones(
                  treasureQuote(game, { kind: "refine", item: id }).stones,
                )
              }}灵石 / 玄铁料 1 / 一月
            </button>
            <small v-if="game.treasures.owned[id] < 2">{{
              reason({ kind: "refine", item: id })
            }}</small>
          </div>
        </template>
      </article>
    </div>
    <button
      v-if="game.treasures.equipped.length"
      :disabled="busy || !!reason({ kind: 'unequip' })"
      @click="act({ kind: 'unequip' })"
    >
      卸下辅器
    </button>
  </section>
</template>
<style scoped>
.treasure-panel button:disabled {
  color: #c5c8be;
  background: #25342e;
  border-color: #68746a;
  opacity: 1;
}
.treasure-panel h3 {
  font-size: 1.2rem;
}
.treasure-panel h4 {
  font-size: 1.05rem;
}
.auction-scene {
  width: 100%;
  max-height: 220px;
  object-fit: cover;
  border-radius: 6px;
}
.treasure-panel {
  margin-block: 1rem;
  border-top: 1px solid #8c795b;
  padding-top: 1rem;
}
.treasure-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 220px), 1fr));
  gap: 1rem;
}
.treasure-grid article,
.auction {
  padding: 1rem;
  background: rgba(10, 18, 22, 0.35);
  border: 1px solid #8c795b;
  border-radius: 8px;
}
.treasure-grid article {
  display: grid;
  grid-row: span 7;
  grid-template-rows: subgrid;
  row-gap: 0.65rem;
  min-width: 0;
}
.treasure-grid article h4,
.treasure-grid article p {
  margin: 0;
}
.treasure-grid article p + p {
  margin-top: 0.5rem;
}
.treasure-grid article > button {
  margin: 0;
  width: 100%;
}
.refinement-effect { color: #e4ce94; }
.treasure-panel small {
  display: block;
}
.treasure-panel button {
  margin: 0.25rem;
  white-space: normal;
}
.treasure-panel input {
  width: 8rem;
  max-width: 100%;
  margin: 0.5rem;
}
.auction li {
  padding-block: 0.6rem;
}
.treasure-panel p {
  line-height: 1.65;
}
</style>
