<script setup lang="ts">
import { computed } from "vue";
import type { State } from "../core";
import TravelJourneyScene from "./TravelJourneyScene.vue";
import { travelScenery } from "./travel-scenery";
import { flightDuration } from "./flight-scene";
const props = defineProps<{
  game: State;
  to: string;
  fromName: string;
  toName: string;
}>();
const emit = defineEmits<{ close: [] }>();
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
    :from-name="fromName"
    :to-name="toName"
    @close="emit('close')"
  />
</template>
