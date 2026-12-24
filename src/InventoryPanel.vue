<script setup lang="ts">
import { gifts, knotEffect } from "./golden-reunion/gifts";
import FirstProof from "./first-proof/FirstProof.vue";
import GearPower from "./feedback/GearPower.vue";
import { loadoutPreview } from "./feedback/loadout-preview";
import { formReading } from "./field-signs/reading";
import PouchLining from "./proof-chronicle/PouchLining.vue";
import ChronicleView from "./proof-chronicle/ChronicleView.vue";
import { pouchName, pouchDescription } from "./proof-chronicle/content";
import { hasFact } from "./proof-chronicle/rules";
import { materialNames, materialStock } from "./economy/realm";
import { formatStones } from "./economy";
import ItemGrowthPanel from "./item-growth/ItemGrowthPanel.vue";
import { equipmentCategoryLabel } from "./equipment";
import { treasureQuote } from "./treasures/rules";
import { controlCapacity, senseLimit } from "./spirit";
import { medicineCategoryLabel, dailyMedicineQuote } from "./medicines";
import RareCollection from "./treasures/RareCollection.vue";
import TreasurePanel from "./treasures/TreasurePanel.vue";
import GrowthPreview from "./GrowthPreview.vue";
import { workshopQuote } from "./workshop/rules";
import { products } from "./workshop/catalog";
import { temperInfo } from "./workshop/state";
import { foundationGoal } from "./foundation";
import ItemArt from "./presentation/ItemArt.vue";
import "./presentation/collection.css";
import SceneResponse from "./SceneResponse.vue";
import type { ActionReceipt } from "./action-feedback";
import { computed, ref } from "vue";
import {
  medicines,
  medicineError,
  relics,
  type State,
  type Intent,
} from "./core";
const props = defineProps<{
  game: State;
  busy: boolean;
  receipt?: ActionReceipt | null;
  initialRelic?: "sword" | "vial";
  initialPouch?: boolean;
  initialEquipment?: boolean;
  initialProof?: boolean;
}>();
const emit = defineEmits<{
  act: [intent: Intent];
  forge: [];
  shrine: [];
  array: [];
  breakthrough: [];
}>();
const initialGear = props.initialEquipment || !!props.initialRelic;
const category = ref(props.initialPouch ? "纪事物" : initialGear ? "装备" : "全部");
const selected = ref<string>(props.initialPouch ? "proof-pouch" : initialGear
  ? props.initialRelic ?? props.game.journey.equipped ?? "" : "herbs");
const withdrawPreview = computed(() => props.game.journey.equipped
  ? loadoutPreview(props.game, { kind: "withdraw", id: props.game.journey.equipped }) : "");
const includeMissing = ref(false);
const realmMaterials = [
  { tier: 1, purpose: "凝丹用药", description: "筑基期采药可得，也可在炉房购入。炼制凝丹丹药时用来辅佐主药。" },
  { tier: 2, purpose: "炼丹与温养", description: "金丹期采药可得，也可在炉房购入。养神丹、化婴丹与法宝温养均需此草。" },
  { tier: 3, purpose: "元婴灵材", description: "元婴期采药可得，也可在炉房购入，收入袋中备用。" },
] as const;
const items = computed(() => [
  ...(hasFact(props.game, 'pouch') ? [{ id: 'proof-pouch', name: pouchName, category: '纪事物', purpose: '', count: 1, description: pouchDescription }] : []),
  ...realmMaterials
    .filter(({ tier }) => props.game.realm >= tier || materialStock(props.game, tier) > 0)
    .map(({ tier, purpose, description }) => ({
      id: `material-${tier}`,
      name: materialNames[tier],
      category: "材料",
      purpose,
      count: materialStock(props.game, tier),
      description,
    })),
  {
    id: "herbs",
    name: "灵草",
    category: "材料",
    purpose: "",
    count: props.game.herbs,
    description: "炼丹、炼器与救治时使用。可在洞府采药，或向坊市购入。",
  },
  {
    id: "pills",
    name: "筑基丹",
    category: "丹药",
    purpose: medicineCategoryLabel("foundation"),
    count: props.game.pills,
    description: "筑基必需一枚，成功或失败都会消耗。遗府通关后可依丹方补炼。",
  },
  ...(["ward", "iron"] as const).map((id) => ({
    id,
    name: products[id].name,
    category: id === "ward" ? "丹药" : "材料",
    purpose: id === "ward" ? medicineCategoryLabel(id) : "",
    count: props.game.workshop[id],
    description: products[id].hint,
  })),
  ...(["healing", "clarity", "spirit"] as const)
    .filter(
      (id) =>
        id !== "spirit" ||
        props.game.realm >= 2 ||
        props.game.growth.medicines.spirit > 0,
    )
    .map((id) => ({
      id,
      name: medicines[id].name,
      category: "丹药",
      purpose: medicineCategoryLabel(id),
      count: props.game.growth.medicines[id],
      description: medicines[id].hint,
    })),
  ...(["vial", "sword"] as const)
    .filter((id) => props.game.journey.relics[id] > 0)
    .map((id) => ({
      id,
      name: relics[id].name,
      category: "装备",
      purpose: equipmentCategoryLabel(id),
      count: 1,
      description: relics[id].hint,
    })),
]);
const categoryItems = computed(() => items.value.filter(
  entry => category.value === "全部" || entry.category === category.value,
));
const held = computed(() => categoryItems.value.filter(entry => entry.count > 0));
const missing = computed(() => categoryItems.value.filter(entry => entry.count === 0));
const visible = computed(() => includeMissing.value ? [...held.value, ...missing.value] : held.value);
const item = computed(
  () => visible.value.find((i) => i.id === selected.value) || visible.value[0],
);
const dosage = computed(() =>
  item.value?.id === "clarity" || item.value?.id === "spirit"
    ? dailyMedicineQuote(props.game, item.value.id)
    : null,
);
const craft = computed(() =>
  item.value?.id === "healing" ||
  item.value?.id === "clarity" ||
  item.value?.id === "spirit"
    ? workshopQuote(props.game, { product: item.value.id, method: "craft" })
    : null,
);
</script>
<template>
  <section class="inventory-panel" aria-label="随身行囊">
    <details v-if="game.goldenStory.reunion.returnKnot" class="su-knot">
      <summary>腕间信物 · 苏婉宁的归潮结</summary>
      <p>双结各留一枚，绳梢还沾着古渡的盐霜。{{ knotEffect }}</p>
      <p v-if="game.goldenStory.reunion.given">婉宁收下了{{ gifts[game.goldenStory.reunion.given].name }}。{{ gifts[game.goldenStory.reunion.given].use }}</p>
    </details>
    <SceneResponse
      v-if="receipt && !receipt.scene"
      :text="receipt.notes[0] || receipt.next"
      :receipt="receipt"
    />
    <p
      v-if="
        game.growth.lastMedicineMonth !== null &&
        game.month < game.growth.lastMedicineMonth + 3
      "
    >
      再过 {{ game.growth.lastMedicineMonth + 3 - game.month }} 个月可服养神药。回春散不受影响。
    </p>
    <div class="inventory-resources">
      <span><ItemArt id="stones" :size="32" /> 灵石 {{ formatStones(game.stones) }}</span>
      <span>当前灵器 · {{ game.journey.equipped ? relics[game.journey.equipped].name : "未装备" }}</span>
      <FirstProof @array="emit('array')" :auto="initialProof" :preferred="initialRelic && relics[initialRelic].name" v-if="['全部','装备','法宝'].includes(category)" :game="game" :busy="busy" />
      <button @click="emit('forge')" title="采购、委托、炼制与刻纹">前往丹药与法器准备</button>
    </div>
    <template v-if="['全部','装备','法宝'].includes(category)">
      <GearPower v-if="game.treasures.ascendant?.active || game.journey.equipped || game.treasures.equipped.length || game.treasures.artifacts.length || game.treasures.rare?.found.length" :game="game" />
      <button v-if="game.realm >= 2" :disabled="busy" @click="emit('shrine')">
        {{ game.treasures.ascendant ? "御使灵宝" : "寻访灵宝" }} · 山河砚与太虚梭
      </button>
      <RareCollection :game="game" :busy="busy" @act="emit('act',$event)" />
    </template>
    <nav class="panel-tabs" aria-label="物品分类">
      <button
        v-for="tab in ['全部', '装备', '丹药', '材料', '法宝', ...(hasFact(game, 'pouch') ? ['纪事物'] : [])]"
        :aria-pressed="category === tab"
        :title="tab === '法宝' ? '法宝、辅器与御器容量' : undefined"
        @click="category = tab"
      >
        {{ tab }}
      </button>
    </nav>
    <div v-if="category !== '法宝'" class="inventory-layout collection-layout">
      <div>
        <div class="inventory-summary">
          <strong>持有 {{ held.length }} 种</strong>
          <label v-if="missing.length" class="inventory-catalog">
            <input v-model="includeMissing" type="checkbox" />
            查看未持有{{ category === '全部' ? '物品' : category }}（{{ missing.length }}）
          </label>
        </div>
        <div class="item-grid collection-grid">
          <button
            v-for="entry in visible"
            :key="entry.id"
            :class="{ absent: !entry.count }"
            :aria-pressed="item?.id === entry.id"
            @click="selected = entry.id"
          >
            <span v-if="game.journey.equipped === entry.id" class="equipped-seal">已装备</span>
            <ItemArt :size="54"
              :id="(entry.id === 'sword' || entry.id === 'vial') && game.itemGrowth.reforged[entry.id] ? `reforged-${entry.id}` : entry.id"
              :tier="
                entry.id === 'sword' || entry.id === 'vial'
                  ? game.journey.relics[entry.id]
                  : 0
              "
            /><strong>{{ entry.name }}</strong><small>{{ entry.count ? `× ${entry.count}` : "未持有" }}</small>
          </button>
        </div>
        <p v-if="!visible.length">{{ category === '装备' ? '尚无主器。可前往丹药与法器准备，查看炼器所需材料。' : '尚未持有此类物品。' }}</p>
      </div>
      <section v-if="item" :key="item.id" class="item-detail collection-detail">
        <header>
          <ItemArt
            :id="(item.id === 'sword' || item.id === 'vial') && game.itemGrowth.reforged[item.id] ? `reforged-${item.id}` : item.id"
            :size="64"
            :tier="
              item.id === 'sword' || item.id === 'vial'
                ? game.journey.relics[item.id]
                : 0
            "
          />
          <div><small
            >{{ item.category
            }}<template v-if="item.purpose"> · {{ item.purpose }}</template></small
          >
          <h3>{{ item.name }}</h3>
          <span>{{ !item.count ? "未持有" : game.journey.equipped === item.id ? "当前已装备" : `持有 × ${item.count}` }}</span>
          </div>
        </header>
        <template v-if="item.id === 'vial' || item.id === 'sword'">
          <p v-if="formReading(game,item.id)" class="form-reading">{{ formReading(game,item.id) }}</p>
          <p>{{ game.journey.relics[item.id] === 2 ? "灵器 · 已精炼" : "灵器 · 未精炼" }} · {{ temperInfo(game.workshop, item.id).name }}</p>
          <template v-if="game.journey.equipped === item.id">
            <button :disabled="busy || !!treasureQuote(game, { kind: 'withdraw', item: item.id }).error"
              @click="emit('act', { type: 'treasure', action: { kind: 'withdraw', item: item.id } })">收回主器</button>
            <small>{{ treasureQuote(game, { kind: 'withdraw', item: item.id }).error }}</small>
            <details v-if="withdrawPreview"><summary>收回后的变化</summary><p>{{ withdrawPreview }}</p></details>
          </template>
          <template v-else>
            <button :disabled="busy || !!treasureQuote(game, { kind: 'deploy', item: item.id }).error"
              @click="emit('act', { type: 'equipRelic', relic: item.id })">
              {{ item.id === initialRelic ? '装配' + item.name : "装备" }}
            </button>
            <small>{{ treasureQuote(game, { kind: 'deploy', item: item.id }).error }}</small>
            <GrowthPreview :game="game" :request="{ kind: 'relic', id: item.id }" highlights />
          </template>
          <details><summary>灵器效果与刻纹</summary>
            <p>{{ item.description }}</p><p>{{ temperInfo(game.workshop, item.id).hint }}</p>
          </details>
        </template>
        <template v-else-if="item.id === 'healing' || item.id === 'clarity' || item.id === 'spirit'">
          <GrowthPreview v-if="item.id === 'healing'" :game="game" :request="{ kind: 'healing' }" highlights />
          <p v-else>{{ item.description }}</p>
          <p v-if="dosage && !dosage.error">
            本次服药后，神识 {{ game.sense }} → {{ game.sense + dosage.sense }}；御器容量
            {{ controlCapacity(game.sense) }} →
            {{ controlCapacity(game.sense + dosage.sense) }}。
            <template
              v-if="
                controlCapacity(game.sense + dosage.sense) < 22 && (Math.floor((game.sense + dosage.sense) / 3) + 1) * 3 <=
                senseLimit(game.realm, game.spirit)
              "
              >下次容量提升需神识
              {{
                (Math.floor((game.sense + dosage.sense) / 3) + 1) * 3
              }}。</template
            >
            <template v-else>已达本境容量上限。</template>
          </p>
          <button
            :disabled="busy || !!medicineError(game, item.id, true)"
            @click="emit('act', { type: 'consume', medicine: item.id })"
          >
            服用{{ item.name }}
          </button>
          <small>{{ medicineError(game, item.id, true) }}</small>
          <details class="medicine-crafting" :open="!item.count">
            <summary>补炼{{ item.name }} · 丹方与成本</summary>
            <p>{{ craft?.cost }} · 需心得 {{ craft?.study }} · 耗时 {{ craft?.months }} 个月</p>
            <button :disabled="busy || !!craft?.error" @click="emit('act', { type: 'brew', medicine: item.id })">
              炼制{{ item.name }}
            </button>
            <small>{{ craft?.error }}</small>
          </details>
        </template>
        <p v-else>{{ item.description }}</p>
        <template v-if="item.id === 'proof-pouch'">
          <PouchLining :measured="hasFact(game, 'pearKnot')" />
          <ChronicleView :game="game" pouch />
        </template>
        <button
          v-if="item.id === 'pills'"
          :disabled="busy || game.realm > 0"
          @click="emit('breakthrough')"
        >
          查看筑基准备
        </button>
        <p v-if="item.id === 'pills'">
          炼气修为 360 与一枚筑基丹缺一不可；每次尝试都消耗丹药。{{
            foundationGoal(game)
          }}
        </p>
      </section>
    </div>
    <TreasurePanel v-if="category === '法宝'" in-bag :game="game" :busy="busy" @act="emit('act', $event)" />
    <details class="storage-tools"><summary>储物容量与旧器重铸</summary><ItemGrowthPanel :game="game" :busy="busy" @act="emit('act',$event)" /></details>
  </section>
</template>

<style scoped>
.inventory-summary, .inventory-resources {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px 18px;
  justify-content: space-between;
  color: #e4d3aa;
}
.inventory-resources { padding-bottom: 8px; border-bottom: 1px solid #b596624d; }
.inventory-panel .inventory-resources button { margin: 0; padding: 6px 12px; font-size: .9em; }
.inventory-summary { margin-bottom: 10px; font-size: .92em; }
.inventory-panel .panel-tabs { flex-wrap: wrap; gap: 5px; margin: 10px 0 16px; }
.inventory-panel .panel-tabs button { padding: 7px 18px; margin: 0; border-color: transparent; background: transparent; }
.inventory-panel .panel-tabs button[aria-pressed="true"] { outline: none; color: #ffe7b6; background: #56452d; border-color: #c3a36c; }
.inventory-panel .panel-tabs button:hover { border-color: #d9bf89; }
.inventory-panel .item-detail header { display: flex; gap: 18px; align-items: center; height: auto; justify-content: flex-start; border-color: #a6996655; }
.inventory-panel .item-detail header h3 { margin: 3px 0; letter-spacing: .12em; }
.inventory-panel .item-detail header span { color: #95dac2; font-size: .9em; }
.inventory-panel .item-detail p { line-height: 1.6; margin: 10px 0; }
.inventory-panel .item-detail button { margin-inline: 0 8px; }
.inventory-panel .item-detail small { display: block; }
.storage-tools { margin-top: 14px; }
.inventory-panel summary { cursor: pointer; color: #e3cb99; }
.item-detail > details { margin-top: 8px; }
.inventory-catalog {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  cursor: pointer;
}
</style>
