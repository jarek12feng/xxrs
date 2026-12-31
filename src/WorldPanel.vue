<script setup lang="ts">

import FamilySearchScene from "./exploration/FamilySearchScene.vue";
import { inlandViewAvailable } from "./wayfaring/inland-view";
import AuctionDestination from "./auction/AuctionDestination.vue";

import StoryTravelMap from "./wayfaring/StoryTravelMap.vue";
import { useStoryTravel } from "./wayfaring/useStoryTravel";

import type { CombatFeedback } from "./foundation-journey/feedback";
import { familyQuestGoal, familyQuestPlace } from "./expedition/progression";
import { computed, ref, watch } from "vue";
import { places, type State, type Place, type Intent } from "./core";
import {
  currentLandmark,
  routeNodes,
  presences,
  landmarkLabel,
} from "./landmarks";
import WorldAtlas from "./WorldAtlas.vue";
import TravelMap from "./wayfaring/TravelMap.vue";
import { sites } from "./wayfaring/routes";
import { travelLocation } from "./wayfaring/rules";
import { foundationGoal } from "./foundation-journey/progression";
const selectedPlace = defineModel<Place>("selectedPlace", {
  default: "valley",
});
import SocialPanel from "./SocialPanel.vue";

import SceneResponse from "./SceneResponse.vue";
import type { ActionReceipt } from "./action-feedback";
const props = defineProps<{
  game: State;
  combatFeedback?: CombatFeedback | null;
  busy: boolean;
  running: boolean;
  receipt?: ActionReceipt | null;
  initialCart?: boolean;
  initialRace?: boolean;
  initialTab?:
    "world" | "sect" | "skills" | "queue" | "gear" | "relationship" | "arena";
  embedded?: boolean;
}>();
const emit = defineEmits<{
  act: [intent: Intent];
  runQueue: [];
  travel: [intent: Intent];
  resumeStory: [];
  familyDossier: [];
  foundation: [];
  equipment: [];
  finishing: [active: boolean];
}>();
const storyTravel=useStoryTravel(()=>props.game,()=>props.busy || props.running,intent=>emit("act",intent));
const {route:storyTravelRoute,arrived:storyTravelArrived}=storyTravel;
const atlasMode = defineModel<"story" | "explore">("atlasMode", {
  default: "story",
});
const familyAtlas = ref<HTMLDetailsElement>();
const showFamilyAtlas = ref(false);
function openFamilySearch() {
  if (atlasMode.value === "explore") return;
  selectedPlace.value = familyQuestPlace(props.game);
  atlasMode.value = "explore";
}
function selectFamilySite(place: Place) {
  selectedPlace.value = place;
  if (familyAtlas.value) {
    familyAtlas.value.open = false;
    familyAtlas.value.querySelector("summary")?.focus();
  }
}
const familyGoal = computed(() => familyQuestGoal(props.game));
const current = computed(() => currentLandmark(props.game));
const nodes = computed(() => routeNodes(props.game));
const currentRouteKey = computed(() => nodes.value.find((n) => n.current)!.key);
const selectedRoute = ref(currentRouteKey.value);
watch(currentRouteKey, (key) => {
  selectedRoute.value = key;
});
const route = computed(
  () =>
    nodes.value.find((n) => n.key === selectedRoute.value) ??
    nodes.value.find((n) => n.current)!,
);
const tab = ref<
  "world" | "sect" | "skills" | "queue" | "gear" | "relationship" | "arena"
>(props.initialTab || "world");
watch(
  () => !!props.game.social.arena.duel || !!props.game.foundationJourney.duel,
  (active) => {
    if (active) tab.value = "arena";
  },
  { immediate: true },
);
const locked = computed(
  () =>
    props.busy ||
    props.running ||
    props.game.status !== "alive" ||
    !!props.game.pending ||
    !!props.game.social.scene ||
    !!props.game.social.arena.duel ||
    !!props.game.foundationJourney.duel,
);
</script>

<template>
  <section class="world-panel">
    <StoryTravelMap v-if="storyTravelRoute" :game="game" :route="storyTravelRoute" :busy="busy || running" :arrived="storyTravelArrived" @depart="storyTravel.depart" @close="storyTravel.close" @cancel="storyTravel.cancel" />
    <div v-show="!storyTravelRoute" :inert="!!storyTravelRoute" style="display: contents">
    <div v-if="!embedded" class="panel-heading">
      <h2>山外有天地</h2>
      <span class="muted">修行成长 · 山河与故人</span>
    </div>
    <nav v-if="!embedded" aria-label="山外诸事">
      <button :class="{ active: tab === 'world' }" @click="tab = 'world'">
        山河见闻
      </button>
      <button
        :class="{ active: tab === 'relationship' }"
        @click="tab = 'relationship'"
      >
        人物缘分
      </button>
    </nav>
    <SceneResponse
      v-if="receipt && !receipt.scene && !receipt.spotlight"
      :reveal-receipt="tab === 'gear' || tab === 'skills'"
      :text="receipt.notes[0] || receipt.next"
      :receipt="receipt"
    />
    <SocialPanel
      :combat-feedback="combatFeedback"
      v-if="tab === 'relationship' || tab === 'arena'"
      :key="tab"
      :game="game"
      :mode="tab"
      :initial-cart="initialCart"
      :initial-race="initialRace"
      @equipment="emit('equipment')"
      @finishing="emit('finishing', $event)"
      :busy="busy"
      :running="running"
      @act="storyTravel.act($event)"
    />
    <div v-else-if="tab === 'world'" class="world-content" :class="{ 'family-route': atlasMode === 'explore' }">
      <nav v-if="!inlandViewAvailable(game) || atlasMode !== 'story'" aria-label="地图路线">
        <button
          :aria-pressed="atlasMode === 'story'"
          @click="atlasMode = 'story'"
        >
          成长行路</button
        ><button
          :aria-pressed="atlasMode === 'explore'"
          @click="openFamilySearch"
        >
          道友寻亲
        </button>
      </nav>
      <p v-if="atlasMode === 'story'" class="atlas-objective">
        此刻所在 · {{ inlandViewAvailable(game) ? sites[travelLocation(game)].name : landmarkLabel(current.title) }}<br />
        <small>{{ inlandViewAvailable(game) ? foundationGoal(game) : current.goal }}</small>
      </p>
      <TravelMap v-if="inlandViewAvailable(game) && atlasMode === 'story'" :game="game" :busy="locked" @act="storyTravel.act($event)" @close="emit('resumeStory')">
        <template #navigation>
          <nav class="atlas-map-navigation" aria-label="地图路线">
            <button aria-pressed="true">成长行路</button>
            <button :disabled="locked" aria-pressed="false" @click="openFamilySearch">道友寻亲</button>
          </nav>
        </template>
      </TravelMap>
      <div v-else-if="atlasMode === 'story'" class="story-atlas-layout">
        <section class="route-preview" aria-label="主线地标详情">
          <label class="route-select">
            查看地标
            <select v-model="selectedRoute">
              <option v-for="node in nodes" :key="node.key" :value="node.key">{{ node.label || landmarkLabel(node.title) }}</option>
            </select>
          </label>
          <p v-if="route.current" class="route-summary">你在此处</p>
          <p v-else-if="route.condition" class="route-summary">
            {{
              route.condition === "不在对应地点"
                ? game.adventure.mist.stage !== "dormant"
                  ? "回行营后可前往药圃或废驿，已查明的证据会保留。"
                  : "先回到现场，再沿相连的道路前往。"
                : route.condition
            }}
          </p>
          <button v-if="route.intent && !route.current" :disabled="locked" @click="emit('travel', route.intent)">
            沿路前往 · {{ route.label || landmarkLabel(route.title) }}
          </button>
          <button v-else :disabled="locked" @click="emit('resumeStory')">
            {{ route.current ? "收起地图，回到此处" : "回到现场，继续追寻线索" }}
          </button>
          <AuctionDestination :game="game" :place="route.key" />
          <details>
            <summary>查看地标远景</summary>
            <img :src="route.image" :alt="route.title + '远景'" loading="lazy" />
            <p v-if="route.current && presences[route.title]?.detail">{{ presences[route.title]?.detail }}</p>
          </details>
        </section>
        <WorldAtlas :game="game" :selected="selectedPlace" story :selected-story="selectedRoute"
          @select-story="selectedRoute = $event" />
      </div>
      <details v-else ref="familyAtlas" class="family-atlas" @toggle="showFamilyAtlas = !!familyAtlas?.open">
        <summary>{{ showFamilyAtlas ? "收起" : "摊开" }}寻亲舆图 · {{ places[selectedPlace].name }}</summary>
        <p v-if="showFamilyAtlas">{{ familyGoal }}</p>
        <WorldAtlas v-if="showFamilyAtlas" :game="game" :selected="selectedPlace" @select="selectFamilySite" />
      </details>
      <FamilySearchScene v-if="atlasMode === 'explore'" :game="game" :place="selectedPlace" :locked="locked" :receipt="receipt"
        @act="storyTravel.act($event)" @select="selectedPlace=$event" @dossier="emit('familyDossier')" @foundation="emit('foundation')" @finishing="emit('finishing', $event)" />
      <details v-if="game.journey.settled" class="retirement">
        <summary>回顾本卷</summary>
        <p>查看这段行旅的成果与未竟之事，之后可以继续当前角色的修行。</p>
        <button :disabled="locked" @click="storyTravel.act({ type: 'retire' })">
          查看修行履历
        </button>
      </details>
    </div>
    </div>
  </section>
</template>

<style>
.atlas-map-navigation { display:flex; flex-wrap:wrap; gap:8px; }
.atlas-objective {
  padding: 7px 10px;
  margin: 8px 0 10px;
  border-left: 2px solid #c3a365;
  font-size: var(--scene-panel-text, 16px);
}
.atlas-objective small { font-size: var(--scene-panel-detail, 14px); }
.story-atlas-layout {
  display: grid;
  gap: 14px;
  align-items: start;
}
.route-preview {
  min-width: 0;
  padding: 12px 14px;
  background: #142e27;
  border: 1px solid #a38e64;
  border-radius: 8px;
  font-size: var(--scene-panel-text, 16px);
}
.route-select { display: grid; gap: 4px; margin-bottom: 12px; font-size: var(--scene-panel-detail, 14px); }
.route-select select {
  width: 100%;
  min-height: 38px;
  padding: 6px 8px;
  font: inherit;
  color: #f6e9c9;
  background: #203d32;
  border: 1px solid #a38e64;
}
.route-preview > .route-summary { margin: 4px 0 8px; }
.modal[data-panel="world"] .route-preview > button { white-space: normal; min-height: 44px; margin: 0; font-size: var(--scene-panel-text, 16px); }
.route-preview details { margin-top: 10px; }
.route-preview summary { cursor: pointer; }
.route-preview img {
  width: 100%;
  max-height: 180px;
  margin-top: 8px;
  object-fit: cover;
}
@media (min-width: 901px) {
  .modal[data-panel="world"]:has(.story-atlas-layout) > .panel-heading { height: auto; min-height: 0; padding: 4px 0; margin-bottom: 8px; }
  .modal[data-panel="world"]:has(.story-atlas-layout) > .panel-heading h2 { margin: 0; }
  .world-content:has(> .story-atlas-layout) {
    display: grid;
    grid-template-columns: auto minmax(0, 1fr);
    gap: 8px 18px;
    align-items: center;
  }
  .world-content:has(> .story-atlas-layout) > :is(nav, .atlas-objective) { padding-block: 0; margin: 0; }
  .story-atlas-layout {
    grid-column: 1 / -1;
    grid-template-columns: minmax(0, 1fr) clamp(260px, 26%, 340px);
  }
  .story-atlas-layout > .world-atlas { grid-area: 1 / 1; min-width: 0; }
  .story-atlas-layout > .route-preview { grid-area: 1 / 2; }
}
</style>



<style scoped>
.skills-panel { font-size: var(--scene-panel-text, 16px); }
.skills-reference { margin-block: 12px; }
.skills-reference > summary { cursor: pointer; }
.family-route { display:grid; grid-template-columns:auto 1fr; align-items:center; gap:0 10px; }
.family-route > nav { grid-column:1; margin:0; }
.family-route > .family-atlas { grid-column:2; }
.family-route > .family-atlas[open], .family-route > :not(nav,.family-atlas) { grid-column:1 / -1; }
@media(max-width:640px){.family-route { display:block; }}
.family-atlas summary { cursor:pointer; width:fit-content; padding:8px 12px; color:#dfcfa5; }
.family-atlas[open] { margin-bottom:10px; }
.queue-form { display:grid; grid-template-columns:minmax(160px,1fr) 90px auto; align-items:end; gap:12px; margin:16px 0; }
.queue-form > label { display:grid; grid-template-rows:auto 42px; gap:6px; margin:0; min-width:0; }
.queue-form select, .queue-form input { box-sizing:border-box; width:100%; height:42px; min-width:0; margin:0; padding:8px; border:1px solid #8e8062; border-radius:5px; color:#f1e4c6; background:#17262b; }
.queue-form > button { margin:0; min-height:42px; white-space:nowrap; }
.queue-controls { display:flex; flex-wrap:wrap; gap:10px; margin-top:12px; }
.queue-controls button { white-space:nowrap; margin:0; }
.queue-quote { margin:14px 0; padding:12px; border-left:2px solid #a48e5c; }
.queue-quote p { margin:6px 0; line-height:1.7; }
.queue-quote small { display:block; line-height:1.7; }
@media(max-width:600px) { .queue-form { grid-template-columns:minmax(0,1fr) 80px; } .queue-form > button { grid-column:1/-1; } }
</style>
