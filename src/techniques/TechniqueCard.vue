<script setup lang="ts">
import { computed } from "vue";
import type { Intent, State } from "../core";
import GrowthPreview from "../GrowthPreview.vue";
import ItemArt from "../presentation/ItemArt.vue";
import { techniqueHint } from "./catalog";
import { techniques, techniqueChangeError, type Technique } from "./index";

const props = defineProps<{ game: State; id: Technique; locked: boolean; trainingError?: string }>();
const emit = defineEmits<{ act: [intent: Intent] }>();
const technique = computed(() => techniques[props.id]);
const known = computed(() => props.game.journey.known.includes(props.id));
const equipped = computed(() => props.game.journey[technique.value.slot] === props.id);
const rank = computed(() => props.game.growth.training[props.id]);
const canImprove = computed(() => rank.value < (props.game.realm ? 2 : 1));
const learningError = computed(() => techniqueChangeError(props.game, { kind: "learn", id: props.id }));
</script>

<template>
  <article class="technique-card">
    <h3><ItemArt :id="id" :size="42" /><span>{{ technique.name }} <small>{{ technique.slot === "main" ? "主修" : "辅修" }}</small></span></h3>
    <div>
      <p v-if="known">{{ equipped ? "装配中" : "未装配" }} · {{ ["入门", "熟练", "通达"][rank] }}</p>
      <details class="technique-details">
        <summary>查看功法效果</summary>
        <p>{{ techniqueHint(game, id) }}</p>
        <GrowthPreview :game="game" :request="{ kind: 'technique', id }" compact />
        <GrowthPreview v-if="known && canImprove" :game="game" :request="{ kind: 'training', id }" compact />
      </details>
    </div>
    <div class="technique-actions">
      <template v-if="known">
        <button v-if="!equipped" :disabled="locked" @click="emit('act', { type: 'equip', technique: id })">装配{{ technique.name }}</button>
        <button v-if="canImprove" :disabled="locked || !!trainingError"
          @click="emit('act', { type: 'trainTechnique', technique: id })">
          研修{{ technique.name }} · 灵石 12 / 灵草 2
        </button>
        <small v-if="canImprove && trainingError">{{ trainingError }}</small>
        <small v-else-if="rank === 1 && !game.realm">筑基后可研修至通达</small>
      </template>
      <template v-else>
        <button :disabled="locked || !!learningError" @click="emit('act', { type: 'learn', technique: id })">
          坊市求教 · 20 灵石 · 需心得 2
        </button>
        <small v-if="locked || learningError">{{ locked ? "先处理眼前的行程或交锋。" : learningError }}</small>
      </template>
    </div>
  </article>
</template>

<style scoped>
.technique-card > h3 { display: flex; align-items: center; gap: 10px; margin: 0; }
.technique-details summary { cursor: pointer; }
</style>
