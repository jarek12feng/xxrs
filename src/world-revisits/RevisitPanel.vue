<script setup lang="ts">
import { estateWard } from "../foundation-journey/estate-ward";
import { computed, ref, watch } from "vue";
import type { State, Intent } from "../core";
import { revisitView, type RevisitSite } from "./projection";
import { siteSeasons } from "./seasons";
import { tideBoats } from "./tide-boats";
import { revisitLocation, revisitQuote } from "./rules";
import { formatStones } from "../economy";
import { growthQuote } from "../foundation-journey/growth";
import { journeyActionError } from "../foundation-journey/progression";
import { tideSchedule } from "../tide-survey";
const props = defineProps<{ game: State; site: RevisitSite; busy: boolean; receipt?: string }>();
const emit = defineEmits<{ act: [intent: Intent]; tide: [] }>();
const view = computed(() => revisitView(props.game, props.site));
const season = computed(() => siteSeasons(props.game, props.site));
const boats = computed(() => props.site === "ferry" ? tideBoats(props.game) : undefined);
const showBoats = ref(!!boats.value?.mark && view.value?.trace?.postedAt !== props.game.month);
watch(() => view.value?.trace?.postedAt, posted => {
  if (posted === props.game.month) showBoats.value = false;
});
const boatReceipt = ref(false);
const market = computed(() => {
  const cargo = boats.value?.cargo;
  if (!cargo) return;
  const action = { site: "ferry", offer: cargo.id } as const;
  const owned = cargo.id === "netHerbs" ? props.game.herbs : props.game.workshop.iron;
  return { action, owned, price: formatStones(cargo.cost.stones), ...revisitQuote(props.game, action) };
});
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
  <section v-if="view" class="revisit-panel" :class="{ 'has-boats': boats }" aria-label="旧地回应">
    <div v-if="boats" class="boat-tabs">
      <button type="button" :aria-pressed="showBoats" @click="showBoats = true">
        {{ showBoats ? boats.heading : '收潮船讯' }}
      </button>
      <button type="button" :aria-pressed="!showBoats" @click="showBoats = false">旧图与药船</button>
    </div>
    <div v-if="boats && showBoats" class="boat-board">
      <p>{{ boats.text }}</p>
      <template v-if="market">
        <button type="button" :disabled="busy || !!market.error"
          @click="boatReceipt = true; emit('act', { type: 'revisit', action: market.action })">
          <img :src="boats.image" alt="" />{{ market.label }} · 灵石 {{ market.price }}
        </button>
        <small aria-live="polite">
          <template v-if="boatReceipt && receipt">已入袋 · </template>
          现有{{ market.action.offer === "netHerbs" ? "灵草" : "玄铁料" }} {{ market.owned }} · 灵石 {{ formatStones(game.stones) }} · 不耗年月
        </small>
        <small v-if="market.error">{{ market.error }}</small>
      </template>
    </div>
    <div v-show="!boats || !showBoats" class="revisit-record">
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
      <p v-if="site === 'ferry'">{{ view.account }}</p>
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
        镇住根床灵涡 · {{ order.herbs }} 株灵草作阵引 · {{ order.months }} 月 · <span>得灵石 {{ order.pay }}</span>
      </button>
      <small>悟「{{estateWard(game).name}}」· {{estateWard(game).effect}}</small>
      <small v-if="order.error">{{ order.error }}</small>
    </div>
    <p v-else-if="site === 'estate' && game.foundationJourney.growth.routes.estate.revisited">灵涡已平，阵中留下了你的掌纹。{{estateWard(game).name}} · {{estateWard(game).effect}}。</p>
    <details v-if="offers.length">
      <summary>{{ site === "estate" ? "向药庄买草" : "向药船买草、购丹" }} · 不耗年月</summary>
      <small aria-live="polite">现有灵草 {{ game.herbs }}<template v-if="site === 'ferry'"> · 养神丹 {{ game.growth.medicines.spirit }}</template> · 灵石 {{ formatStones(game.stones) }}</small>
      <small v-if="receipt && !boatReceipt" aria-live="polite">{{ receipt }}</small>
      <div v-for="offer in offers" :key="offer.id" class="revisit-offer">
        <p>{{ offer.reason }}</p>
        <button
          :disabled="busy || !!offer.quote.error"
          @click="
            boatReceipt = false; emit('act', { type: 'revisit', action: { site, offer: offer.id } })
          "
        >
          {{ offer.label }} · 灵石 {{ formatStones(offer.cost.stones) }}</button
        ><small v-if="offer.quote.error">{{ offer.quote.error }}</small>
      </div>
    </details>
    </div>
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
.revisit-panel.has-boats { margin: 0; border: 0; padding: 0; }
.boat-tabs { display: flex; gap: .45rem; margin-bottom: .4rem; }
.boat-tabs button { width: auto; padding: 4px 9px; min-height: 34px; color: #e5dbbc; }
.boat-tabs button[aria-pressed="true"] { color: #ffe5a4; border-color: #d5b978; background: #34503d; }
.boat-board p { margin: .3rem 0; text-wrap: balance; }
.boat-board small { display: block; margin-top: .35rem; line-height: 1.5; color: #e4d6b2; }
.boat-board button {
  display: flex;
  align-items: center;
  gap: .4rem;
  white-space: normal;
  text-align: left;
  padding: .4rem;
  color: #fff1d1;
  background: #25443d;
  border: 1px solid #b8a777;
}
.boat-board button img { width: 2rem; height: 2rem; object-fit: contain; }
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
