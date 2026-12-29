<script setup lang="ts">
import { onMounted, ref } from "vue";
import type { State } from "../world";
import TravelJourneyScene from "../wayfaring/TravelJourneyScene.vue";
import type { TravelScenery } from "../wayfaring/travel-scenery";
import { flightDuration } from "../wayfaring/flight-scene";
import { ease } from "../horizon-cinema/layers";
import { swornVow } from "../proof-chronicle/rules";
import { vows } from "../proof-chronicle/content";
import RiverOmen from "./RiverOmen.vue";

const props = defineProps<{ game: State; audible: boolean }>();
const vow = swornVow(props.game);
defineEmits<{ done: []; sound: [] }>();
const root = ref<HTMLElement>();
const scenery: TravelScenery = {
  departure: "/art/foundation-journey/journey-fork.webp",
  destination: "/art/foundation-journey/wuming-ferry.webp",
  panorama: "/art/wayfaring/river-panorama.webp",
  mode: "flight",
  terrain: "river",
  cruise: "飞越青嶂",
  duration: flightDuration,
  verse: "青嶂关。那道险弯，转眼已在身后。",
  departureNote: vow ? vows[vow].words : "松梢擦过靴底。再高些！",
  landing: { x: 23, y: 79 },
};
const lines = [
  { until: 0.28, text: scenery.departureNote },
  { until: 0.48, text: scenery.verse },
  { until: 0.77, text: "剑尖一沉。江底也有一轮月……", overWater: true },
  { until: 1, text: "三道剑光都沉了下去。先到岸边看看。" },
];
const caption = (p: number) =>
  lines.find((line) => p < line.until) ?? lines[3]!;
const sink = (p: number) => 7 * (ease(p, 0.47, 0.515) - ease(p, 0.53, 0.68));
onMounted(() => root.value?.focus({ preventScroll: true }));
</script>

<template>
  <div
    ref="root"
    class="first-flight"
    role="dialog"
    aria-label="御剑越青嶂"
    tabindex="-1"
    @keydown.esc.prevent.stop="$emit('done')"
  >
    <TravelJourneyScene
      :game="game"
      :scenery="scenery"
      :flight-offset="sink"
      first-sword-flight
      from-name="试剑坡"
      to-name="无名渡"
      @close="$emit('done')"
      @finished="$emit('done')"
    >
      <template #roadside="{ progress }"
        ><RiverOmen :progress="progress"
      /></template>
      <template #caption="{ progress }">
        <span
          :key="caption(progress).until"
          class="line"
          :class="{ overWater: caption(progress).overWater }"
          >{{ caption(progress).text }}</span
        >
      </template>
      <template #route-note
        ><button class="flight-sound" @click="$emit('sound')">
          {{ audible ? "静音" : "开声" }}
        </button></template
      >
    </TravelJourneyScene>
  </div>
</template>
<style scoped>
.first-flight {
  outline: none;
}
.first-flight :deep(.flight-heading) {
  padding: 10px 18px;
  background: linear-gradient(100deg, #061f27b8, transparent);
}
.first-flight :deep(.flight-caption:has(.overWater)) {
  left: 4%;
  right: auto;
}
.flight-sound {
  position: absolute;
  right: 3vw;
  top: 4vh;
  color: #fff4d9;
  background: #092627b8;
  border: 1px solid #c7a96b;
  padding: 0.45em 1em;
}
.first-flight :deep(.flight-caption) {
  text-wrap: pretty;
  bottom: 18%;
  right: 4%;
  max-width: 48%;
  text-align: left;
}
.first-flight :deep(.flight-caption .line) {
  display: block;
  font:
    clamp(16px, 1.45vw, 24px)/1.5 "Songti SC",
    serif;
  letter-spacing: 0.03em;
  animation: ink-in 0.3s ease-out;
}
@keyframes ink-in {
  from {
    opacity: 0;
    transform: translateY(4px);
  }
}
@media (min-width: 851px) {
  .first-flight :deep(.flight-grounded) {
    height: 44vh;
    width: 22vw;
  }
}
</style>
