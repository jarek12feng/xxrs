<script setup lang="ts">
import { materialNames, materialStock, type MaterialTier } from "./economy/realm";
import { formatStones } from "./economy";
import ItemGrowthPanel from "./item-growth/ItemGrowthPanel.vue";
import { equipmentCategoryLabel } from "./equipment";
import { treasureQuote } from "./treasures/rules";
import { controlCapacity, senseLimit } from "./spirit";
import { medicineCategoryLabel, dailyMedicineQuote } from "./medicines";
import TreasurePanel from "./treasures/TreasurePanel.vue";
import GrowthPreview from "./GrowthPreview.vue";
import { workshopQuote } from "./workshop/rules";
import { products } from "./workshop/catalog";
import { temperInfo } from "./workshop/state";
import { foundationGoal } from "./foundation";
import ItemArt from "./presentation/ItemArt.vue";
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
}>();
const emit = defineEmits<{
  act: [intent: Intent];
  forge: [];
  breakthrough: [];
}>();
const category = ref("全部"),
  selected = ref("herbs");
const items = computed(() => [
  ...([1,2,3] as MaterialTier[]).filter(tier => props.game.realm >= tier || materialStock(props.game,tier)>0).map(tier => ({id:`material-${tier}`,name:materialNames[tier],category:"材料",purpose:"炼丹与温养",count:materialStock(props.game,tier),description:"采药所得的分境灵材，可用于对应丹方和法宝培养；普通灵草不能替代。"})),
  {
    id: "herbs",
    name: "灵草",
    category: "材料",
    purpose: "",
    count: props.game.herbs,
    description: "用于炼丹、炼器与救治。具体耗用，动手前便写明。",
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
const visible = computed(() =>
  items.value.filter(
    (i) => category.value === "全部" || i.category === category.value,
  ).sort((a, b) => Number(b.count > 0) - Number(a.count > 0)),
);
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
    药性未散：第
    {{ game.growth.lastMedicineMonth + 3 }} 月可再次服养神药；回春散不受影响。
  </p>
  <p>
    <ItemArt id="stones" :size="32" /> 灵石 {{ formatStones(game.stones) }} · 当前灵器：{{
      game.journey.equipped ? relics[game.journey.equipped].name : "未装备"
    }}
  </p>
  <details class="storage-tools"><summary>容器载荷与旧器重铸</summary><ItemGrowthPanel :game="game" :busy="busy" @act="emit('act',$event)" /></details>
  <nav class="panel-tabs" aria-label="物品分类">
    <button
      v-for="tab in ['全部', '装备', '丹药', '材料', '法宝']"
      :aria-pressed="category === tab"
      @click="category = tab"
    >
      {{ tab }}
    </button>
  </nav>
  <div v-if="category !== '法宝'" class="inventory-layout">

    <div class="item-grid">
      <button
        v-for="entry in visible"
        :key="entry.id"
        :aria-pressed="item?.id === entry.id"
        @click="selected = entry.id"
      >
        <ItemArt
          :id="(entry.id === 'sword' || entry.id === 'vial') && game.itemGrowth.reforged[entry.id] ? `reforged-${entry.id}` : entry.id"
          :tier="
            entry.id === 'sword' || entry.id === 'vial'
              ? game.journey.relics[entry.id]
              : 0
          "
        /><strong>{{ entry.name }}</strong
        ><small>× {{ entry.count }}</small>
      </button>
      <p v-if="!visible.length">尚未获得此类物品。</p>
    </div>
    <section v-if="item" class="item-detail">
      <ItemArt
        :id="(item.id === 'sword' || item.id === 'vial') && game.itemGrowth.reforged[item.id] ? `reforged-${item.id}` : item.id"
        :size="128"
        :tier="
          item.id === 'sword' || item.id === 'vial'
            ? game.journey.relics[item.id]
            : 0
        "
      />
      <small
        >{{ item.category
        }}<template v-if="item.purpose"> · {{ item.purpose }}</template></small
      >
      <h3>{{ item.name }}</h3>
      <p>{{ item.description }}</p>
      <template v-if="item.id === 'vial' || item.id === 'sword'">
        <p>
          器纹：{{ temperInfo(game.workshop, item.id).name }} ·
          {{ temperInfo(game.workshop, item.id).hint }}
        </p>
        <p>
          {{
            game.journey.relics[item.id] === 2 ? "二阶精炼灵器" : "一阶普通灵器"
          }}
        </p>
        <GrowthPreview :game="game" :request="{ kind: 'relic', id: item.id }" />
        <button
          :disabled="
            busy ||
            !!treasureQuote(game, { kind: 'deploy', item: item.id }).error
          "
          @click="emit('act', { type: 'equipRelic', relic: item.id })"
        >
          {{ game.journey.equipped === item.id ? "已装备" : "装备" }}
        </button>
        <small>{{
          treasureQuote(game, { kind: "deploy", item: item.id }).error
        }}</small>
      </template>
      <template
        v-if="
          item.id === 'healing' || item.id === 'clarity' || item.id === 'spirit'
        "
      >
        <GrowthPreview
          v-if="item.id === 'healing'"
          :game="game"
          :request="{ kind: 'healing' }"
        />
        <details class="medicine-crafting"><summary>补炼{{ item.name }} · 查看丹方与成本</summary>
        <p>
          丹方：{{ craft?.cost }}，需心得 {{ craft?.study }}，炼制耗时
          {{ craft?.months }}
          月。养神药共用三月药性间隔；回春散可即时疗伤。
        </p>
        <button
          :disabled="busy || !!craft?.error"
          @click="emit('act', { type: 'brew', medicine: item.id })"
        >
          炼制{{ item.name }}
        </button>
        <small>{{ craft?.error }}</small></details>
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
  <TreasurePanel v-if="category === '法宝'" :game="game" :busy="busy" @act="emit('act', $event)" />
  <button @click="emit('forge')">前往丹药与法器准备 · 采购、委托与刻纹</button>
</template>
