<script setup lang="ts">
import { resultText } from "./messages";
import { formatStones } from "../economy";
import { computed } from "vue";
import type { State, Intent } from "../world";
import { deepSenseRequired, tideKnown, tideQuote } from "./index";
const props = defineProps<{ game: State; busy: boolean }>();
const emit = defineEmits<{ act: [intent: Intent] }>();

const shallow = computed(() => tideQuote(props.game, "careful"));
const deep = computed(() => tideQuote(props.game, "deep"));
const alreadyExplored = computed(() => props.game.tideSurvey.edition === shallow.value.edition);
const sharedError = computed(() => shallow.value.error === deep.value.error ? shallow.value.error : "");
</script>
<template>
  <section v-if="tideKnown(game)" aria-label="潮隙侧廊" class="tide-survey">
    <p v-if="sharedError" class="availability">{{ sharedError }}</p>
    <template v-if="!alreadyExplored">
      <p>石道在第{{ shallow.opens }}月露出，第{{ shallow.closes }}月前须返渡。每趟备灵石{{ formatStones(shallow.cost.stones) }}、灵草{{ shallow.cost.herbs }}。</p>
      <div>
        <button :disabled="busy || !!shallow.error" @click="emit('act', { type: 'tideSurvey', action: 'careful' })">循旧绳勘察浅廊 · {{ shallow.months }}月</button>
        <p>沿绳采草，可带回灵草{{ shallow.reward.herbs }}。</p>
        <small v-if="shallow.error && !sharedError">{{ shallow.error }}</small>
      </div>
      <div>
        <button :disabled="busy || !!deep.error" @click="emit('act', { type: 'tideSurvey', action: 'deep' })">深入侧廊辨潮纹 · {{ deep.months }}月</button>
        <p>辨纹需神识{{ deepSenseRequired }}，你眼下能用{{ deep.effectiveSense }}。{{ deep.success ? `可取灵草${deep.reward.herbs}、玄铁料${deep.reward.iron}。` : `潮影难辨，只能带回灵草${deep.reward.herbs}，伤势 +1。` }}</p>
        <small v-if="deep.error && !sharedError">{{ deep.error }}</small>
      </div>
    </template>
    <p v-if="game.tideSurvey.edition" class="last">上回探潮 · 第{{ game.tideSurvey.finished }}月<br>{{ resultText[game.tideSurvey.outcome] }}</p>
  </section>
</template>
<style scoped>
.tide-survey p { margin: 4px 0; line-height: 1.45; }
.tide-survey > div { margin-top: 8px; }
.availability { color: #f0d89e; }
.tide-survey .last { margin-top: 12px; color: #e8d5a1; }
button { min-height: 36px; }
</style>
