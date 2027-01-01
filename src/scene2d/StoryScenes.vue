<script setup lang="ts">
import { computed, watch } from "vue";
import type { State, Intent } from "../core";
import type { SoundCue } from "../sound-cues";
import { provideSceneBackdrop } from "../presentation/scene-backdrop";
import AdmissionScene from "../initiation/AdmissionScene.vue";
import OpeningScene from "./OpeningScene.vue";
import StoryTravelMap from "../wayfaring/StoryTravelMap.vue";
import { isFirstAscent } from "../wayfaring/story-routes";
import { useStoryTravel } from "../wayfaring/useStoryTravel";

const props = defineProps<{
  game: State;
  busy: boolean;
  showRoad?: boolean;
  navigationDock?: HTMLElement;
  entryChapter?: string;
  receipt?: unknown;
  combatFeedback?: unknown;
}>();
const emit = defineEmits<{
  conversation: [active: boolean];
  finishing: [active: boolean];
  outcomeHold: [active: boolean];
  sound: [cue: SoundCue];
  stopSound: [cue: SoundCue];
  scene: [chapter: "opening" | "admission"];
  act: [intent: Intent];
  cultivate: [];
  practiceMat: [];
  familyTrail: [];
  map: [];
  breakthrough: [];
  mist: [];
  road: [];
  equipment: [];
  forge: [];
  board: [];
  sect: [];
  inventory: [];
}>();

// 卷一上岸后从渡口走到药坪，领到行装即交回分卷场景。
const chapter = computed(() => props.game.adventure.step === "done" ? "admission" : "opening");
watch(chapter, value => emit("scene", value), { immediate: true });
const travel = useStoryTravel(() => props.game, () => props.busy, intent => emit("act", intent));
const { route: travelRoute, arrived: travelArrived } = travel;
const travelMapOpen = computed(() => !!travelRoute.value);
// Size and draw the room behind the gate while the route still owns input.
const behindGate = computed(() => travelArrived.value && isFirstAscent(travelRoute.value));
const backdrop = provideSceneBackdrop();

defineExpose({ backdrop, travelRoute, travelMapOpen });
</script>

<template>
  <div class="story-scenes" :data-chapter="chapter" :class="{ 'travel-open': !!travelRoute }">
    <StoryTravelMap v-if="travelRoute" :game="game" :route="travelRoute" :busy="busy"
      :arrived="travelArrived" @depart="travel.depart" @close="travel.close" @cancel="travel.cancel" />
    <div class="story-location" v-show="!travelRoute || behindGate" :inert="!!travelRoute">
      <AdmissionScene v-if="chapter === 'admission'" :game="game" :busy="busy" @act="travel.act($event)" />
      <OpeningScene v-else :game="game" :busy="busy"
        @sound="emit('sound', $event)" @stop-sound="emit('stopSound', $event)"
        @conversation="emit('conversation', $event)" @act="travel.act($event)"
        @cultivate="emit('cultivate')" @finishing="emit('finishing', $event)" />
    </div>
  </div>
</template>

<style scoped>
.story-location { height: 100%; min-height: 0; display: flex; flex-direction: column; }
.story-location > * { flex: 1; min-height: 0; }
@media (max-width: 900px) {
  .story-location > :deep(.narrative-stage.in-combat) {
    flex: 1 0 auto;
    height: calc(100dvh - 92px);
    min-height: 440px;
  }
}
.story-scenes.travel-open { overflow: auto; }
.story-scenes { width: 100%; min-height: 0; }
.story-scenes[data-chapter=opening] { height: 100%; }
</style>
