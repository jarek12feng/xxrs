<script setup lang="ts">
import SceneNotes from "../presentation/SceneNotes.vue";
import { computed, ref } from "vue";
import { impactText } from "../feedback/gear-impact";
import type { State } from "../world";
import type { Stroke } from "./encounter";
import { lastExchange } from "./review";

const props = defineProps<{ game: State }>();

const selected = ref<Stroke>();
const review = computed(() => lastExchange(props.game));
const result = computed(() => {
  const turn = review.value;
  return turn?.compare(selected.value ?? turn.played);
});
</script>
<template>
  <SceneNotes label="复盘上一合" title="复盘上一合 · 换招与法宝">
    <template v-if="review">
      <label
        >同一来势
        <select
          :value="selected ?? review.played"
          @change="
            selected = ($event.target as HTMLSelectElement).value as Stroke
          "
        >
          <option v-for="o in review.options" :key="o.id" :value="o.id">
            {{ o.name }}{{ o.id === review.played ? "（实战）" : "" }}
          </option>
        </select>
      </label>
      <template v-if="result">
        <p>
          {{
            selected && selected !== review.played ? "假如此合改用" : "实战 · "
          }}{{ result.line }}
        </p>
        <p>
          己方余势 {{ result.battle.hp }} · 对手余势 {{ result.battle.enemy }} ·
          复盘不耗物资
        </p>
        <template v-if="result.gear">
          <p>
            {{ result.gear.names.join("、") }}合计 ·
            {{ impactText(result.gear.total) }}
          </p>
          <p v-if="result.gear.high">
            其中{{ result.gear.high.name }} ·
            {{ impactText(result.gear.high.delta) }}
          </p>
          <p v-if="result.gear.bond">
            其中{{ result.gear.bond.name }} ·
            {{ impactText(result.gear.bond.delta) }}
          </p>
          <small>与撤下器物相比，无法施展的器招改用同向基础招。</small>
        </template>
      </template>
    </template>
  </SceneNotes>
</template>
<style scoped>
select {
  margin: 6px;
  font: inherit;
  background: #173c35;
  color: inherit;
  padding: 4px;
  max-width: 85%;
}
p {
  margin: 4px 0;
}
</style>
