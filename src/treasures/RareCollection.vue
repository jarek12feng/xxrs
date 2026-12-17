<script setup lang="ts">
import { computed } from "vue";
import type { State, Intent } from "../world";
import { bondGrowth } from "../feedback/combat-growth";
import CombatGrowth from "../feedback/CombatGrowth.vue";
import { rareRelics } from "../combat";
import { treasureQuote } from "./rules";
const props = defineProps<{ game: State; busy: boolean }>();
defineEmits<{ act: [intent: Intent] }>();
const items = computed(() =>
  props.game.treasures.rare?.found.map((id) => {
    const active = props.game.treasures.rare?.bonded === id;
    const action = { kind: "bond" as const, item: active ? null : id };
    return { id, ...rareRelics[id], active, action, trial: active ? undefined : bondGrowth(props.game, id), error: treasureQuote(props.game, action).error };
  }),
);
</script>
<template>
  <details v-if="items?.length" class="relics">
    <summary>奇遇灵器 · {{ items.find((i) => i.active)?.name ?? "未结契" }}　{{ items.length }} / 3</summary>
    <p>同时只结一契，随招式发动，不占御器容量。换契不耗年月。试招对照同招未结契时的变化。</p>
    <article v-for="item in items" :key="item.id">
      <img :src="'/art/' + item.art + '.webp'" alt="" />
      <div>
        <strong>{{ item.name }} {{ item.active ? "· 已结契" : "" }}</strong>
        <p>{{ item.hint }}</p>
        <CombatGrowth v-if="item.trial" :sample="{ ...item.trial, gained: [] }" compact />
        <small v-if="item.error">{{ item.error }}</small>
      </div>
      <button :disabled="busy || !!item.error" @click="$emit('act', { type: 'treasure', action: item.action })">
        {{ item.active ? "解契" : "结契" }} · {{ item.name }}
      </button>
    </article>
  </details>
</template>
<style scoped>
.relics {
  margin: 8px 0;
  padding: 8px 14px;
  border: 1px solid #ac8957;
  border-radius: 5px;
  background: #ad87351a;
}
summary {
  cursor: pointer;
  font-weight: bold;
}
article {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 6px 0;
  border-top: 1px solid #a88d5455;
}
img {
  width: 54px;
  aspect-ratio: 1;
  object-fit: contain;
  border: 1px solid #ae895a;
  border-radius: 50%;
  background: #162829;
}
article div {
  flex: 1;
}
p {
  margin: 0.32em 0;
}
</style>
