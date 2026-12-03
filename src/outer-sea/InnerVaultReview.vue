<script setup lang="ts">
import { computed, ref } from "vue";
import type { Move } from "../combat";
import type { State } from "../core";
import { innerVaultReview } from "./retreat-review";

const props = defineProps<{ game: State }>();
const emit = defineEmits<{ gear: [] }>();
const open = ref(false);
const selected = ref<Move>();
const review = computed(() => open.value ? innerVaultReview(props.game) : null);
const result = computed(() => review.value?.choices.find(choice => choice.move === selected.value));

function toggle(event: Event) {
  open.value = (event.currentTarget as HTMLDetailsElement).open;
  selected.value = undefined;
}

</script>

<template>
  <details class="inner-vault-review" @toggle="toggle">
    <summary>在临海静修处重练一合</summary>
    <template v-if="review">
      <p v-if="review.actual">
        第 {{ review.actual.round }} 合，{{ review.tell }}你用「{{ review.actual.label }}」，
        {{ review.actual.matched ? "应对合拍" : "出手错过来势" }}，承伤 {{ review.actual.incoming }}，余气势 {{ review.actual.remaining }}。
      </p>
      <template v-else>
        <p>{{ review.openingNote }}</p>
        <p>{{ review.tell }}</p>
      </template>
      <p v-if="result" role="status">
        <strong>{{ result.label }}{{ result.exchange.correct ? "接住来势" : "错过来势" }} · 承伤 {{ result.exchange.incoming }} · 余气势 {{ result.left }}</strong>
        <br />伤敌 {{ result.exchange.damage }}<template v-if="result.exchange.healing"> · 回气 {{ result.exchange.healing }}</template><template v-if="result.exchange.herbs"> · 需灵草 {{ result.exchange.herbs }}</template><template v-if="result.risk"> · {{ result.risk }}</template>
      </p>
      <small>以眼下的功法、出战法宝和灵草试招。正式入内府从首合开始。</small>
      <div class="review-moves">
        <button
          v-for="row in review.choices" :key="row.move" type="button"
          :aria-pressed="selected === row.move" @click="selected = row.move"
        >试{{ row.label }}</button>
      </div>
      <button v-if="game.outerSea.seal || game.outerSea.manual" type="button" @click="emit('gear')">
        查看随身法宝与功法
      </button>
    </template>
  </details>
</template>

<style scoped>
.inner-vault-review summary { cursor: pointer; }
.review-moves { display: flex; flex-wrap: wrap; gap: 6px; margin-block: 8px; }
.review-moves button { flex: 1 1 80px; }
.review-moves button[aria-pressed="true"] { border-color: #f2cb8e; background: #3a5545; }
</style>
