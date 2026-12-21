<script setup lang="ts">
import LifeCard from "./life-card/LifeCard.vue";
import { computed } from "vue";
import type { State } from "./core";
import { lifeReview } from "./life-review";
const props = defineProps<{ game: State }>();
const review = computed(() => lifeReview(props.game));
</script>
<template>
  <section class="life-summary" aria-label="修行履历">
    <h3>修行履历 · 一路走来</h3>
    <LifeCard v-if="!game.nascentJourney.ending.legacy.witnessed" :game="game" />
    <ul>
      <li v-for="line in review.records" :key="line">{{ line }}</li>
    </ul>
    <details v-if="review.unfinished.length" :open="game.status === 'dead'">
      <summary>未竟之愿</summary>
      <ul>
        <li v-for="line in review.unfinished" :key="line">{{ line }}</li>
      </ul>
    </details>
  </section>
</template>
<style scoped>
.life-summary {
  margin: 20px 0;
}
li,
p {
  line-height: 1.8;
  overflow-wrap: anywhere;
}
li {
  margin: 6px 0;
}
</style>
