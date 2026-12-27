<script setup lang="ts">
import {vaultNote,vaultPrize} from "../sect-return/reward";
import { inheritedNotes } from "./continuity";
import { lineageAccess, lineageArts, lineageReady } from "../combat/lineage-arts";
import { techniqueCombatProfile } from "./index";
import { prizeArts, prizeHint } from "./earned";
import { combatUnit } from "../combat";
import { computed, ref } from "vue";
import { trainingError, type State, type Intent } from "../core";
import { formatStones } from "../economy";
import ItemArt from "../presentation/ItemArt.vue";
import "../presentation/collection.css";
import { techniqueIds, techniques, type Technique } from "./catalog";
import TechniqueCard from "./TechniqueCard.vue";

const props = defineProps<{ game: State; locked: boolean }>();
const emit = defineEmits<{ act: [intent: Intent] }>();
const selected = ref<Technique | undefined>(props.game.companionship.stage === "trial" ? "guard" : undefined);
const legacy = computed(() => inheritedNotes(props.game,combatUnit(props.game.realm)));
const earned = computed(() => prizeArts(props.game));
const lineage = computed(() => {
  const access = lineageAccess(props.game);
  const {main,mainActive} = techniqueCombatProfile(props.game);
  return Object.values(access).flatMap(id => {
    if (!id) return [];
    const art = lineageArts[id];
    const need = lineageReady(id,access,main,mainActive) ? "" : "须启用主修《" + techniques[art.main].name + "》。";
    return [{ name:art.name, hint:art.hint, need }];
  });
});
const slots = computed(() => (["main", "support"] as const).map(slot => ({
  label: slot === "main" ? "主修" : "辅修",
  id: props.game.journey[slot],
})));
const known = computed(() => techniqueIds
  .filter(id => props.game.journey.known.includes(id))
  .map(id => ({
    id,
    error: trainingError(props.game, id),
    equipped: props.game.journey[techniques[id].slot] === id,
  }))
  .sort((a, b) => Number(!!a.error) - Number(!!b.error) || Number(b.equipped) - Number(a.equipped)));
const unlearned = computed(() => techniqueIds.filter(id => !props.game.journey.known.includes(id)));
const current = computed(() => selected.value ?? known.value[0]?.id ?? unlearned.value[0]);
</script>

<template>
  <section class="manuals">
    <details v-if="lineage.length">
      <summary>师承与丹纹 · {{ lineage.map(a => a.name).join("、") }}</summary>
      <p>双方有灵力时可接招，每式耗灵力 2。丹纹随身，换主修仍可用。</p>
      <p v-for="a in lineage" :key="a.name">「{{a.name}}」{{a.hint}}。{{a.need}}</p>
    </details>
    <p v-if="vaultPrize(game)">缄山秘藏 · {{ vaultNote(game) }}</p>
    <details v-if="legacy.length"><summary>随身本领 · {{legacy.map(n=>n.split(" · ")[0]).join("、")}}</summary>
      <p>第二合起，换势用招并看破敌招时生效。与秘藏、实战功诀同合时，优先施展后两者。裂隙中不触发，切磋按场内尺度折算。</p>
      <p v-for="note in legacy" :key="note">{{note}}</p>
    </details>
    <details v-if="earned.length"><summary>实战功诀 · {{ earned.map(a=>a.name).join('、') }}</summary>
      <p>已融入招式，不占主辅修位。以下为本境界战的加成，仍受威压与招式下限影响。</p>
      <p v-for="art in earned" :key="art.name">{{prizeHint(art,combatUnit(game.realm))}}</p>
    </details>
    <div class="manual-slots" role="group" aria-label="当前主辅修">
      <button v-for="slot in slots" :key="slot.label" :disabled="!slot.id"
        :aria-pressed="!!slot.id && slot.id === current" @click="slot.id && (selected = slot.id)">
        <ItemArt v-if="slot.id" :id="slot.id" :size="48" />
        <span>{{ slot.label }}</span>
        <strong>{{ slot.id ? techniques[slot.id].name : "未装配" }}</strong>
        <small v-if="slot.id">{{ ["入门", "熟练", "通达"][game.growth.training[slot.id]] }}</small>
      </button>
    </div>
    <div class="collection-layout">
      <div>
        <section v-if="known.length" aria-label="已习得功法">
          <div class="manual-line">已习得 · {{ known.length }} 册</div>
          <div class="collection-grid">
            <button v-for="book in known" :key="book.id"
              :aria-pressed="current === book.id" @click="selected = book.id">
              <span v-if="book.equipped" class="equipped-seal">{{ techniques[book.id].slot === "main" ? "主修" : "辅修" }}</span>
              <ItemArt :id="book.id" :size="54" />
              <strong>{{ techniques[book.id].name }}</strong>
              <small>{{ ["入门", "熟练", "通达"][game.growth.training[book.id]] }}{{ !book.error ? " · 可研修" : "" }}</small>
            </button>
          </div>
        </section>
        <details v-if="unlearned.length" class="unlearned-techniques" :open="!known.length">
          <summary class="manual-line">坊市求教 · {{ unlearned.length }} 册</summary>
          <div class="collection-grid">
            <button v-for="id in unlearned" :key="id" :aria-pressed="current === id" @click="selected = id">
              <ItemArt :id="id" :size="48" />
              <strong>{{ techniques[id].name }}</strong>
              <small>{{ techniques[id].slot === "main" ? "主修" : "辅修" }}</small>
            </button>
          </div>
        </details>
      </div>
      <div class="collection-detail">
        <div class="manual-budget">
          <span>心得 {{ game.study }} / 4</span><span>灵石 {{ formatStones(game.stones) }}</span><span>灵草 {{ game.herbs }}</span>
        </div>
        <TechniqueCard v-if="current" :key="current" :game="game" :id="current"
          :locked="locked" :training-error="known.find(book => book.id === current)?.error"
          @act="emit('act', $event)" />
      </div>
    </div>
  </section>
</template>

<style scoped>
.manuals .manual-slots {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(260px, 100%), 1fr));
  gap: 6px;
  padding: 12px;
  margin-bottom: 14px;
  border-block: 1px solid #bca27287;
  background: linear-gradient(90deg, #14261eee, #19272755, #14261eee), url("/scenes/moon-terrace.png") center 55% / cover;
}
.manuals .manual-slots button {
  display: flex;
  align-items: center;
  justify-content: center;
  flex-wrap: wrap;
  gap: 10px;
  font-size: 1em;
  color: #e7c681;
  border-radius: 2px;
  background: #14261ecd;
  margin: 0;
}
.manuals .manual-slots button:hover:not(:disabled),
.manuals .manual-slots button[aria-pressed="true"] { border-color: #efc574; background: #3a3724e6; }
.manuals .manual-slots strong { font-size: 1.17em; letter-spacing: .09em; color: #fff3d0; }
.manuals .collection-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); }
.manuals .collection-grid button:hover { border-color: #f2cc88; color: #fff3d0; }
.manual-budget, .manual-line { color: #dfca9d; font-size: .92em; padding-bottom: 8px; }
.manual-budget { display: flex; flex-wrap: wrap; gap: 4px 14px; border-bottom: 1px solid #b7995f44; }
.unlearned-techniques { margin-top: 14px; }
.unlearned-techniques summary { cursor: pointer; }
</style>
