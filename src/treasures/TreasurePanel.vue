<script setup lang="ts">
import { fieldHistory } from "../equipment/field-history";
import {vaultNote,vaultPrize} from "../sect-return/reward";
import { loadoutPreview } from "../feedback/loadout-preview";
import { activeCombatScale } from "../combat";
import { formatStones } from "../economy";
import {
  auxiliaryRefinement,
  auxiliaryTurnDescription,
  equipmentCategoryLabel,
  equipmentControl,
  artifactIds as artifacts,
  artifactPairs,
  artifactSense,
  controlCosts,
  controlDescription,
  focusedControlDescription,
  getEquipment,
  inspectEquipment,
  type EquipmentId,
} from "../equipment";
import AuctionNotices from "../auction/AuctionNotices.vue";
import AuxiliaryTrial from "./AuxiliaryTrial.vue";
import { computed, ref } from "vue";
import LoadoutComparison from "./LoadoutComparison.vue";
import "../presentation/collection.css";
import { type State, type Intent } from "../world";
import ItemArt from "../presentation/ItemArt.vue";
import { inventoryArtId } from "../presentation/art";
import { treasures, treasureIds } from "./catalog";
import { treasureQuote, type TreasureAction } from "./rules";
const props = defineProps<{ game: State; busy: boolean; inBag?: boolean }>();
const emit = defineEmits<{ act: [intent: Intent] }>();
const unit = computed(() => activeCombatScale(props.game));
const control = computed(() => equipmentControl(props.game));
const pairs = computed(() => artifactPairs(props.game));
const chosen = ref<EquipmentId>();
const entries = computed(() => [
  ...(props.game.realm >= 2 ? artifacts : []), ...treasureIds,
].map(id => ({ id, ...inspectEquipment(props.game, id) })));
const selected = computed(() => entries.value.find(entry => entry.id === chosen.value)
  ?? entries.value.find(entry => entry.active)
  ?? entries.value.find(entry => entry.rank) ?? entries.value[0]);
const mainPreview = computed(() => props.game.journey.equipped
  ? loadoutPreview(props.game, { kind: "withdraw", id: props.game.journey.equipped })
  : "");
function artifactStatus(id: typeof artifacts[number]) {
  const s = props.game;
  const item = inspectEquipment(s, id);
  if (item.active) return "已出战";
  if (item.rank && !item.error) return "温养已成，尚在行囊中。";
  if (id === "tideBlade") {
    if (item.rank) return "已取剑胚。去古渡或离照港的温养台，养合剑身上的裂痕。";
    if (!s.itemGrowth.golden.heard) return "去古渡或离照港翻阅旧器谱，打听剑胚的下落。";
    return s.lizhao.outerCleared ? "石道已通。回离照港，找药船修士入器室争剑胚。" : "剑胚封在器室里，先走通离照的分潮石道。";
  }
  if (id === "spiritPearl") return item.rank ? "定神珠已到手，回安全处温养。" : "归潮秘境外殿有蜃母守珠。";
  if (item.rank) return "镇潮印已到手，回安全处温养。";
  if (s.outerSea.cleared === 1) return s.outerSea.reward === "manual"
    ? "镇潮印尚未解封，须先取回内府记录。"
    : "外府已通，回古渡分取镇潮印或澄息篇。";
  return "去退潮遗迹外府，寻镇潮印。";
}
const reason = (action: TreasureAction) =>
  treasureQuote(props.game, action).error;
function act(action: TreasureAction) {
  // Keep the inspected item selected when withdrawing the default active item.
  chosen.value ??= selected.value?.id;
  emit("act", { type: "treasure", action });
}
</script>
<template>
  <section class="treasure-panel" aria-label="随身宝物">
    <div class="control-line">
      <span v-if="!inBag">灵石 {{ formatStones(game.stones) }}</span>
      <strong>{{ controlDescription(game) }}</strong>
      <span>余量 {{ control.remaining }}<template v-if="game.realm >= 2"> · 法宝出战 {{ game.treasures.artifacts.length }} / 2</template></span>
    </div>
    <div class="capacity-track" aria-hidden="true"><i :style="{width: control.used / control.capacity * 100 + '%'}" /></div>
    <div class="collection-layout">
      <div>
        <div class="collection-grid" role="group" aria-label="选取器物">
          <button v-for="entry in entries" :key="entry.id" :class="{ absent: !entry.rank }"
            :aria-pressed="entry.id === selected?.id" @click="chosen = entry.id">
            <span v-if="entry.active" class="equipped-seal">出战</span>
            <ItemArt :id="inventoryArtId(game, entry.id)" :size="56" />
            <strong>{{ entry.definition.name }}</strong>
            <small>{{ entry.rank ? '占用 ' + controlCosts[entry.id] : '未持有' }}</small>
          </button>
        </div>
        <p class="control-tip">交锋与途中不能更换。<template v-if="control.remaining < 4">可收回器物，或回洞府凝神、服养神药。</template></p>
        <button
          v-if="game.journey.equipped"
          :disabled="
            busy || !!reason({ kind: 'withdraw', item: game.journey.equipped })
          "
          @click="act({ kind: 'withdraw', item: game.journey.equipped })"
        >
          收回主器 · {{ getEquipment(game.journey.equipped).name }}
        </button><small v-if="game.journey.equipped">{{ reason({ kind: 'withdraw', item: game.journey.equipped }) }}</small>
        <details v-if="mainPreview"><summary>比较收回主器前后</summary><p>{{ mainPreview }}</p></details>
        <template v-if="game.treasures.equipped.length">
          <button :disabled="busy || !!reason({ kind: 'unequip' })" @click="act({ kind: 'unequip' })">卸下辅器</button>
          <small>{{ reason({ kind: 'unequip' }) }}</small>
        </template>
        <details><summary>器物品阶 · 灵器 → 法宝 → 灵宝 → 通天灵宝</summary>
          <p>精炼提升同一件器物的威力，品阶不变。主器、辅器与法宝须出战才生效，结契灵器随招式响应。</p>
        </details>
        <details v-if="game.realm >= 2">
          <summary>双法宝搭配 · 神识 {{ game.sense }}</summary>
          <p>保留当前主器和辅器，换上以下两件所需的总容量。只算容量，法宝仍须取得并温养。每合只能主动出一招。</p>
          <p v-for="pair in pairs" :key="pair.name">{{ pair.name }} · {{ pair.required }} / {{ control.capacity }} · {{
            pair.excess ? '超出上限，须腾出至少 ' + pair.excess + ' 点' : pair.shortfall ? '还差 ' + pair.shortfall + ' 点' : '容量足够'
          }}</p>
          <p>灵器另可结契一件，灵宝与通天灵宝共用一个出战位。这两项不占御器容量。</p>
        </details>
        <details><summary>御器容量与单器专精</summary>
          <p>初始容量 4，神识每 3 点增加 1，最高 22。器物入袋后需自行出战。有效神识达到 18 后，仅驾驭一件器物可{{ focusedControlDescription(game) }}。多器共享一回合行动。</p>
        </details>
        <AuctionNotices :game="game" />
        <details v-if="game.treasures.last"><summary>回看上次器物操作</summary><p>{{ game.treasures.last }}</p></details>
      </div>
      <div class="collection-detail">
        <div v-if="game.realm >= 2" class="treasure-grid">
          <article v-for="id in artifacts" :key="id" v-show="selected?.id === id">
            <ItemArt :id="inventoryArtId(game, id)" :size="58" />
            <h4>{{ getEquipment(id).name }}</h4>
            <p v-if="vaultPrize(game)?.tool===id">{{vaultNote(game)}}</p>
            <p>
              金丹起 · 神识 {{ game.sense }} / {{ artifactSense[id] }} · 温养后可出战至飞升。占用容量 {{ controlCosts[id] }} · 器物原值（境界加成前）伤害 +{{
                getEquipment(id).damage * unit
              }}、护体 +{{ getEquipment(id).armor * unit }}
            </p>
            <div>
              <p v-if="id === 'tideBlade'">
                守势或辨影后正确反击：伤害+{{ 10 * unit }}、承伤+{{
                  2 * unit
                }}，连攻不触发。
              </p>
              <p v-else-if="id === 'tideSeal' && game.itemGrowth.golden.seal">
                潮图续炼：正确守势承伤−{{ 3 * unit }}，已计入行动预览。
              </p>
              <p v-else-if="id === 'spiritPearl' && game.itemGrowth.golden.pearl">
                拓本续炼：正确辨影承伤−{{ 3 * unit }}，已计入行动预览。
              </p>
              <p>{{ artifactStatus(id) }}</p>
              <p v-for="mark in fieldHistory(game, id)" :key="mark">{{ mark }}</p>
            </div>
            <LoadoutComparison v-if="!inspectEquipment(game, id).error" :item="id"
              :game="game" :busy="busy" @withdraw="act({ kind: 'withdraw', item: $event })">
              <div v-if="!game.treasures.artifacts.includes(id)" class="direct-deploy">
                <button :disabled="busy || !!reason({ kind: 'deploy', item: id })" @click="act({ kind: 'deploy', item: id })">出战法宝</button>
                <small>{{ reason({ kind: "deploy", item: id }) }}</small>
              </div>
            </LoadoutComparison>
            <template v-if="game.treasures.artifacts.includes(id)">
              <button :disabled="busy || !!reason({ kind: 'withdraw', item: id })" @click="act({ kind: 'withdraw', item: id })">收回此宝</button>
              <small>{{ reason({ kind: "withdraw", item: id }) }}</small>
            </template>
          </article>
        </div>
        <div class="treasure-grid">
          <article v-for="id in treasureIds" :key="id" v-show="selected?.id === id">
            <ItemArt :id="id" :size="58" />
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
            </div>
            <template v-if="!game.treasures.owned[id]">
              <button
                :disabled="busy || !!reason({ kind: 'commission', item: id })"
                @click="act({ kind: 'commission', item: id })"
              >
                委托炼制 · {{ formatStones(treasures[id].price) }}灵石 / 一月
              </button>
              <small>{{ reason({ kind: "commission", item: id }) }}</small>
            </template>
            <template v-else>
              <LoadoutComparison :item="id" :game="game" :busy="busy" @withdraw="act({ kind: 'withdraw', item: $event })">
                <div v-if="!game.treasures.equipped.includes(id)" class="direct-deploy">
                  <button
                    :disabled="busy || !!reason({ kind: 'equip', item: id })"
                    @click="act({ kind: 'equip', item: id })"
                  >
                    装配辅器
                  </button>
                  <small>{{ reason({ kind: "equip", item: id }) }}</small>
                </div>
              </LoadoutComparison>
              <AuxiliaryTrial v-if="game.treasures.equipped.includes(id)" :key="game.treasures.owned[id]"
                :game="game" :item="id" :busy="busy" />
              <div>
                <button
                  v-if="game.treasures.equipped.includes(id)"
                  :disabled="busy || !!reason({ kind: 'withdraw', item: id })"
                  @click="act({ kind: 'withdraw', item: id })"
                >
                  收回此器
                </button>
                <small v-if="game.treasures.equipped.includes(id)">{{ reason({ kind: "withdraw", item: id }) }}</small>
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
      </div>
    </div>
  </section>
</template>
<style scoped>
.treasure-panel button:disabled {
  color: #c5c8be;
  background: #25342e;
  border-color: #68746a;
  opacity: 1;
}
.control-line { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 8px; color: #ead3a2; }
.capacity-track { height: 4px; background: #0b1a16; margin: 8px 0 14px; }
.capacity-track i { display: block; height: 100%; background: linear-gradient(90deg, #418b78, #b0dcc1); }
.treasure-panel .collection-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); }
.treasure-panel .collection-detail { padding: 12px 16px; }
.treasure-panel .treasure-grid button { margin: 2px; padding: 6px 10px; }
.treasure-panel details { margin-top: 10px; }
.treasure-panel summary { cursor: pointer; }
.treasure-panel .control-tip { margin: 10px 0; font-size: .9em; }
.treasure-grid article > .item-art { float: right; margin-left: 6px; }
.treasure-grid article h4 { margin: 0 0 5px; font-size: 1.15em; color: #f5d6a0; letter-spacing: .1em; }
.treasure-grid article p { margin: 4px 0; font-size: .94em; line-height: 1.55; }
.treasure-grid article > div { clear: both; }
.treasure-grid article .refinement-effect { color: #e4ce94; }
.treasure-panel small { display: block; }
.treasure-panel button { white-space: normal; }
.treasure-panel .collection-grid button:hover { background: #4f5c41; }
</style>
