<script setup lang="ts">
import { computed } from "vue";
import type { State } from "../world";
import { preferredTravelMode, travelLocation, travelQuote } from "../wayfaring/rules";
import { destinations } from "./content";
import type { JourneyAction } from "./state";
import {
  appointmentSites, nextSpringAppointment, springAppointmentDetails,
  springAppointmentQuote, springAppointments, springAppointmentTrace, springAppointmentWatchError, type AppointmentSite,
} from "./spring-appointments";

const props = defineProps<{ game: State; site?: AppointmentSite; busy?: boolean }>();
const emit = defineEmits<{ act: [action: JourneyAction]; travel: [site: AppointmentSite] }>();
const notice = computed(() => {
  const game = props.game;
  const calendar = springAppointments(game);
  if (!calendar) return null;
  const next = nextSpringAppointment(calendar, game.month);
  const mode = preferredTravelMode(game);
  const offers = appointmentSites.map(site => {
    const here = travelLocation(game) === site && !game.wayfaring.trip && !game.wayfaring.passage;
    const travel = here ? null : travelQuote(game, site, mode);
    const arrival = game.month + (travel?.remaining ?? 0);
    const quote = springAppointmentQuote(game, site, game.month);
    return {
      site, here, travel, arrival, quote,
      availableAt: nextSpringAppointment(calendar, arrival),
      claimed: calendar.attended[site] !== null,
      details: springAppointmentDetails[site],
      place: destinations[site].name,
    };
  });
  return {
    next, offers, following: nextSpringAppointment(calendar, next + 1),
    trace: props.site ? springAppointmentTrace(game, props.site) : "",
    watchError: springAppointmentWatchError(game),
  };
});
</script>

<template>
  <section v-if="notice" class="spring-notice" aria-label="两地春约">
    <p v-if="notice.trace" class="spring-trace">{{ notice.trace }}</p>
    <template v-if="game.realm === 1">
      <strong>{{ notice.next === game.month ? `第 ${notice.next} 月 · 本期已开` : `下一期 · 第 ${notice.next} 月` }}</strong>
      <p>两处同月开约，当期只能赴一处。赴约需一月，无需灵石。另一处最早第 {{ notice.following }} 月再开，平日仍可去历练。</p>
      <p v-if="game.foundationJourney.cultivation < 200">入中期前，春约与药庄、雪线首胜共用一次行功所得。</p>
      <template v-if="!game.foundationJourney.springAppointments">
        <button :disabled="busy || !!notice.watchError" @click="emit('act', { kind: 'springAppointmentWatch' })">记下两处春约</button>
        <small v-if="notice.watchError">{{ notice.watchError }}</small>
      </template>
      <div v-for="offer in notice.offers" :key="offer.site" class="spring-offer">
        <strong>{{ offer.details.name }}</strong>
        <p v-if="offer.claimed">此地谢礼已领。</p>
        <template v-else>
          <p>谢礼 {{ offer.details.supplies }}<template v-if="offer.quote.cultivation"> · 筑基修为 +{{ offer.quote.cultivation }}</template>。</p>
          <template v-if="offer.here">
            <button v-if="site === offer.site && notice.next === game.month" :disabled="busy || !!offer.quote.error"
              @click="emit('act', { kind: 'springAppointment', site: offer.site, month: game.month })">{{ offer.details.title }}</button>
            <small v-if="site === offer.site && notice.next === game.month && offer.quote.error">{{ offer.quote.error }}</small>
            <small v-else>已在当地，告示前可于开放当月赴约。</small>
          </template>
          <template v-else-if="offer.travel && !offer.travel.error">
            <small>路程 {{ offer.travel.remaining }} 月，预计第 {{ offer.arrival }} 月到。</small>
            <small v-if="offer.availableAt > notice.next">赶不上本次，最早可赴第 {{ offer.availableAt }} 月的春约。</small>
            <button :disabled="busy" @click="emit('travel', offer.site)">查看去{{ offer.place }}的路</button>
          </template>
          <small v-else>{{ offer.travel?.error }}</small>
        </template>
      </div>
    </template>
  </section>
</template>

<style scoped>
.spring-notice { display:grid; gap:8px; margin:8px 0; }
.spring-notice p { margin:0; }
.spring-offer { display:grid; gap:5px; padding:8px 0; border-top:1px solid #b7aa7c55; }
.spring-offer button { justify-self:start; }
.spring-trace { padding-inline-start:10px; border-inline-start:2px solid #b7aa7c; }
</style>
