<script setup lang="ts">
import { computed } from "vue";
import type { State } from "../world";
import { formatLifeMonths } from "../progression";
import { preferredTravelMode, travelQuote } from "../wayfaring/rules";
import { knowsInland } from "../wayfaring/discovery";
import { destinations } from "./content";
import { resourceRoutes, type ResourceRoute } from "./growth-state";
import { innRoad } from "./inn-roads";

const props = defineProps<{ game: State; busy: boolean }>();
defineEmits<{ select: [road: ResourceRoute] }>();
const signs = computed(() => resourceRoutes.filter(id => knowsInland(props.game, id)).map(id => ({
  id, name: destinations[id].name, description: innRoad(id)!.sign,
  quote: travelQuote(props.game, id, preferredTravelMode(props.game)),
})));
</script>

<template>
  <nav class="inn-signs" aria-label="檐下三岔路牌">
    <button v-for="road in signs" :key="road.id" type="button" :data-road="road.id"
      :disabled="busy || !!road.quote.error" @click="$emit('select', road.id)">
      <span class="sign-head"><strong>{{ road.quote.mode === 'flight' ? '御剑去' : '前往' }}{{ road.name }}</strong><small>{{ formatLifeMonths(road.quote.remaining) }}</small></span>
      <span class="sign-line">{{ road.description }}</span>
      <small v-if="road.quote.error">{{ road.quote.error }}</small>
    </button>
  </nav>
</template>

<style scoped>
.inn-signs { display:grid; height:auto; align-items:stretch; gap:5px; margin:0 0 12px; border:0; }
.inn-signs button { display:grid; gap:3px; width:100%; padding:8px 12px; text-align:left; color:#f5ead0; border:1px solid #837556; border-inline-start:3px solid #c3a16a; border-radius:2px; background:linear-gradient(100deg,#3f382c,#29362d); }
.inn-signs button:hover,.inn-signs button:focus-visible { background:#464938; outline:2px solid #d1be90; outline-offset:1px; }
.sign-head { display:flex; align-items:baseline; justify-content:space-between; gap:10px; }
.sign-head strong { font:600 1.05em/1.4 "Songti SC",serif; }
.sign-head small,.sign-line { color:#e2d6bc; }
.sign-line { font-size:.86em; line-height:1.5; }
</style>
