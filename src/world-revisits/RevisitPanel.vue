<script setup lang="ts">
import { computed } from "vue";
import type { State, Intent } from "../core";
import { revisitView, type RevisitSite } from "./projection";
import { siteSeasons } from "./seasons";
import { revisitQuote } from "./rules";
import { resourceNames, type ResourceAmounts, type Resource } from "../economy";
import { tideSchedule } from "../tide-survey";
const props = defineProps<{ game: State; site: RevisitSite; busy: boolean }>();
const emit = defineEmits<{ act: [intent: Intent]; tide: [] }>();
const view = computed(() => revisitView(props.game, props.site));
const season = computed(() => siteSeasons(props.game, props.site));
const surveyedThisTide = computed(() => props.game.tideSurvey.edition === tideSchedule(props.game.month).edition);
const offers = computed(
  () =>
    view.value?.offers.map((o) => ({
      ...o,
      quote: revisitQuote(props.game, { site: props.site, offer: o.id }),
    })) ?? [],
);
const amounts = (v: ResourceAmounts) =>
  Object.entries(v)
    .map(([k, n]) => `${resourceNames[k as Resource]}${n}`)
    .join("、");
</script>
<template>
  <section v-if="view" class="revisit-panel" aria-label="旧地回应">
    <figure v-if="season" class="season-trace">
      <img :src="season.image" alt="" />
      <figcaption><small>{{ season.label }}</small><p>{{ season.text }}</p></figcaption>
    </figure>
    <figure v-if="view.trace" class="survey-trace">
      <img :src="view.trace.image" alt="" />
      <figcaption>
        <small>第 {{ view.trace.occurredAt }} 月所测 · 第 {{ view.trace.postedAt }} 月抄入图台</small>
        <p>{{ view.trace.detail }}</p>
        <button type="button" :disabled="busy" @click="emit('tide')">
          {{ surveyedThisTide ? "查看下次退潮" : "对照本期潮时" }}
        </button>
      </figcaption>
    </figure>
    <details v-if="view.trace">
      <summary>翻看原有潮图</summary>
      <p>{{ view.account }}</p>
      <p>{{ view.change }}</p>
    </details>
    <template v-else>
      <h4>{{ view.title }}</h4>
      <p>{{ view.account }}</p>
      <p>{{ view.change }}</p>
    </template>
    <details v-if="offers.length">
      <summary>按旧约筹备下一程</summary>
      <div v-for="offer in offers" :key="offer.id" class="revisit-offer">
        <p>{{ offer.reason }}</p>
        <button
          :disabled="busy || !!offer.quote.error"
          @click="
            emit('act', { type: 'revisit', action: { site, offer: offer.id } })
          "
        >
          {{ offer.label }} · {{ amounts(offer.cost) }}</button
        ><small v-if="offer.quote.error">{{ offer.quote.error }}</small>
      </div>
      <p class="revisit-hint">
        可按需购置，不耗年月；每次照价结算。原有采药、工坊与普通补给仍可使用。
      </p>
    </details>
  </section>
</template>
<style scoped>
.revisit-panel {
  border-left: 2px solid #b7aa7c;
  padding: 4px 12px;
  margin: 12px 0;
  background: #19332a66;
}
.revisit-panel h4 {
  margin: 4px 0;
  color: #eddaad;
}
.season-trace, .survey-trace {
  display: grid;
  grid-template-columns: 3rem minmax(0, 1fr);
  align-items: start;
  gap: .65rem;
  margin: 0;
}
.season-trace img, .survey-trace img {
  width: 3rem;
  height: 3rem;
  object-fit: contain;
}
.season-trace p, .survey-trace p { margin: .4rem 0; }
.revisit-panel p {
  line-height: 1.65;
}
.revisit-panel summary {
  cursor: pointer;
  color: #efdcad;
  padding: 8px 0;
}
.revisit-offer {
  margin: 12px 0;
}
.revisit-offer button,
.survey-trace button {
  padding: 10px;
  color: #fff1d1;
  background: #25443d;
  border: 1px solid #b8a777;
  text-align: left;
}
.revisit-offer small {
  display: block;
  color: #e0ceaa;
}
.revisit-hint {
  font-size: 0.9em;
  color: #d0c6ad;
}
</style>
