<script setup lang="ts">
import { computed, useId } from "vue";
import { techniques, type Intent, type State } from "./core";
import { learningBlocked } from "./learning";
import { springMedicineHerbs } from "./road";
import { mainMoveCost } from "./techniques";
import { rescueWitness } from "./opening-combat/early-craft";
import { teachingPost } from "./recognition/mentors";
import { techniqueHint } from "./techniques/catalog";

const props = defineProps<{ game: State; busy: boolean }>();
const emit = defineEmits<{ act: [intent: Intent] }>();
const prefix = useId();
const witness = computed(() => !props.game.realm && !props.game.qiJourney.gates && rescueWitness(props.game));
const memory = computed(() => {
  const found = props.game.qiJourney.traces ?? [];
  return {
    spring: found.includes("seedShell") ? "炉边裂籽的那一线生机，配灵瓶可催刺。" : "",
    blade: found.includes("splitCone") ? "松枝断口藏的第二道劲，配灵剑可追斩。" : "",
    breath: found.includes("wakeShard") ? "渡口白翎分开的两道水，配灵剑可分雨。" : "",
  };
});
const blocked = computed(() => props.busy || learningBlocked(props.game));
const manuals = [
  { id: "spring", move: "守势", use: "采药 · 吐纳更快" },
  { id: "blade", move: "反击", use: "练剑积剑意", cart: "护车挑绳" },
  { id: "breath", move: "辨影", use: "劳作积修为", cart: "听风辨路" },
] as const;
</script>

<template>
  <div class="manual-gifts">
    <p v-if="witness && !teachingPost(game, 'jian').successor" class="teacher">季衡　“{{ witness.teacher }}”</p>
    <p class="terms">谢礼只选一册，无需灵石。可在药坪试招，日后可换主修。</p>
    <p v-if="game.journey.main" class="terms">现主修{{ techniques[game.journey.main].name }}，改选别册仍保留原功法。</p>
    <div v-for="manual in manuals" :key="manual.id" class="gift-option">
      <img :src="`/art/items/manual-${manual.id}.webp`" alt="" />
      <div :id="prefix + '-' + manual.id" class="entry">
        <div class="heading">
          <strong>{{ techniques[manual.id].name }}</strong>
          <span>{{ manual.move }}</span>
          <small v-if="game.realm === 0">{{ manual.use }}<template v-if="'cart' in manual && !game.adventure.road.map && !game.shortLoops.completed.cart"> · {{ manual.cart }}</template></small>
        </div>
        <span class="use">
          {{ mainMoveCost(game, manual.id) }}
          <template v-if="manual.id === 'spring' && game.realm === 0 && !game.adventure.road.map">坊市续养湿药，只需补 {{ springMedicineHerbs }} 株灵草换图角。</template>
          <em v-if="memory[manual.id] && !game.journey.learning.book">{{ memory[manual.id] }}</em>
          <em v-if="game.journey.known.includes(manual.id)">已学，折 20 下品灵石。</em>
        </span>
      </div>
      <button
        type="button"
        :aria-describedby="prefix + '-' + manual.id"
        :disabled="blocked"
        @click="emit('act', { type: 'learning', choice: manual.id, equip: true })"
      >
        {{ game.journey.known.includes(manual.id) ? "领石并主修" : "学会并主修" }}<span class="visually-hidden"> · {{ techniques[manual.id].name }}</span>
      </button>
    </div>
    <details class="effects">
      <summary>细看三册功效</summary>
      <p v-for="manual in manuals" :key="manual.id"><strong>{{ techniques[manual.id].name }}</strong>　{{ techniqueHint(game, manual.id) }}</p>
    </details>
  </div>
</template>

<style scoped>
.manual-gifts { display: grid; gap: 7px; }
.manual-gifts .teacher { margin: 0; color: #ffe2a0; line-height: 1.5; }
.manual-gifts .terms { margin: 0 0 3px; color: #e8dcc1; line-height: 1.55; }
.manual-gifts .gift-option {
  display: grid;
  padding: 7px 11px;
  grid-template-columns: 43px minmax(0,1fr) auto;
  gap: 10px;
  align-items: center;
  text-align: left;
  border: 1px solid #a5997079;
  border-left: 2px solid #c9b17a;
  background: #233c30;
  color: #f2ead5;
}
.manual-gifts .gift-option button {
  width:auto; margin:0; padding:6px 9px; min-height:40px;
  background:#294839; color:#fff5dc; border:1px solid #b6a16c; border-radius:4px;
}
@media(max-width:600px) {
  .manual-gifts .gift-option {grid-template-columns:43px minmax(0,1fr);row-gap:4px}
  .manual-gifts .gift-option button {grid-column:2;justify-self:start}
}
.manual-gifts .gift-option button:hover:enabled,
.manual-gifts .gift-option button:focus-visible { background: #34513e; border-color: #d5bb86; }
.manual-gifts img { width: 43px; height: 52px; object-fit: contain; }
.entry { min-width: 0; }
.heading { display: flex; flex-wrap: wrap; align-items: baseline; gap: 2px 10px; }
.heading strong { color: #f5e4bb; font-size: 17px; }
.heading > span { color: #f1d18e; font-size: 14px; }
.heading small { color: #bdd9c0; font-size: 13px; }
.manual-gifts .use { display: block; margin-top: .25em; font-size: 14px; line-height: 1.75; text-wrap: pretty; }
.use em { font-style: normal; color: #f2d29d; }
.effects { color: #ddcdaa; font-size: 13px; }
.effects summary { cursor: pointer; }
.effects p { padding-top: 6px; line-height: 1.6; }
.visually-hidden { position: absolute; width: 1px; height: 1px; clip-path: inset(50%); overflow: hidden; }
</style>
