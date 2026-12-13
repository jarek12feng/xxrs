<script setup lang="ts">
import { useId } from "vue";
import { techniques, type Intent, type State } from "./core";
import { learningBlocked } from "./learning";
import { springMedicineHerbs } from "./road";
import { mainMoveCost } from "./techniques";
import { techniqueHint } from "./techniques/catalog";

const props = defineProps<{ game: State; busy: boolean }>();
const emit = defineEmits<{ act: [intent: Intent] }>();
const prefix = useId();
const manuals = [
  { id: "spring", move: "守势", use: "平日可采药。" },
  { id: "blade", move: "反击", use: "平日可练剑。" },
  { id: "breath", move: "辨影", use: "炼气时做工也能积修为。" },
] as const;
</script>

<template>
  <div class="manual-gifts">
    <p class="terms">任选一册作主修，无需灵石。可在药坪试招，日后也能换。</p>
    <p v-if="props.game.journey.main" class="terms">将换下{{ techniques[props.game.journey.main].name }}，原功法仍保留。</p>
    <div v-for="manual in manuals" :key="manual.id" class="gift-option">
      <img :src="`/art/items/manual-${manual.id}.webp`" alt="" />
      <div class="entry">
        <div class="heading"><strong>{{ techniques[manual.id].name }}</strong><span>{{ manual.move }}</span></div>
        <span :id="prefix + '-' + manual.id" class="use">{{ mainMoveCost(game, manual.id) }}{{ manual.use }}<template v-if="manual.id === 'spring' && !game.adventure.road.map">补图前去坊市重配受潮的伤药，只需补 {{ springMedicineHerbs }} 株灵草。</template><em v-if="game.journey.known.includes(manual.id)">已学，折 20 下品灵石。</em></span>
      </div>
      <button
        type="button"
        :aria-describedby="prefix + '-' + manual.id"
        :disabled="busy || learningBlocked(game)"
        @click="emit('act', { type: 'learning', choice: manual.id, equip: true })"
      >
        学会并主修<span class="visually-hidden"> · {{ techniques[manual.id].name }}</span>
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
.heading { display: flex; align-items: baseline; gap: 12px; }
.heading strong { color: #f5e4bb; font-size: 17px; }
.heading > span { color: #d5c69d; font-size: 13px; }
.manual-gifts .use { display: block; font-size: 14px; line-height: 1.5; }
.use em { font-style: normal; color: #f2d29d; }
.effects { color: #ddcdaa; font-size: 13px; }
.effects summary { cursor: pointer; }
.effects p { padding-top: 6px; line-height: 1.6; }
.visually-hidden { position: absolute; width: 1px; height: 1px; clip-path: inset(50%); overflow: hidden; }
</style>
