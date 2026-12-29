<script setup lang="ts">
import WoodenArrow from "../presentation/WoodenArrow.vue";
import { provideSceneBackdrop } from "../presentation/scene-backdrop";
import SceneShortcuts from "../presentation/SceneShortcuts.vue";
import { appointmentNote } from "../player-guidance";
import AdmissionScene from "../initiation/AdmissionScene.vue";
import { FoundationPanel, GoldenCorePanel, OuterSeaPanel, ConclavePanel,
  LizhaoPanel, NascentPanel, NascentJourneyPanel } from "./journey-panels";
import { sceneOwner } from "../scene-activity";
import { readStoryPreference, writeStoryPreference } from './story-preference';
import { qiGoal } from '../qi-journey/rules';
import StoryTravelMap from "../wayfaring/StoryTravelMap.vue";
import { useStoryTravel } from "../wayfaring/useStoryTravel";
import { computed, nextTick, ref, watch } from 'vue';
import type { State, Intent } from '../core';
import type { ActionReceipt } from '../action-feedback';
import type { CombatFeedback } from '../foundation-journey/feedback';
import { storyChapter, storyChapters, type StoryChapter } from './story-routing';
import LearningChoices from '../LearningChoices.vue';
import FirstPractice from './FirstPractice.vue';
import OpeningScene from './OpeningScene.vue';
import RoadPanel from '../RoadPanel.vue';
import MistPanel from '../MistPanel.vue';
import QiJourneyPanel from '../qi-journey/QiJourneyPanel.vue';
import SectContestScene from '../sect-contest/SectContestScene.vue';
const props=defineProps<{game:State;busy:boolean;showRoad:boolean;navigationDock?:HTMLElement;entryChapter?:string;receipt?:ActionReceipt|null;combatFeedback?:CombatFeedback|null}>();
const emit=defineEmits<{conversation:[active:boolean];finishing:[active:boolean];outcomeHold:[active:boolean];sound:[cue:import("../sound-cues").SoundCue];stopSound:[cue:import("../sound-cues").SoundCue];scene:[chapter:StoryChapter];act:[intent:Intent];cultivate:[];practiceMat:[];familyTrail:[];map:[];breakthrough:[];mist:[];road:[];equipment:[];forge:[];board:[];sect:[];inventory:[]}>();
const travel=useStoryTravel(()=>props.game,()=>props.busy,intent=>emit('act',intent));
const {route:travelRoute,arrived:travelArrived}=travel;
function actFromChapter(intent: Intent) {
  if (intent.type === 'foundationJourney' && intent.action.kind === 'travel') {
    travel.open(intent, "quoted");
    return;
  }
  travel.act(intent);
}
const preferred=ref(props.entryChapter || readStoryPreference(props.game, localStorage) || (props.game.adventure.step === 'done' && !props.game.journey.learning.book ? 'rewards' : props.showRoad ? 'road' : ''));
const shorePerson=ref<"gu" | "ye">();
function openShore(person?: "gu" | "ye") { shorePerson.value=person; preferred.value='sea'; }
watch(() => props.entryChapter, (entry) => { if (entry && !encounter.value) preferred.value=entry; });
// A completed inland journey changes the actual scene, regardless of the last opened preparation tab.
// The destination world may mount for the first time when we switch chapters.
const arrivalFrom = ref<State["foundationJourney"]["location"]>();
watch(() => props.game.foundationJourney.location, (place, previous) => {
  if (place !== previous && props.game.realm >= 1 && props.game.goldenCore.expedition === 'idle') {
    arrivalFrom.value = previous;
    preferred.value = 'foundation';
  }
});
watch(() => props.showRoad, (road) => { if (!encounter.value) preferred.value=road ? 'road' : 'mist'; });
watch(() => props.game.adventure.step, (step,old) => { if(step==='done' && old!=='done' && !props.game.journey.learning.book) preferred.value='rewards'; });
watch(() => props.game.qiJourney.narrative.initiation.kit, (kit,old) => { if(old==='none' && kit!=='none')preferred.value='rewards'; });
watch(() => props.game.journey.learning.book, (book,old) => { if(book&&!old) preferred.value='practice'; });
const chapters=computed(()=>storyChapters(props.game,props.showRoad).filter(item=>item.id!=='conclave'));
const chapter=computed(()=>storyChapter(props.game,preferred.value,props.showRoad));
const appointment = computed(() => {
  const s = props.game;
  if (s.adventure.step !== "done" || s.story.deadline - s.month > 12) return "";
  return appointmentNote(s);
});
const growthAtHome = computed(() => props.game.qi < 120 || props.game.qiJourney.gates === 2);
const growthLabel = computed(() => {
  const s = props.game;
  if (!growthAtHome.value) return "查看炼气历练";
  if (!s.qiJourney.cultivation.middle) return s.qi < 119 ? "回洞府积累灵息" : "回洞府贯通小周天";
  return s.qiJourney.gates === 2 ? "回洞府筹备筑基" : "回洞府修行";
});
watch(chapter, value => emit('scene', value), { immediate: true });
watch(chapter, value => { if (value !== 'sea') shorePerson.value=undefined; });
const encounter=computed(()=>!!sceneOwner(props.game));
// Loading or mounting mid-encounter must also retain that journey after its final turn.
// Otherwise the temporary forced chapter would fall back to the old road preference.
watch(() => encounter.value ? chapter.value : null, (owner) => {
 if (owner) preferred.value=owner;
}, { immediate: true });
watch([chapter, () => props.game], () => writeStoryPreference(props.game, chapter.value, localStorage), { immediate: true });
function followGrowth(){ if(props.game.realm) { preferred.value=props.game.realm === 1 ? 'foundation' : props.game.realm === 3 ? 'nascent' : props.game.conclave.stage >= 2 ? 'nascent' : 'sea'; return; } if(growthAtHome.value) emit('cultivate'); else preferred.value='qi'; }
function choose(id:string){if(!encounter.value&&!props.busy)preferred.value=id;}
const storyLocation = ref<HTMLElement>();
const foundationPanel = ref<InstanceType<typeof FoundationPanel>>();
const seaPanel = ref<InstanceType<typeof OuterSeaPanel>>();
// On first visit the destination may still be loading when the receipt closes.
const arrival = ref<"flight" | "journey" | "tide">();
watch([arrival, chapter, foundationPanel, seaPanel], ([request, site, inland, sea]) => {
  if (!request) return;
  if (request === "tide" && site === "sea") {
    if (!sea) return;
    sea.inspectTide();
  } else if (request !== "tide" && site === "foundation") {
    if (!inland) return;
    if (request === "flight") inland.openFlightLesson();
    else inland.focusFirstJourney();
  }
  arrival.value = undefined;
}, { flush: "post" });
function openFoundationFlightLesson() {
  arrival.value = "flight";
}
async function followRidgeRoad() {
  choose("road");
  await nextTick();
  const title = storyLocation.value?.querySelector<HTMLElement>(".road-panel .narrative-heading h2");
  if (title) {
    title.tabIndex = -1;
    title.focus({ preventScroll: true });
  }
}
async function returnToFoundation() {
  choose("foundation");
  await nextTick();
  arrival.value = "journey";
}
const roadPanel = ref<InstanceType<typeof RoadPanel>>();
async function leaveYard() {
  choose("road");
  await nextTick();
  if (props.game.adventure.road.stage === "home" && !props.game.adventure.road.thanked)
    roadPanel.value?.openObjective();
}
const qiPanel = ref<InstanceType<typeof QiJourneyPanel>>();
async function inspectQiSite(site:"prepare"|"caravan"|"journey") {
  choose("qi");
  await nextTick();
  qiPanel.value?.inspectSite(site);
}
const travelMapOpen = computed(() => !!travelRoute.value || !!foundationPanel.value?.mapOpen);
const backdrop = provideSceneBackdrop();
defineExpose({ backdrop, travelRoute, inspectTide: () => { arrival.value = "tide"; }, inspectQiSite, choose, travelMapOpen, openFoundationFlightLesson, openRoadObjective: () => roadPanel.value?.openObjective() });
</script>
<template>
 <div class="story-scenes" :data-chapter="chapter" :class="{'travel-open':!!travelRoute}">
  <StoryTravelMap v-if="travelRoute" :game="game" :route="travelRoute" :busy="busy" :arrived="travelArrived" @depart="travel.depart" @close="travel.close" @cancel="travel.cancel" />
  <div ref="storyLocation" class="story-location" v-show="!travelRoute" :inert="!!travelRoute">
  <Teleport :to="navigationDock || 'body'" :disabled="!navigationDock">
  <nav v-if="chapters.length>1" v-show="!travelRoute" class="story-chapters" aria-label="查看已有行旅">
   <SceneShortcuts :grouped="!!navigationDock" :label="chapters.find(item => item.id === chapter)?.label ?? '切换行旅'">
     <button v-for="item in chapters" :key="item.id" :aria-pressed="chapter===item.id" :disabled="busy||encounter" @click="choose(item.id)">{{item.label}}</button>
   </SceneShortcuts>
  <button v-if="!game.realm && game.journey.learning.book && !encounter && !['qi', 'practice', 'rewards'].includes(chapter) && (chapter !== 'road' || game.expedition.cleared >= 2 || game.qi >= 119)" class="growth-return" :title="qiGoal(game) ?? undefined" :disabled="busy" @click="followGrowth">{{ growthLabel }} <WoodenArrow /></button>
  </nav>
  </Teleport>
  <aside v-if="!encounter && appointment" class="known-guidance" aria-label="已知约期与行路"><p>{{ appointment }}</p></aside>
  <AdmissionScene v-if="chapter==='admission'" :game="game" :busy="busy" @act="travel.act($event)" />
  <LearningChoices v-else-if="chapter==='rewards'" standalone :game="game" :busy="busy" @act="travel.act($event)" @close="followGrowth" />
  <FirstPractice v-else-if="chapter==='practice'" standalone :game="game" :busy="busy" @forge="emit('forge')" @close="leaveYard" @cultivate="emit('cultivate')" />
  <OpeningScene v-else-if="chapter==='opening'" :game="game" :busy="busy"
    @sound="emit('sound', $event)" @stop-sound="emit('stopSound', $event)" @conversation="emit('conversation', $event)"
    @act="travel.act($event)" @cultivate="emit('cultivate')" @finishing="emit('finishing', $event)" />
  <RoadPanel v-else-if="chapter==='road'" ref="roadPanel" :game="game" :busy="busy" :receipt="receipt" @act="travel.act($event)" @cultivate="emit('cultivate')" @equipment="emit('equipment')" @forge="emit('forge')" @foundation="returnToFoundation" @map="emit('map')" @breakthrough="emit('breakthrough')" @mist="preferred = 'mist'; emit('mist')" @finishing="emit('finishing', $event)" />
  <MistPanel @family-trail="emit('familyTrail')" v-else-if="chapter==='mist'" :game="game" :busy="busy" :receipt="receipt" @act="travel.act($event)" @cultivate="emit('cultivate')" @road="preferred = 'road'; emit('road')" />
  <QiJourneyPanel ref="qiPanel" @sound="emit('sound', $event)" v-else-if="chapter==='qi'" :game="game" :busy="busy" @act="travel.act($event)" @facilities="emit('cultivate')" @board="emit('board')" @gear="emit('equipment')" @sect="emit('sect')" @inventory="emit('inventory')" @finishing="emit('finishing', $event)" />
  <FoundationPanel ref="foundationPanel" @road="followRidgeRoad" v-else-if="chapter==='foundation'" :game="game" :arrival-from="arrivalFrom" :busy="busy" :combat-feedback="combatFeedback" @act="travel.act($event)" @equipment="emit('equipment')" @finishing="emit('finishing', $event)" @sound="emit('sound', $event)" @stop-sound="emit('stopSound', $event)" />
  <SectContestScene v-else-if="chapter==='contest'" :game="game" :busy="busy" @act="actFromChapter" @finishing="emit('finishing', $event)" />
  <LizhaoPanel v-else-if="chapter==='lizhao'" :game="game" :busy="busy" @act="travel.act($event)" @finishing="emit('finishing', $event)" />
  <NascentJourneyPanel @record="emit('act', $event)" v-else-if="chapter==='nascentJourney'" :game="game" :busy="busy" @act="travel.act($event)" @cultivate="emit('practiceMat')" @sea="choose('sea')" @outcome-hold="emit('outcomeHold', $event)" />
  <NascentPanel @conversation="emit('conversation', $event)" @sound="emit('sound', $event)" @stop-sound="emit('stopSound', $event)" v-else-if="chapter==='nascent'" :game="game" :busy="busy" @act="travel.act($event)" @finishing="emit('finishing', $event)" />
  <GoldenCorePanel v-else-if="chapter==='golden'" :game="game" :busy="busy" @act="actFromChapter" @finishing="emit('finishing', $event)" />
  <OuterSeaPanel ref="seaPanel" @meeting="preferred='conclave'" v-else-if="chapter==='sea'" :entry-person="shorePerson" :game="game" :busy="busy" @act="travel.act($event)" @finishing="emit('finishing', $event)" />
  <ConclavePanel :entry-object="game.conclave.location==='away' ? game.outerSea.reminded ? 'letter' : 'chamber' : undefined" @shore="openShore" v-else-if="chapter==='conclave'" :game="game" :busy="busy" @act="travel.act($event)" @finishing="emit('finishing', $event)" />
  </div>
 </div>
</template>
<style scoped>
.known-guidance {flex:0!important;color:#e9ddc2;background:#112d25e8;padding:4px 12px;font-size:13px;}
.known-guidance p {margin:4px 0;}
.story-location {height:100%;min-height:0;display:flex;flex-direction:column;}
.story-location > :not(.story-chapters) {flex:1;min-height:0;}
@media (max-width: 900px) {
  /* A direct battle stage has only positioned children in the scrolling story layout. */
  .story-location > :deep(.narrative-stage.in-combat) {
    flex: 1 0 auto;
    height: calc(100dvh - 92px);
    min-height: 440px;
  }
}
.story-scenes.travel-open {overflow:auto;}
.story-scenes { width:100%; min-height:0; }
.story-scenes[data-chapter=opening] { height:100%; }
.story-chapters { display:flex; flex-wrap:wrap; gap:8px; margin:0 0 10px; }
.story-chapters button { border:1px solid #a98e5980; background:#112d25; color:#e9ddc2; padding:8px 14px; cursor:pointer; }
.story-chapters button[aria-pressed=true] { border-color:#dec187; background:#305342; }
.story-chapters button:disabled { opacity:.6; cursor:default; }
</style>
