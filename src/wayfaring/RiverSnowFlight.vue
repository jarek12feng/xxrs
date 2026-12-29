<script setup lang="ts">
import { computed } from "vue";
import type { State } from "../core";
import TravelJourneyScene from "./TravelJourneyScene.vue";
import { travelScenery } from "./travel-scenery";
import { flightDuration } from "./flight-scene";
import { routeBetween, sites } from './routes';
const props = defineProps<{
  game: State;
  to: string;
  fromName: string;
  toName: string;
}>();
const emit = defineEmits<{ close: [] }>();
const points = computed(() => (props.to === 'snow' ? routeBetween('estate', 'snow', 'flight') : routeBetween('snow', 'estate', 'flight')).path.map(id => sites[id]));
const scenery = computed(() => ({
  ...travelScenery({
    domain: "inland",
    from: props.to === "snow" ? "estate" : "snow",
    to: props.to,
    mode: "flight",
    fromName: props.fromName,
    toName: props.toName,
  }),
  duration: flightDuration,
}));
</script>
<template>
  <TravelJourneyScene
    :game="game"
    :scenery="scenery"
    :route-points="points"
    :from-name="fromName"
    :to-name="toName"
    @finished="emit('close')"
    @close="emit('close')"
  />
</template>
