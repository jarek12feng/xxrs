<script setup lang="ts">
import RoadMemories from "./RoadMemories.vue";
import LifeCard from "../life-card/LifeCard.vue";
import { computed, onMounted, ref } from "vue";
import type { State } from "../world";
import { useEndingMomentAudio } from "./ending-audio";
import { endingReview } from "./ending-legacy";
import TeachEndingMoment from "./TeachEndingMoment.vue";
import SkyLetterMoment from "./SkyLetterMoment.vue";

const props = defineProps<{ game: State; animate: boolean }>();
const review = computed(() => endingReview(props.game));
const replay = ref(0);
const audio = useEndingMomentAudio();
function replayScene() {
  replay.value++;
  audio.replay(props.game.nascentJourney);
}
const initiallyAnimated = props.animate;
const emit = defineEmits<{presented: []}>();
onMounted(() => emit("presented"));
</script>

<template>
  <section class="sealed-scene" aria-labelledby="modal-title">
    <header><h2 id="modal-title" tabindex="-1">{{ review.title }}</h2>
      <button type="button" @click="replayScene">重看此幕</button>
    </header>
    <TeachEndingMoment v-if="game.nascentJourney.ending.outcome==='teach'" :key="replay" :journey="game.nascentJourney" :animate="initiallyAnimated || replay > 0"/>
    <SkyLetterMoment v-else :key="replay" :game="game" :animate="initiallyAnimated || replay > 0"/>
    <RoadMemories :key="replay" :game="game" />
    <LifeCard :game="game" style="margin-inline:5%" />
    <details class="sealed-record">
      <summary>翻阅此生行卷与三关实录</summary>
      <p>{{ review.body }}</p>
      <p v-for="line in review.records" :key="line">{{ line }}</p>
    </details>
  </section>
</template>

<style scoped>
.sealed-scene header { display:flex; align-items:center; justify-content:space-between; gap:12px; padding:14px 5% }
.sealed-scene h2 { margin:0; color:#ecd8a5; font-size:clamp(18px,2.4vw,28px) }
.sealed-scene header button {
  flex:none;
  padding: 7px 14px;
  font: inherit;
  cursor:pointer;
  color:#f1dfb7;
  border:1px solid #bfa771;
  background:#203e36;
}
.sealed-scene header button:is(:hover,:focus-visible) { background:#385849; }
.sealed-record { padding:14px 5%; line-height:1.7 }
.sealed-record summary { cursor:pointer; color:#ecd8a5 }
</style>
