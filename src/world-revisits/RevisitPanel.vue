<script setup lang="ts">
import { computed } from "vue";
import type { State, Intent } from "../core";
import { revisitView, type RevisitSite } from "./projection";
import { siteSeasons } from "./seasons";
import { revisitLocation, revisitQuote } from "./rules";
import { formatStones } from "../economy";
import { growthQuote } from "../foundation-journey/growth";
import { journeyActionError } from "../foundation-journey/progression";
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
const handover = { kind: "routeRevisit", route: "estate" } as const;
const order = computed(() => {
  const s = props.game;
  if (props.site !== "estate" || !view.value || !revisitLocation(s, "estate") ||
      s.foundationJourney.growth.routes.estate.revisited) return null;
  const q = growthQuote(s, handover);
  return { herbs: q.herbs, months: q.months, pay: formatStones(q.settlement.reward.stones!),
    error: journeyActionError(s, handover) };
});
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
    <p v-if="site === 'estate'">{{ view.account }}</p>
    <details v-if="view.trace || site === 'estate'">
      <summary>{{ site === "estate" ? "看看路站的旧尺与图匣" : "翻看原有潮图" }}</summary>
      <p v-if="view.trace">{{ view.account }}</p>
      <p>{{ view.change }}</p>
    </details>
    <template v-else>
      <h4>{{ view.title }}</h4>
      <p>{{ view.account }}</p>
      <p>{{ view.change }}</p>
    </template>
    <div v-if="order" class="estate-order">
      <button type="button" :disabled="busy || !!order.error"
        @click="emit('act', { type: 'foundationJourney', action: handover })">
        交给岑霁 {{ order.herbs }} 株灵草 · {{ order.months }} 月 · <span>得灵石 {{ order.pay }}</span>
      </button>
      <small v-if="order.error">{{ order.error }}</small>
    </div>
    <p v-else-if="site === 'estate' && game.foundationJourney.growth.routes.estate.revisited">这季的药材已经交清，岑霁在单尾钤了一枚朱印。</p>
    <details v-if="offers.length">
      <summary>{{ site === "estate" ? "向药庄买草" : "向药船买草、购丹" }} · 不耗年月</summary>
      <small aria-live="polite">现有灵草 {{ game.herbs }}<template v-if="site === 'ferry'"> · 养神丹 {{ game.growth.medicines.spirit }}</template> · 灵石 {{ formatStones(game.stones) }}</small>
      <div v-for="offer in offers" :key="offer.id" class="revisit-offer">
        <p>{{ offer.reason }}</p>
        <button
          :disabled="busy || !!offer.quote.error"
          @click="
            emit('act', { type: 'revisit', action: { site, offer: offer.id } })
          "
        >
          {{ offer.label }} · 灵石 {{ formatStones(offer.cost.stones) }}</button
        ><small v-if="offer.quote.error">{{ offer.quote.error }}</small>
      </div>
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
.estate-order button,
.revisit-offer button,
.survey-trace button {
  padding: 10px;
  color: #fff1d1;
  background: #25443d;
  border: 1px solid #b8a777;
  text-align: left;
  white-space: normal;
}
.estate-order button span { display: inline-block; }
.revisit-panel button:disabled { opacity: .65; }
.revisit-panel button:enabled:is(:hover,:focus-visible) { background: #365d48; }
.estate-order small, .revisit-offer small {
  display: block;
  color: #e0ceaa;
}
</style>
