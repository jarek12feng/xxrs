<script setup lang="ts">
import { computed } from "vue";
import type { Intent, State } from "../core";
import GrowthPreview from "../GrowthPreview.vue";
import ItemArt from "../presentation/ItemArt.vue";
import { techniqueHint } from "./catalog";
import { formatStones } from "../economy";
import { techniqueCosts, techniqueStudyRequired, mainMoveCost, techniques, techniqueChangeError, type Technique } from "./index";

const props = defineProps<{ game: State; id: Technique; locked: boolean; trainingError?: string }>();
const emit = defineEmits<{ act: [intent: Intent] }>();
const technique = computed(() => techniques[props.id]);
const moveCost = computed(() => mainMoveCost(props.game, props.id));
const known = computed(() => props.game.journey.known.includes(props.id));
const equipped = computed(() => props.game.journey[technique.value.slot] === props.id);
const previous = computed(() => props.game.journey[technique.value.slot]);
const rank = computed(() => props.game.growth.training[props.id]);
const canImprove = computed(() => rank.value < (props.game.realm ? 2 : 1));
const learningError = computed(() => techniqueChangeError(props.game, { kind: "learn", id: props.id }));
const cost = computed(() => known.value ? techniqueCosts.train : techniqueCosts.learn);
const shortage = computed(() => {
  const { study, stones, herbs } = props.game;
  const missing = [];
  if (study < techniqueStudyRequired) missing.push("心得 " + (techniqueStudyRequired - study));
  if (stones < cost.value.stones) missing.push("灵石 " + formatStones(cost.value.stones - stones));
  if (herbs < cost.value.herbs) missing.push("灵草 " + (cost.value.herbs - herbs));
  return missing.length ? "还差" + missing.join("、") : "";
});
</script>

<template>
  <article class="technique-card">
    <h3><ItemArt :id="id" :size="42" /><span>{{ technique.name }} <small>{{ technique.slot === "main" ? "主修" : "辅修" }}</small></span></h3>
    <div>
      <p v-if="known">{{ equipped ? "装配中" : "未装配" }} · {{ ["入门", "熟练", "通达"][rank] }}
        <template v-if="!equipped && previous"> · 装配将替下{{ techniques[previous].name }}</template>
      </p>
      <p v-else>求教后须另行装配。</p>
      <p class="move-cost" v-if="moveCost">{{ moveCost }}</p>
      <p v-else>{{ techniqueHint(game, id) }}</p>
    </div>
    <div class="technique-actions">
      <template v-if="known">
        <button v-if="!equipped" :disabled="locked" @click="emit('act', { type: 'equip', technique: id })">装配{{ technique.name }}</button>
        <button v-if="canImprove" :disabled="locked || !!trainingError"
          @click="emit('act', { type: 'trainTechnique', technique: id })">
          研修{{ technique.name }} · {{ formatStones(cost.stones) }}灵石 · 灵草 {{ cost.herbs }}
        </button>
        <small v-if="!canImprove">{{ rank === 2 ? "已修至通达" : "筑基后可研修至通达" }}</small>
      </template>
      <template v-else>
        <button :disabled="locked || !!learningError" @click="emit('act', { type: 'learn', technique: id })">
          坊市求教 · {{ formatStones(cost.stones) }}灵石
        </button>
      </template>
      <small v-if="locked">先处理眼前的行程或交锋。</small>
      <template v-else-if="!known || canImprove">
        <small><span v-if="shortage" class="shortage">{{ shortage }}{{ game.study < techniqueStudyRequired ? '，可在洞府研读' : '' }} · </span>需心得 {{ techniqueStudyRequired }}（不扣除）</small>
      </template>
    </div>
    <GrowthPreview v-if="known && canImprove" class="training-preview" :game="game" :request="{ kind: 'training', id }" compact />
    <details class="technique-details">
      <summary>查看功法效果与数值变化</summary>
      <p v-if="moveCost">{{ techniqueHint(game, id) }}</p>
      <GrowthPreview :game="game" :request="{ kind: 'technique', id }" compact />
    </details>
  </article>
</template>

<style scoped>
.technique-card { grid-template-columns: minmax(0, 1fr); padding: 6px 0 0; border: 0; }
.modal .technique-card > h3 { display: flex; align-items: center; gap: 10px; margin: 0; }
.technique-card > div p { font-size: .95em; line-height: 1.6; }
.technique-card .technique-actions button { white-space: normal; font-size: 1em; }
.technique-card .technique-actions button:hover:not(:disabled) { color: #ffefcb; background: #38614d; }
.technique-card small { color: #d4c6a8; }
.technique-card .shortage { color: #ffbd97; }
.technique-card .training-preview { min-width: 0; margin: 0; padding: 4px 8px; font-size: .92em; }
.technique-details { margin: 0; color: #d6c79c; font-size: .92em; }
.technique-card .move-cost { line-height: 1.55; max-width: 36em; text-wrap: pretty; }
.technique-details summary { cursor: pointer; }
</style>
