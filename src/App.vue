<script setup lang="ts">
import CrossingScene from "./crossing/CrossingScene.vue";
import { lizhaoLandscapes, returningTideHall } from "./presentation/realm-landscapes";
import { activityName, workName } from "./realm-work";
import SceneShortcuts from "./presentation/SceneShortcuts.vue";
import { journalText } from "./journal/entry-text";
import FieldSign from "./field-signs/FieldSign.vue";
import { ferryLandscape } from "./world-revisits/landscapes";
import PathPreview from "./techniques/PathPreview.vue";
import SessionNotice from './SessionNotice.vue';
import EventChoices from './scene2d/EventChoices.vue';
import { gateGlimpse } from "./proof-chronicle/content";
import { providePeerArt } from "./presentation/use-peer-art";
import { momentFilm } from "./threshold/moment";
import CinemaScreen from "./presentation/CinemaScreen.vue";
import {mayRevisit} from "./first-volume/debts";
import {volumeFilm} from "./high-realms/films";
import EnvironmentFilm from "./presentation/EnvironmentFilm.vue";
import SecondScene from "./second-volume/SecondScene.vue";
import {inSecond} from "./second-volume/state";
import VolumeScene from "./first-volume/VolumeScene.vue";
import {activeVolume} from "./first-volume/state";
import ArrivalInscription from "./initiation/ArrivalInscription.vue";
import { provideSceneScore } from "./presentation/scene-score";
import { provideRevealMusic } from "./presentation/reveal-music";
import { filmEffect, provideCinema } from "./presentation/cinema";
import { commandFilm, openedWell } from "./presentation/cinema-events";
import JournalPanel from "./JournalPanel.vue";
import WoodenArrow from "./presentation/WoodenArrow.vue";
import HeroPortrait from "./presentation/HeroPortrait.vue";
import DialogueSettings from './presentation/dialogue/DialogueSettings.vue';
import DesktopDisplaySettings from './presentation/DesktopDisplaySettings.vue';
import { useDialoguePreferences } from './presentation/dialogue/preferences';
import { useReadingSize } from "./presentation/use-reading-size";
import { randomCharacterName } from "./character-name";
useDialoguePreferences();
const { largeReading, readingNotice, setTextSize } = useReadingSize();
import CharacterSheet from "./presentation/CharacterSheet.vue";
import {useActorPlayback} from "./presentation/actor-action/use-actor-playback";
import LineagePractice from "./presentation/LineagePractice.vue";
import { crossroads } from "./progression/foundation-crossroads";
import ReturnVisit from "./timeline/ReturnVisit.vue";
import WatchReturn from "./timeline/WatchReturn.vue";
import { storyChapters } from "./scene2d/story-routing";
import ResonanceVisit from "./timeline/ResonanceVisit.vue";
import YearsApart from "./timeline/YearsApart.vue";
import TideLetter from "./presentation/TideLetter.vue";
import LifeCard from "./life-card/LifeCard.vue";
import FoundationCrossroads from "./presentation/FoundationCrossroads.vue";
import { currentPractice } from "./progression/field-practice";
import { fieldReturn } from "./presentation/field-return";
import FieldPractice from "./presentation/FieldPractice.vue";
import PracticeChoices from "./presentation/PracticeChoices.vue";
import CultivationScene from "./qi-cultivation/CultivationScene.vue";
import CultivationPanel from "./qi-cultivation/CultivationPanel.vue";
import { hasCultivationKit } from "./initiation/rules";
import AscensionPanel from "./ascension/AscensionPanel.vue";
import BattleSettlement from "./scene2d/combat/BattleSettlement.vue";
import { battleSettlementKey, settlementReceipt, type SettlementField } from "./scene2d/combat/battle-settlement";
import { recordBattleTurn, type BattleContribution } from "./scene2d/combat/battle-contribution";
import { combatOwner, usesCombatLayout } from "./scene-activity";
import { preparationOutcome, type PreparationSelection } from "./workshop/preparation";
import { continuesWorkshopPreparation, forgetInterruptedPreparation, interruptedPreparation, readInterruptedPreparation, rememberInterruptedPreparation } from "./workshop/interrupted-order";
import { rejectedActionReason } from "./action-diagnostics";
import StoryTravelMap from "./wayfaring/StoryTravelMap.vue";
import { useStoryTravel } from "./wayfaring/useStoryTravel";
import { storyRoute, storyArrived } from "./wayfaring/story-routes";
import { studyError } from "./wayfaring/rules";
import { additionalStoryRoute } from "./wayfaring/additional-story";
import { familyQuestPlace } from "./expedition/progression";
import { forgetFamilySearch, readFamilySearch, rememberFamilySearch } from "./exploration/family-search-resume";
import StoryScenes from "./scene2d/StoryScenes.vue";
import SceneVeil from "./presentation/SceneVeil.vue";
import { passagePlace } from "./presentation/cultivation-passage";
import { advanceStoryPreference, writeStoryPreference } from './scene2d/story-preference';
import { eventSpeech } from "./presentation/dialogue/event-speech";
import EventScene from "./scene2d/EventScene.vue";
import {goldenCap} from "./conclave/state";
import { goldenGoal } from "./golden-core/rules";
import LearningChoices from "./LearningChoices.vue";
import FirstPractice from "./scene2d/FirstPractice.vue";
import { techniques } from "./core";
import GrowthPreview from "./GrowthPreview.vue";
import InjuryImpact from "./InjuryImpact.vue";
import {
  ref,
  toRef,
  defineAsyncComponent,
  shallowRef,
  computed,
  onMounted,
  onUnmounted,
  watch,
  nextTick,
  provide,
} from "vue";
const preparationSelection = ref<PreparationSelection | null>(null);
const inventoryProof = ref(false);
const inventoryRelic = ref<"sword" | "vial">();
const inventoryPouch = ref(false);
const inventoryEquipment = ref(false);
const playtestEnabled = new URLSearchParams(window.location.search).get("playtest") === "1";
import GameHelp from "./feedback/GameHelp.vue";
import { build, playableScope } from "./feedback/build";
import type { FlightArchive } from "./demo/flight-archives";
import { demoBoundary, flightArchive } from "./demo/scope";
import DemoEnding from "./demo/DemoEnding.vue";
const PlaytestRecorder = defineAsyncComponent(
  () => import("./playtest/PlaytestRecorder.vue"),
);
import { defineStore } from "pinia";
import { currentLandmark, presences } from "./landmarks";
import { actionAudio, battleMoveSound, breakthroughMusic } from "./action-sound";
import { realmEffectFiles, realmSoundKey, stopRealmSoundKey } from "./presentation/realm-effects";
import { ascendantSoundKey, imprintSoundKey } from "./scene2d/combat/imprint-sound";
import { styleSoundKey } from "./scene2d/combat/style-sound";
import { milestoneRevealSounds } from "./milestone-feedback";
import type { SoundCue } from "./sound-cues";
import { gameAudioScene } from "./audio-scene";
import { createMusicPlayer, musicNames } from "./local-music";
import FoundationJourney from "./FoundationJourney.vue";
import { breakthroughError, foundationRetreatQuote } from "./foundation";
import { workshopQuote } from "./workshop/rules";
import FoundationOdds from "./presentation/FoundationOdds.vue";
import PreparationValues from "./PreparationValues.vue";
import SealedEndingScene from "./nascent-journey/SealedEndingScene.vue";
import LifeReview from "./LifeReview.vue";
import DeathScene from "./mortality/DeathScene.vue";
import { automaticPause, type PauseReason } from "./cultivation-feedback";
import { journeyHorizon } from "./world-ambition";
import { openingGuide } from "./opening-guide";
import { expeditionGoal } from "./expedition/progression";
import { createSoundscape, soundSettings, type SoundMood } from "./audio";
// Audio is presentation only; successful persisted outcomes trigger effects.
const localMusicEnabled = true;
let music:
  ReturnType<typeof import("./local-music").createMusicPlayer> | undefined;
const soundPreferenceKey = "xxrs-sound-v1";
const musicVolumeKey = "xxrs-local-music-volume";
const defaultMusicVolume = 0.45;
const musicVolume = ref(defaultMusicVolume);
function readMusicVolume(raw: string | null) {
  const value = raw?.trim() ? Number(raw) : defaultMusicVolume;
  return Number.isFinite(value) ? Math.max(0, Math.min(1, value)) : defaultMusicVolume;
}
const sceneConversation = ref(false);
const localScore = provideSceneScore();
const panelScore = provideSceneScore("panel");
const visibleScore = computed(() => !titleScreen.value && !ui.history && view.value === "story" &&
  localScore.value?.chapter === audioChapter.value ? localScore.value : undefined);
const musicNotice = ref("");
const musicTitle = ref("");
const musicPlaying = ref("");
const breakthroughScore = ref<ReturnType<typeof breakthroughMusic>>(null);
let breakthroughTimer: ReturnType<typeof setTimeout> | undefined;
function stopBreakthroughScore() {
  clearTimeout(breakthroughTimer);
  breakthroughScore.value = null;
}
import { createFileEffects } from "./file-effects";
import { nascentLandmark } from "./nascent-journey/landmark";
import { provideEndingAudio } from "./nascent-journey/ending-audio";
import { provideTravelAudio, travelEffectGain, type TravelBed } from "./wayfaring/travel-audio";
import { provideFlightPresentation } from "./wayfaring/flight-presentation";
import { endingAudioFiles } from "./nascent-journey/ending-sound-cues";
import { afterAudio } from "./nascent-soul/after-audio";
const sound = createSoundscape(undefined, createFileEffects());
provide(stopRealmSoundKey, cue => sound.stopCue(cue));
provide(realmSoundKey, cue => sound.cue(cue, { channel: "realm-impact" }));
provide(imprintSoundKey, {
  play: cue => sound.cue(cue, {channel: "combat-imprint", gain: cue === "pearl-reflect" ? .57 : .78}),
  stop: () => sound.stopChannel("combat-imprint"),
});
provide(ascendantSoundKey, {
  play: (cue, layered) => sound.cue(cue, { channel: "combat-ascendant", gain: layered ? .56 : .88 }),
  stop: () => sound.stopChannel("combat-ascendant"),
});
provide(styleSoundKey, {
  stopCommand: cue => sound.stopCue(cue),
  play: (cue,source) => {
    if(source==="rival")return sound.cue(cue,{channel:"combat-rival",gain:.48});
    // Recovery and the returning wave must not cut off the bell or blade on contact.
    const tail = cue === "spring-return" || cue === "tide-recall";
    sound.cue(cue, { channel: tail ? "combat-return" : "combat-style", gain: tail ? .54 : .86 });
  },
  stop: source => {
    if(source==="rival")return sound.stopChannel("combat-rival");
    sound.stopChannel("combat-style");
    sound.stopChannel("combat-return");
  },
});
let combatResultTimer: ReturnType<typeof setTimeout> | undefined;
function cancelCombatResult() {
  clearTimeout(combatResultTimer);
  combatResultTimer = undefined;
}
const endingAudio = provideEndingAudio(cue => sound.cue(cue, {channel: "ending-moment"}));
let departureAudio: TravelBed = { music: "home", ambient: null };
let travelScore: symbol | undefined;
const travelOnStage = provideTravelAudio(
  cue => sound.cue(cue, { channel: "travel-actions", gain: travelEffectGain(cue) }),
  () => sound.stopChannel("travel-actions"),
  () => departureAudio,
  cue => music?.cut(cue, true),
);
const audibleTravel = computed(() => titleScreen.value || game.value?.pending ? undefined : travelOnStage.value);
const flightPresentation = provideFlightPresentation();
const quietEndingMusic = computed(() => {
  if (titleScreen.value || cinema.score.value) return false;
  const ending = game.value?.nascentJourney.ending;
  return endingAudio.quiet.value || (endingAudio.stage.value && ending?.outcome === "teach" &&
    ending.legacy.recipient !== "none" && !ending.legacy.witnessed);
});
function syncMusicVolume() {
  music?.settings(soundPrefs.value.enabled, quietEndingMusic.value ? 0 : musicVolume.value);
}
function playSceneSound(cue: import('./sound-cues').SoundCue) {
  if (game.value?.nascentSoul.emerged && cue === "study") sound.cue(cue, afterAudio(cue));
  else sound.cue(cue);
  if(cue==='nascent-breakthrough' && soundPrefs.value.enabled && musicVolume.value>0) {
    stopBreakthroughScore(); breakthroughScore.value='nascent-rise';
    breakthroughTimer=setTimeout(stopBreakthroughScore,11000);
  }
}
function stopSceneSound(cue: import('./sound-cues').SoundCue) {
  sound.stopCue(cue);
  if(['nascent-breakthrough','golden-breakthrough','breakthrough'].includes(cue))stopBreakthroughScore();
}
const soundPrefs = ref(soundSettings(null));
const soundNotice = ref("");
const soundPreferenceNotice = ref("");
let audioInactive = document.hidden;
function syncMusicPause(travelPaused: boolean) {
  music?.hidden(audioInactive || travelPaused, !audioInactive && travelPaused && flightPresentation.value > 0);
}
function blurSound() {
  audioInactive = true;
  cancelCombatResult();
  stopBreakthroughScore();
  sound.hidden(true);
  music?.hidden(true);
}
function applySoundPreference() {
  if (!soundPrefs.value.enabled) { stopBreakthroughScore(); cancelCombatResult(); }
  sound.settings(soundPrefs.value);
  syncMusicVolume();
}
function syncSoundPreference(event: StorageEvent) {
  if (event.key === soundPreferenceKey || event.key === null) {
    soundPrefs.value = soundSettings(event.newValue);
    applySoundPreference();
  }
  if (event.key === musicVolumeKey || event.key === null) {
    musicVolume.value = readMusicVolume(event.newValue);
    syncMusicVolume();
  }
}
if (import.meta.hot)
  import.meta.hot.dispose(() => {
    stopBreakthroughScore();
    music?.dispose();
    cancelCombatResult();
    sound.dispose();
  });
function saveAudioPreference(key: string, value: string) {
  try {
    localStorage.setItem(key, value);
    soundPreferenceNotice.value = "";
  } catch {
    soundPreferenceNotice.value = "声音设置已生效，本次未能记住设置。";
  }
}
function storeSound() {
  applySoundPreference();
  saveAudioPreference(soundPreferenceKey, JSON.stringify(soundPrefs.value));
}
function storeMusicVolume() {
  syncMusicVolume();
  saveAudioPreference(musicVolumeKey, String(musicVolume.value));
}
async function unlockSound() {
  if (soundPrefs.value.enabled) music?.unlock();
  if (soundPrefs.value.enabled)
    soundNotice.value = (await sound.unlock())
      ? ""
      : "此设备暂不能播放声音，游戏仍可正常进行。";
}
async function toggleSound() {
  soundPrefs.value.enabled = !soundPrefs.value.enabled;
  storeSound();
  if (soundPrefs.value.enabled) await unlockSound();
}

import { presentedEventChoices } from "./scene2d/event-options";
import { returnInvitation } from "./qi-journey/invitation";
import { familiarPractice, preparationRoutes } from "./qi-journey/preparation";
import { qiSites } from "./qi-journey/content";
import { origins, originProspects } from "./origin";
import {
  aptitudes,
  activeEventId,
  companion,
  type Aptitude,
  createPlayerGame,
  dispatch,
  eventView,
  breakthroughDetails,
  nextGoal,
  actionError,
  preparationError,
  migrateSave,
  MAX_QI,
  type State,
  type Activity,
  type Intent,
} from "./core";
import { luchiView } from "./characters";
import WorldPanel from "./WorldPanel.vue";
import { qiReturnFeedback } from "./qi-journey/return-feedback";
import { letterDesk } from "./correspondence/desk";
const openedLetter = ref<string>();
function openRetreatLetter(id: string) {
  openPanel("correspondence");
  if (dialog.value === "correspondence") openedLetter.value = id;
}
const desk = computed(() => game.value && letterDesk(game.value));
const urgent = computed(() => desk.value?.urgent ?? []);
const importantLetters = computed(()=>urgent.value.length);
import CorrespondencePanel from "./correspondence/CorrespondencePanel.vue";
import RetreatWarning from "./correspondence/RetreatWarning.vue";
import { useRetreatWarning } from "./correspondence/use-retreat-warning";
import { practiceDuration } from "./correspondence/retreat-risks";
const mailLabel = computed(() => {
  const s = game.value;
  if (!s) return "传讯";
  if (importantLetters.value) return "传讯 · 要事 " + importantLetters.value;
  if (!s.realm) {
    const count = s.correspondence.letters.filter(l => !l.read).length;
    return count ? "传讯 · 未读 " + count : "传讯";
  }
  if (desk.value?.leads.length) return "传讯 · 线索 " + desk.value.leads.length;
  return desk.value?.current.some(g => g.letters.some(l => !l.read)) ? "传讯 · 有未读" : "传讯";
});
import SavePanel from "./SavePanel.vue";
import PanelFoldButton from './presentation/PanelFoldButton.vue';
import PanelFoldTransition from './presentation/PanelFoldTransition.vue';
import MentorCourt from "./initiation/MentorCourt.vue";
import MountainCourt from "./sect-return/MountainCourt.vue";
import QinStory from "./qin-zhaowan/QinStory.vue";
import { recognitionView } from "./recognition/view";
import RecognitionPanel from "./recognition/RecognitionPanel.vue";
import { currentOffice, eligibleOffice } from "./recognition/rules";
import InventoryPanel from "./InventoryPanel.vue";
import { writeSlot } from "./save-slots";
import { adventureScenes, adventureGoal } from "./adventure";
import { roadScenes, roadGoal } from "./road";
import { mistScenes, mistGoal } from "./mist";
import SceneBackdrop from "./SceneBackdrop.vue";
import PracticeStage from "./PracticeStage.vue";
import RetreatStage from "./presentation/retreat/RetreatStage.vue";
import { retreatDuration, carryLetter, type RetreatTimeline } from "./presentation/retreat/timeline";
import { nascentCap } from "./nascent-journey/growth";
import CultivationOutlook from "./CultivationOutlook.vue";
import { retreatPlan } from "./retreat";
import CultivationStatus from "./CultivationStatus.vue";
import {
  realmStageLabel,
  remainingLifeMonths,
  formatLifeMonths,
} from "./progression";
import ActionFeedback from "./ActionFeedback.vue";
import CombatFeedbackView from "./foundation-journey/CombatFeedback.vue";
import {
  combatFeedback as projectCombatFeedback,
  type CombatFeedback,
} from "./foundation-journey/feedback";
const combatFeedback = shallowRef<CombatFeedback | null>(null);
import SceneArrival from "./SceneArrival.vue";
import { actionReceipt, type ActionReceipt } from "./action-feedback";
import AscendantHall from "./ascendant-trial/AscendantHall.vue";
const shrine = ref<InstanceType<typeof AscendantHall>>();
import InnerSeal from "./secret-pact/InnerSeal.vue";
import RiftScene from "./retreat-rift/RiftScene.vue";
import LessonTrail from "./nascent-journey/LessonTrail.vue";
import TidePause from "./tide-survey/TidePause.vue";
import { destinations as foundationPlaces } from "./foundation-journey/content";
import RevisitScene from "./progression/RevisitScene.vue";
import HiddenSite from "./progression/HiddenSite.vue";
import SkyRoad from "./nascent-journey/SkyRoad.vue";
import RiftSign from "./retreat-rift/RiftSign.vue";
const riftScene=ref<InstanceType<typeof RiftScene>>();
import ShadowPractice from "./field-signs/ShadowPractice.vue";
import TerraceDew from "./qi-cultivation/TerraceDew.vue";
import RoadLetter from "./origin-road/RoadLetter.vue";
import TrainAtMat from "./qi-cultivation/TrainAtMat.vue";
import BreathRetreat from "./qi-cultivation/BreathRetreat.vue";
import ResumeRetreat from "./growth-continuity/ResumeRetreat.vue";
import ResumeBreath from "./qi-cultivation/ResumeBreath.vue";
import { atFirstGate, breathSign, canReviewMain } from "./qi-cultivation/first-breath";
import BirthdayMoment from "./presentation/BirthdayMoment.vue";
import PracticeOutcome from './presentation/PracticeOutcome.vue';
import { practiceOutcome, practiceOutcomeNames, type PracticeOutcome as PracticeOutcomeData } from './presentation/practice-outcome';
const birthdayPending = ref(false);
const practiceResult=shallowRef<PracticeOutcomeData|null>(null);
const receipt = shallowRef<ActionReceipt | null>(null);
const receiptExpanded = ref(false);
const storyBattleFinishing = ref(false);
const localBattleHold = ref(false);
const panelBattleFinishing = ref(false);
const holdEarlyStoryReport = computed(() => game.value?.realm === 0 && storyBattleFinishing.value);
const receiptWaitingFor = ref<"story" | "panel" | null>(null);
const receiptBattleFinishing = computed(() => receiptWaitingFor.value === "panel"
  ? panelBattleFinishing.value
  : receiptWaitingFor.value === "story" && storyBattleFinishing.value);
const showingReceipt = computed(() => receiptExpanded.value && !receiptBattleFinishing.value);
const battleSettlement = shallowRef<{ field: SettlementField; receipt: ReturnType<typeof settlementReceipt>; cue?: SoundCue; wellOpened?: boolean } | null>(null);
const pendingBattleField = ref<SettlementField | null>(null);
const closingBattleAudio = shallowRef<ReturnType<typeof gameAudioScene> | null>(null);
let battleStart: { start: State; last: State; resumed: boolean; contribution?: BattleContribution } | undefined;
const activeEncounter = (state: State) => state.adventure.rescue ? 'rescue' : combatOwner(state);
const visibleBattleSettlement = computed(() => {
  const result = battleSettlement.value;
  if (!result || receiptBattleFinishing.value) return null;
  const nextLabel = result.field === 'rescue' ? (result.receipt.tone === 'success' ? '照看药工' : result.receipt.tone === 'warning' ? '回到祠门' : '回到药庐') :
    completedAfterBattle.value ? '查看归途' :
    result.field === 'expedition' ? (game.value?.adventure.road.stage === 'pass' ? '回到青嶂关' : '回到行营') :
    result.field === 'arena' || result.receipt.returnTo === 'arena' ? '回到试剑榜' : '回到现场';
  return { ...result, nextLabel };
});
watch(visibleBattleSettlement, (result, previous) => {
  if (result?.wellOpened && result.receipt !== previous?.receipt && cinema.show({kind: "well"})) return;
  if (result?.cue && result.receipt !== previous?.receipt) sound.cue(result.cue, { channel: 'combat' });
});
provide(battleSettlementKey, {
  current: visibleBattleSettlement,
  activeField: computed(() => battleSettlement.value?.field ?? pendingBattleField.value ??
    (receiptExpanded.value && receipt.value?.valleyHarvest ? 'story' : null)),
  continueBattle,
});
async function continueBattle() {
  const result = visibleBattleSettlement.value;
  if (!result) return;
  battleSettlement.value = null;
  if (completedAfterBattle.value) {
    globalTravel.viewReturn();
    return;
  }
  receipt.value = result.receipt;
  await closeReceipt();
  await nextTick();
  const target = document.querySelector<HTMLElement>(dialog.value ? '.modal h2' : '.story-location :is(.opening-stage, .road-panel, .narrative-heading h2)');
  if (target) {
    if (!target.hasAttribute('tabindex')) target.tabIndex = -1;
    target.focus({ preventScroll: true });
  }
}
const receiptSerial = ref(0);
const arrivalFinished = ref(false);
const practicePlayback=useActorPlayback<Activity>();
const practice=practicePlayback.frame;
const practiceSerial = ref(0);
let receiptTimer: ReturnType<typeof setTimeout> | undefined;
let hasShownRetreat = false;
let actionOrigin: HTMLElement | null = null;
async function closeReceipt() {
  combatFeedback.value = null;
  const practiceHandoff = receiptExpanded.value && view.value === 'story' && receipt.value?.practiceHandoff;
  const foundationHandoff = breakthroughHandoff.value;
  const milestone = receiptExpanded.value && game.value?.social.gender === "male"
    ? receipt.value?.milestone?.kind : undefined;
  const championship = receiptExpanded.value ? receipt.value?.milestone?.championship : undefined;
  const returnPanel = receipt.value?.returnTo;
  const returnToStory = receipt.value?.returnToStory;
  const returnToPerson = !!returnPanel || receipt.value?.ritual === "duel";
  receiptExpanded.value = false;
  receiptWaitingFor.value = null;
  receipt.value = null;
  clearTimeout(receiptTimer);
  if (milestone === "foundation" || milestone === "golden" || milestone === "emergence") {
    const life = game.value?.life;
    arrivalInscription.value = milestone;
    sound.cue(milestone === "foundation" ? "map-brush" : "ward-bell", {gain:.4});
    await new Promise<void>(resolve => { volumeFinished = resolve; });
    if (game.value?.life !== life || titleScreen.value) return;
  }
  if (foundationHandoff === "road") {
    storyEntry.value = "road";
    await resumeStory();
    await nextTick();
    storyScenes.value?.choose("road");
  } else if (foundationHandoff === "foundation") {
    await resumeFoundationJourney();
    storyScenes.value?.openFoundationFlightLesson();
  }
  if (
    returnPanel &&
    !(returnPanel === "world" && view.value === "story") &&
    (returnPanel !== "relationship" || game.value?.social.met) &&
    !game.value?.pending &&
    !game.value?.social.scene
  ) {
    if (returnPanel === "world" && returnToStory) {
      await switchView("story");
      dialog.value = "";
    } else if (returnPanel === "exploration") {
      atlasMode.value = "explore";
      dialog.value = "world";
    } else dialog.value = returnPanel;
  }
  await nextTick();
  if (modal.value)
    document.querySelector<HTMLElement>("[role=dialog] h2")?.focus();
  else if (practiceHandoff)
    document.querySelector<HTMLButtonElement>('.first-practice-yard [data-hotspot="target"]')?.focus({ preventScroll: true });
  else if (foundationHandoff === "foundation" && !document.querySelector('.sword-flight-lesson'))
    document.querySelector<HTMLButtonElement>('[data-hotspot="flight-lesson"]')?.focus({ preventScroll: true });
  else if (foundationHandoff === "road") {
    const heading = document.querySelector<HTMLElement>(".road-panel .narrative-heading h2");
    if (heading) {
      heading.tabIndex = -1;
      heading.focus({ preventScroll: true });
    }
  }
  else if (championship)
    document.querySelector<HTMLButtonElement>(championship.venue === 'sect'
      ? '.contest-scene [data-hotspot="host"]'
      : '.conclave [data-hotspot="arena"]')?.focus({ preventScroll: true });
  else if (actionOrigin?.isConnected) actionOrigin.focus();
  else if (returnToPerson) {
    const heading =
      document.querySelector<HTMLElement>(
        ".social-content .controls-heading",
      ) || document.querySelector<HTMLElement>(".journey .scene-controls h3");
    heading?.setAttribute("tabindex", "-1");
    heading?.focus({ preventScroll: true });
    heading?.scrollIntoView({ block: "nearest", behavior: "instant" });
  }
}
function inspectReceipt() {
  clearTimeout(receiptTimer);
  ui.running = false;
  receiptWaitingFor.value = null;
  receiptExpanded.value = true;
  receiptSerial.value++;
}
/** Auto-dismiss must not leave keyboard focus on a removed element. */
function dismissReceipt() {
  receipt.value = null;
  const focused = document.activeElement as HTMLElement | null;
  if (
    (!focused || focused === document.body || focused.closest(".action-feedback")) &&
    actionOrigin?.isConnected
  )
    actionOrigin.focus();
}
const atlasMode = ref<"story" | "explore">("story");
const selectedPlace = ref<"valley" | "peak" | "sea">("valley");
let dossierFromFamilySearch = false;
function setAtlasMode(mode: typeof atlasMode.value) {
  if (atlasMode.value === "explore" && mode === "story") forgetFamilySearch(localStorage);
  atlasMode.value = mode;
}
function showFamilyDossier() {
  openPanel("npc");
  dossierFromFamilySearch = dialog.value === "npc";
}
function restoreFamilySearch() {
  if (!game.value) return;
  const place = readFamilySearch(game.value, localStorage);
  if (!place) return;
  openPanel("world");
  if (dialog.value !== "world") return;
  selectedPlace.value = place;
  atlasMode.value = "explore";
}
const view = ref<"story" | "cultivation">("story");
const cultivationPane = ref<"" | "practice" | "chores" | "prepare" | "notes">("");
const cultivationPanelBody = ref<HTMLElement>();
const showChoreDetails = ref(false);
watch([cultivationPane, receiptExpanded], ([pane, expanded], [previousPane, previousExpanded]) => {
  if (pane && !expanded && (pane !== previousPane || previousExpanded) && cultivationPanelBody.value)
    cultivationPanelBody.value.scrollTop = 0;
}, { flush: "post" });

const openingRetreatDetails = ref(false);
// Keep the selected contents visible until the panel finishes folding.
const displayedPane = computed<Exclude<typeof cultivationPane.value, "">>((previous) => cultivationPane.value || previous || "practice");
const storyEntry = ref("");
const storyViewRevision = ref(0);
let arenaReturnChapter: string | undefined;
function remountStoryForLoadedSave() {
  birthdayPending.value = false;
  arenaReturnChapter = undefined;
  storyEntry.value = "";
  showRoad.value = false;
  storyViewRevision.value++;
}
const storyScenes = ref<InstanceType<typeof StoryScenes>>();
const audioChapter = ref<import("./scene2d/story-routing").StoryChapter>();
const sceneVeil = ref<InstanceType<typeof SceneVeil>>();
function switchView(target: typeof view.value) {
  const s = game.value;
  const swap = () => { ui.history = false; view.value = target; };
  if (!s || !sceneVeil.value || (!ui.history && view.value === target) ||
      (ui.history && target === "story") || globalTravelRoute.value || sceneCombat.value ||
      titleScreen.value || activeFilm.value || s.crossing) return swap();
  ui.running = false;
  const entering = target === "cultivation";
  const chapter = (!entering && storyEntry.value) || audioChapter.value || "";
  const place = passagePlace(s, chapter, entering ? storyScenes.value?.backdrop : undefined);
  return sceneVeil.value.cross({ place, realm: s.realm, entering }, swap);
}
watch(view, (next) => { cultivationPane.value = ""; if (next === "cultivation") storyEntry.value = ""; });
async function sitAtJourneyMat() {
  await switchView("cultivation");
  await nextTick();
  openCultivationPane("practice");
}
async function trainAfterStudy(intent: Intent) {
  if (await act(intent) && view.value === "cultivation" && !cultivationPane.value)
    openCultivationPane("practice");
}
async function inspectTide() {
  if (game.value?.realm !== 2 || ui.busy || ui.running || receiptExpanded.value) return;
  await leaveCultivation();
  await nextTick();
  storyScenes.value?.inspectTide();
}
function leaveCultivation() {
  if (!game.value || ui.busy || receiptExpanded.value) return;
  ui.running = false;
  storyEntry.value = game.value.realm === 0 ? "qi" : game.value.realm === 1 ? "foundation" : game.value.realm === 3 ? (game.value.nascentSoul.ability === "done" ? "nascentJourney" : "nascent") : "sea";
  return switchView("story");
}
let cultivationReturnFocus: HTMLElement | null = null;
const skipCultivationFold = ref(false);
function closeCultivationPane(immediate = false) {
  skipCultivationFold.value = immediate;
  cultivationPane.value = "";
  nextTick(() => { if (cultivationReturnFocus?.isConnected) cultivationReturnFocus.focus(); });
}
function openCultivationPane(pane: "practice" | "chores" | "prepare" | "notes") {
  if (pane === "practice" && (ui.running || ui.busy)) return;
  cultivationReturnFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
  if (cultivationPane.value === pane) { closeCultivationPane(); return; }
  openingRetreatDetails.value = false;
  showChoreDetails.value = false;
  cultivationPane.value = pane;
  if (pane === "practice") activity.value = "cultivate";
}
const showRoad = ref(false);
const titleScreen = ref(true);
const revealScore = provideRevealMusic(cue => music?.cut(cue));
function playReceiptSound(cue: SoundCue) {
  const crowned = cue === "victory" && revealScore.value === "top-of-the-roll" && musicVolume.value > 0;
  sound.cue(cue, crowned ? { gain: .22 } : undefined);
}
const cinema = provideCinema(score => {
  sound.stopChannel("cinema");
  music?.cut(score);
}, score => music?.position?.(score));
const activeFilm = cinema.active;
const thunderFilm=ref(false);
function finishThunder(skip=false){
  if(!thunderFilm.value)return;
  thunderFilm.value=false;
  if(!skip)cinema.show({kind:"nascent"});
}
const arrivalInscription = ref<false | "qi" | "foundation" | "golden" | "emergence">(false);
let volumeFinished: (()=>void) | undefined;
function finishInscription() {
  const opening = arrivalInscription.value === "qi";
  arrivalInscription.value = false;
  volumeFinished?.();
  volumeFinished = undefined;
  if (opening) nextTick(() => document.querySelector<HTMLButtonElement>(".arrival-pouch")?.focus({ preventScroll: true }));
}
watch(activeFilm, (current, previous) => {
  if (previous?.kind === "comingOfAge" && !current && receipt.value && !receipt.value.scene &&
      !receiptWaitingFor.value && !receiptExpanded.value)
    receiptTimer = setTimeout(dismissReceipt, 6500);
});
const creating = ref(false);
const replaceWithoutBackup = ref(false);
const moonGateTitle = computed(() => titleScreen.value && !creating.value && game.value?.social.gender !== "female");
const targetVisible = ref(false);
const panelTitles: Record<string, string> = {
  character: "人物属性",
  inventory: "储物袋",
  skills: "功法",
  world: "山河地图",
  relationship: "人物关系",
  sect: "师门与委托",
  caravan: "药队委托",
  arena: "听松擂台",
  gear: "丹药与法器准备",
  queue: "修行安排",
  journal: "行迹与见闻",
  correspondence: "传讯与旧信",
  expiry: "将错过的约定",
  system: "案头诸事",
  quit: "退出到桌面？",
  help: "修行要略",
  saves: "保存与读取",
  backup: "备份与迁移",
  settings: "系统设置",
  new: "开始新的旅程",
};
const worldTabs = [
  "skills",
  "world",
  "relationship",
  "sect",
  "arena",
  "gear",
  "queue",
] as const;
const worldTab = computed(() => worldTabs.find((t) => t === dialog.value));
const atContest = computed(() => !!game.value && ["entered", "finished"].includes(game.value.sectContest.stage) && game.value.foundationJourney.location === "home");
const currentScene = computed(() => {
  const g = game.value;
  if (g?.realm===1 && !titleScreen.value && view.value==="cultivation" && g.foundationJourney.location!=="home") {
    const place=foundationPlaces[g.foundationJourney.location];
    return {image:"/art/foundation-journey/"+place.image+".webp",name:place.name};
  }
  if (!g || titleScreen.value || (view.value === "cultivation" && g.outerSea.location === "home" && g.realm < 3))
    return { image: "/scenes/moon-terrace.png", name: "听松山居" };
  if(g.lizhao.location!=="away") return {image:lizhaoLandscapes[g.lizhao.location],name:g.lizhao.location==="bay"?"伏潮湾":"离照洞天"};
  if(g.realm===3 && g.nascentSoul.ability === "done") {
    const site = nascentLandmark(g);
    return {image: site.image, name: site.title};
  }
  if(g.realm===3) return {image:ferryLandscape(g),name:"外海古渡 · 元婴初成"};
  if(g.realm===2 && g.conclave.location!=="away") return {image:g.conclave.location==="vault"?returningTideHall(g.conclave.depth):"/art/conclave/court.webp",name:g.conclave.location==="vault"?"归潮秘境":"诸宗会谷"};
  if(g.realm===2 && g.outerSea.location==="guild")return {image:"/art/auction/golden-hall.webp",name:"沧澜会馆"};
  if(g.realm===2 && g.outerSea.location!=="home") return {image:g.outerSea.location==="ruins" ? (g.outerSea.cleared?"/art/outer-sea/inner.webp":"/art/outer-sea/ruins.webp"):ferryLandscape(g),name:g.outerSea.location==="ruins"?"退潮遗迹":"外海古渡"};
  if(g.realm===2) return {image:"/scenes/moon-terrace.png",name:g.outerSea.met?"听松行前居":"云外石台"};
  if (atContest.value) return { image: "/art/sect-contest/tingsong.webp", name: "听松山 · 松间石台" };
  if (!showRoad.value && g.adventure.mist.stage !== "dormant") {
    const x = mistScenes[g.adventure.mist.stage];
    return { image: x.image, name: x.title };
  }
  if (g.adventure.step === "done") return roadScenes[g.adventure.road.stage];
  return adventureScenes[g.adventure.step];
});
const resumePlace = computed(() => {
  const g = game.value;
  if (!g?.personalNote || !titleScreen.value) return "";
  if (g.wayfaring.trip || g.wayfaring.passage || g.nascentJourney.travel) return "行程途中";
  return currentLandmark(g).title;
});
const currentGoal = computed(() => {
  const g = game.value;
  if (!g) return "";
  if(g.realm>=2) return nextGoal(g);
  if(g.realm === 2 || g.goldenCore.expedition !== "idle") return goldenGoal(g);
  if (atContest.value && view.value === "story") return g.sectContest.stage === "finished" ? "内比已毕，领取新成绩奖励后与同门道别。" : "按来招斗法，场间可整备，也可交还赛签。";
  if (view.value === "cultivation") return nextGoal(g);
  if (!showRoad.value && g.adventure.mist.stage !== "dormant")
    return mistGoal(g);
  if (g.adventure.step === "done") return roadGoal(g);
  return adventureGoal(g.adventure);
});
const horizon = computed(() =>
  game.value ? journeyHorizon(game.value) : null,
);
const opening = computed(() => (game.value ? openingGuide(game.value) : null));
async function followOpening() {
  if (!opening.value || ui.busy || receiptExpanded.value) return;
  ui.running = false;
  switch (opening.value.action) {
    case "road":
      storyEntry.value = "road";
      await switchView("story");
      showRoad.value = true;
      if (game.value?.adventure.road.stage === "home") {
        if (game.value.adventure.road.thanked) globalTravel.open({ type: "road", action: "market" });
        else await worldAct({ type: "road", action: "thanks" });
      } else if (game.value?.realm === 0 && game.value.expedition.cleared < 2) {
        await nextTick();
        storyScenes.value?.openRoadObjective();
      }
      break;
    case "cultivate":
      await switchView("cultivation");
      activity.value = "cultivate";
      break;
    case "skills":
      openPanel("skills");
      break;
    case "gear":
      openPanel("gear");
      break;
    case "initiation":
      storyEntry.value = "admission";
      await switchView("story");
      break;
    case "break":
      openPanel("break");
      break;
  }
}
function openRelicWorkshop(relic: "sword" | "vial") {
  if (!game.value) return;
  openPanel("gear");
  if (dialog.value === "gear") {
    const order = {product: relic, method: "commission"} as const;
    preparationSelection.value = {order, outcome: preparationOutcome(game.value, order)};
  }
}
async function returnToArray() {
  closePanel();
  storyEntry.value = "road";
  await switchView("story");
  showRoad.value = true;
  await nextTick();
  storyScenes.value?.openRoadObjective();
}
async function equipFirstRelic(prove = false) {
  const award = receipt.value?.milestone;
  if (ui.busy || !receiptExpanded.value || award?.kind !== "relic" || !game.value ||
      (award.item !== "sword" && award.item !== "vial") || game.value.journey.equipped) return;
  const relic = award.item;
  await closeReceipt();
  if (!await act({ type: "equipRelic", relic })) {
    // The gift was already saved. Keep a retry within reach if the equip save failed.
    openPanel("inventory");
    if (dialog.value === "inventory") inventoryRelic.value = relic;
  } else if (prove) {
    openPanel("equipment");
    if (dialog.value === "inventory") {
      inventoryRelic.value = relic;
      inventoryProof.value = true;
    }
  }
}
async function inspectAfterAdvancement() {
  if (ui.busy || !receiptExpanded.value || !receipt.value?.advancement || !game.value ||
      game.value.pending || game.value.social.scene || game.value.status !== "alive") return;
  const { realm, stage } = receipt.value.advancement.moment;
  await closeReceipt();
  if (realm !== 0 || stage !== 1) return leaveCultivation();
  await resumeStory();
  await nextTick();
  await storyScenes.value?.inspectQiSite("prepare");
}
const fieldPanel = ref<InstanceType<typeof FieldPractice>>();
const returningField = computed(() => {
  const s = game.value, result = practiceResult.value;
  if (s?.fieldPractice && result && !ui.running) return fieldReturn(s,result);
});
const fieldInvitation = computed(() => {
  const s = game.value;
  if (!s?.fieldPractice || cultivationPane.value || practiceResult.value || ui.running) return;
  const offer = currentPractice(s);
  if (!offer || offer.blocked || (!offer.p.elapsed &&
      (s.month > offer.lastStart || (offer.ready ?? 0) > offer.deadline))) return;
  const verb = { spring: activityName(s.realm, "gather", "采药") + "培根", blade: "磨剑听鸣", breath: "调息推阵" }[offer.p.form];
  return offer.path.name + " · " + (offer.p.elapsed ? "接续行程" : offer.months ? verb : "查看取舍");
});
async function inspectField() {
  if (dialog.value === "expiry") closePanel();
  if (cultivationPane.value !== "practice") openCultivationPane("practice");
  await nextTick();
  fieldPanel.value?.reveal();
}
const materialToRefine = computed(() => {
  const s = game.value;
  if (!s || s.realm || !s.qiJourney.essence || s.pending || s.status !== "alive" ||
      s.qiJourney.node || s.qiJourney.cultivation.work || s.social.scene) return;
  return qiSites[s.qiJourney.gates]?.material;
});
const earlyPractice = computed(() => {
  const s = game.value;
  if (!s || s.pending || s.status !== "alive" || s.social.scene) return;
  const route = familiarPractice(s);
  if (!route) return;
  const invitation = returnInvitation(s, route);
  if (invitation) return invitation.speaker + "邀你 · " + invitation.name;
  const label = s.story.stage === "waiting" && s.month < s.story.deadline ? "赴约前" : "凝元历练";
  return label + " · " + preparationRoutes[route].name;
});
async function inspectOuting() {
  if ((!materialToRefine.value && !earlyPractice.value) || ui.busy || ui.running || receiptExpanded.value) return;
  await leaveCultivation();
  await nextTick();
  await storyScenes.value?.inspectQiSite(materialToRefine.value ? "journey" : "prepare");
}
async function visitCaravan() {
  await resumeStory();
  await nextTick();
  await storyScenes.value?.inspectQiSite("caravan");
}
async function reviewReceiptEquipment() {
  if (!receipt.value) return;
  const milestone = receipt.value?.milestone;
  const pouch = receipt.value.chroniclePouch;
  await closeReceipt();
  if (pouch) {
    openPanel("inventory");
    if (dialog.value === "inventory") inventoryPouch.value = true;
  } else if (milestone?.kind === "relic" && (milestone.item === "sword" || milestone.item === "vial")) {
    openPanel("inventory");
    if (dialog.value === "inventory") inventoryRelic.value = milestone.item;
  } else openPanel("skills");
}
const journalPlace = ref("");
function openFamilyTrail() {
  if (!game.value) return;
  openPanel("world");
  if (dialog.value === "world") {
    selectedPlace.value = familyQuestPlace(game.value);
    atlasMode.value = "explore";
  }
}
const cartBoard = ref(false);
const fieldBoard = ref(false);
const systemPanels = ["system", "saves", "settings", "backup", "help", "new", "quit"];
function openPanel(target: string) {
  const id = target === "equipment" ? "inventory" : target === "fieldBoard" || target === "cartBoard" ? "arena" : target;
  if (id === "sect" && game.value?.journey.branch === "none") return;
  if(game.value && !hasCultivationKit(game.value) && ['inventory','skills','gear','queue','arena','break'].includes(id))return;
  if (ui.busy || receiptExpanded.value || battleSettlement.value || localBattleHold.value) return;
  if (
    game.value && combatOwner(game.value) && !(id === "arena" && game.value.social.arena.duel) &&
    !systemPanels.includes(id)
  )
    return;
  ui.running = false;
  if (id === "journal") {
    const headings = document.querySelectorAll<HTMLElement>(".narrative-heading h2");
    const visible = Array.from(headings).reverse().find(el => el.getClientRects().length);
    journalPlace.value = visible?.textContent?.trim() ||
      (view.value === "story" && game.value ? currentLandmark(game.value).title : currentScene.value.name);
  }
  cartBoard.value = target === "cartBoard";
  fieldBoard.value = target === "fieldBoard";
  inventoryEquipment.value = target === "equipment";
  dialog.value = id;
}
function closePanel() {
  if (panelBattleFinishing.value || battleSettlement.value) return;
  if (dialog.value === "quit") {
    dialog.value = "system";
    return;
  }
  if (dialog.value === "npc" && dossierFromFamilySearch) {
    dossierFromFamilySearch = false;
    dialog.value = "world";
    return;
  }
  if (dialog.value === "world" && atlasMode.value === "explore") setAtlasMode("story");
  if (dialog.value === "gear") setPreparationSelection(null);
  if (dialog.value === "arena" && arenaReturnChapter && !game.value?.social.arena.duel) {
    storyEntry.value = arenaReturnChapter;
    arenaReturnChapter = undefined;
    view.value = "story";
  }
  dialog.value = "";
}
function setPreparationSelection(selection: PreparationSelection | null) {
  if (!selection?.interrupted && preparationSelection.value?.interrupted && game.value)
    forgetInterruptedPreparation(game.value, localStorage);
  preparationSelection.value = selection;
}
function resetJourneyView() {
  birthdayPending.value = false;
  arenaReturnChapter = undefined;
  hasShownRetreat = false;
  practiceResult.value=null;
  stopBreakthroughScore();
  automaticRetreat.value = null;
  plannedRetreatMonths.value = null;
  longRetreatLimit.value = 0;
  preparationSelection.value = null;
  clearTimeout(receiptTimer);
  practicePlayback.stop();
  titleScreen.value = false;
  creating.value = false;
  ui.running = false;
  ui.history = false;
  queueMode.value = false;
  pauseReason.value = null;
  receipt.value = null;
  battleSettlement.value = null;
  battleStart = undefined;
  localBattleHold.value = false;
  pendingBattleField.value = null;
  receiptExpanded.value = false;
  receiptWaitingFor.value = null;
  actionOrigin = null;
  arrivalFinished.value = false;
  const resumeArena = !!game.value?.social.arena.duel;
  dialog.value = resumeArena ? "arena" : "";
  showRoad.value = false;
  view.value = resumeArena ? "cultivation" : "story";
  activity.value = "cultivate";
  atlasMode.value = "story";
  selectedPlace.value = "valley";
  dossierFromFamilySearch = false;
  targetVisible.value = false;
}
async function restoreGame(state: State, checkpoint?: FlightArchive) {
  if (await persist(state, checkpoint, remountStoryForLoadedSave)) {
    forgetInterruptedPreparation(state, localStorage);
    globalTravel.close();
    resetJourneyView();
    restoreFamilySearch();
  }
}
async function beginNew(keepBackup: boolean) {
  if (ui.busy) return;
  ui.busy = true;
  try {
    if (game.value && keepBackup)
      await writeSlot("archive-" + crypto.randomUUID(), game.value);
    replaceWithoutBackup.value = !!game.value && !keepBackup;
    notice.value = "";
    stopBreakthroughScore();
    birthSeed.value = "";
    creating.value = true;
    titleScreen.value = true;
    dialog.value = "";
  } catch {
    notice.value = "未能备份原旅程。进度仍保留，可重试或返回原旅程。";
  } finally {
    ui.busy = false;
  }
}
function resumeGame() {
  titleScreen.value = false;
  creating.value = false;
  if (!game.value) return;
  const interrupted = readInterruptedPreparation(game.value, localStorage);
  if (interrupted) {
    openPanel("gear");
    if (dialog.value === "gear") preparationSelection.value = interrupted;
  } else restoreFamilySearch();
}
function returnToTitle() {
  ui.running = false;
  titleScreen.value = true;
  creating.value = false;
  dialog.value = "";
}

import { useGameSession } from "./session/use-game-session";
import { startAutomaticClock } from "./session/automatic-clock";
const useSession = defineStore("session", {
  state: () => ({ running: false, busy: false, history: false }),
});
const ui = useSession();
const session = useGameSession(toRef(ui, 'busy'), () => {ui.running=false;}, () => {cancelCombatResult(); combatFeedback.value=null;});
import {provideTraining} from "./scene2d/combat/training";
import BattleHelp from "./scene2d/combat/BattleHelp.vue";
const {game, ready, loadError, notice, persist} = session;
providePeerArt(() => game.value);
const {enabled:trainingEnabled,eligible:trainingEligible,notice:trainingNotice,toggle:toggleTraining}=provideTraining(game);
const breakthroughChapters = computed(() => {
  const s = game.value;
  if (!s || !s.realm || cultivationPane.value !== "prepare") return [];
  return storyChapters(s).filter(({ id }) =>
    s.realm === 1 ? id === "golden" :
    s.realm === 2 ? id === "lizhao" || id === "nascent" :
    id === "sea" && s.outerSea.location === "ferry" && s.nascentJourney.location === "home");
});
function visitPreparation(id: string) {
  if (!breakthroughChapters.value.some(route => route.id === id) || ui.busy || receiptExpanded.value) return;
  storyEntry.value = id;
  switchView("story");
}
const newFoundationLetter = computed(() => {
  const s = game.value, result = practiceResult.value;
  if (s?.realm !== 1 || result?.activity !== "cultivate") return;
  const before = result.changes.find(c => c.label === "筑基修行")?.before;
  if (before !== undefined) return crossroads(s).find(row => before < row.stage - 1);
});
const breakthroughHandoff = computed(() => {
  const state = game.value;
  if (!receiptExpanded.value || receipt.value?.milestone?.kind !== "foundation" || !state) return;
  const road = state.adventure.road;
  if (state.expedition.accepted && state.expedition.cleared === 2 && road.map && !road.passed)
    return "road";
  if (hasCultivationKit(state) && !studyError(state)) return "foundation";
});
const caravanContact = computed(() => game.value && dialog.value === "caravan" ? recognitionView(game.value) : null);
const caravanAvailable = computed(() => game.value?.journey.branch === "none" && (game.value.realm >= 2 || currentOffice(game.value) > 0 || eligibleOffice(game.value) > 0));
const navigationDock = ref<HTMLElement>();
const viewDock = ref<HTMLElement>();
const chapterDock = ref<HTMLElement>();
const desktopLayout = window.matchMedia?.("(min-width: 1100px)");
const wideScene = ref(desktopLayout?.matches ?? false);
function updateSceneWidth() { wideScene.value = desktopLayout?.matches ?? false; }
const sceneCombat = computed(() => !!game.value && !titleScreen.value && !ui.history && view.value === "story" &&
  (usesCombatLayout(game.value) || storyBattleFinishing.value || localBattleHold.value || !!battleSettlement.value));
const dockNavigation = computed(() => wideScene.value && game.value && !titleScreen.value && !ui.history && !sceneCombat.value &&
  (view.value === "cultivation" || game.value.realm >= 1 || hasCultivationKit(game.value)));
const birthSeed=ref("");
const badSeed=computed(()=>!!birthSeed.value && (!/^\d{1,10}$/.test(birthSeed.value)||Number(birthSeed.value)<1||Number(birthSeed.value)>0xffffffff));
const name = ref("沈青禾"),
  origin = ref<keyof typeof origins>("wood"),
  aptitude = ref<Aptitude>("insightful"),
  activity = ref<Activity>("cultivate"),
  dialog = ref("");
watch([game, dialog, atlasMode, selectedPlace], ([state, panel, mode, place]) => {
  if (state && panel === "world" && mode === "explore")
    rememberFamilySearch(state, place, localStorage);
});
watch(dialog, (next, previous) => {
  if (previous === "correspondence") openedLetter.value = undefined;
  if (previous === "inventory" && next !== "inventory") {
    inventoryProof.value = false;
    inventoryRelic.value = undefined;
    inventoryPouch.value = false;
    inventoryEquipment.value = false;
  }
});
watch(receiptBattleFinishing, finishing => {
  if (finishing || !receiptWaitingFor.value) return;
  receiptWaitingFor.value = null;
  if (receiptExpanded.value) dialog.value = "";
  else if (receipt.value && !battleSettlement.value) receiptTimer = setTimeout(dismissReceipt, 6500);
});
watch(
  () => !titleScreen.value && !!game.value?.social.arena.duel,
  (active) => {
    if (active) {
      // Keep the original chapter through consecutive bouts and temporary exits mid-fight.
      if (dialog.value === "arena" && view.value === "story") arenaReturnChapter = audioChapter.value;
      view.value = "cultivation";
      dialog.value = "arena";
    }
  },
);
watch(view, () => {
  ui.running = false;
});
const queueMode = ref(false);
const pauseReason = ref<PauseReason | null>(null);
const longRetreatLimit = ref(0);
const plannedRetreatMonths = ref<number | null>(null);
const automaticRetreat = ref<RetreatTimeline | null>(null);
const { warning: expiry, ask: askExpiry, reset: resetExpiry } = useRetreatWarning(dialog);
watch([view,activity,()=>ui.history], () => { automaticRetreat.value = null; practiceResult.value=null; practicePlayback.stop(); });
function startAutomatic() {
  queueMode.value = false;
  pauseReason.value = null;
  if (ui.running) { ui.running = false; return; }
  if (!game.value || actionError(game.value, activity.value)) return;
  resetExpiry();
  const months = activity.value === "cultivate" ? plannedRetreatMonths.value ?? regularRetreat.value?.batchMonths ?? 0 : 1;
  if (months > 0 && !askExpiry(game.value, months, true, () => beginAutomatic(months),
    { type: "advance", activity: activity.value, months })) beginAutomatic(months);
}
function beginAutomatic(months: number) {
  if (!game.value || ui.busy) return;
  practiceResult.value=null;
  automaticRetreat.value = null;
  if (activity.value === "cultivate") {
    automaticRetreat.value = {
      startMonth: game.value.month, startAge: game.value.age, months: 0,
      requestedMonths: months, gender: game.value.social.gender, realm: game.value.realm,
    };
  }
  ui.running = true;
  if (automaticRetreat.value) closeCultivationPane(true);
}
function followPause() {
  const target = pauseReason.value?.target;
  if (!target || ui.busy || receiptExpanded.value) return;
  pauseReason.value = null;
  if (target === "story") switchView("story");
  else if (target === "cultivate") switchView("cultivation");
  else {
    openPanel(target);
  }
}
const npc = computed(() => (game.value ? luchiView(game.value) : null));
const heart = computed(() =>
  game.value && !game.value.pending && game.value.social.scene
    ? companion(game.value)
    : null,
);
const eventMood = computed(() =>
  game.value?.social.scene?.kind === "watch"
    ? "arena"
    : ["night", "pledge"].includes(game.value?.social.scene?.kind ?? "")
      ? "moon"
      : "day",
);
const eventScene = computed(() =>
  heart.value
    ? eventMood.value === "moon"
      ? "/scenes/moon-terrace.png"
      : eventMood.value === "arena"
        ? "/scenes/sect-arena.png"
        : "/scenes/mist-path.jpg"
    : npc.value?.scene,
);
const foundationPill = computed(() => game.value && workshopQuote(game.value, { product: "foundation", method: "craft" }));
const foundationRetreat = computed(() => game.value && foundationRetreatQuote(game.value));
const fileInput = ref<HTMLInputElement>();
const currentEventSpeech = computed(() => game.value ? eventSpeech(game.value) : null);
const soloRelic = computed(
  () =>
    game.value?.story.luchi === "distant" &&
    ["crossing", "relic"].includes(game.value?.pending?.kind ?? ""),
);
const freshSeal = shallowRef<State | null>(null);
const sealedEnding = computed(() => game.value?.status === "complete" && game.value.nascentJourney.ending.legacy.witnessed);
const event = computed(() => (game.value ? eventView(game.value) : null));
const eventChoices = computed(() => presentedEventChoices(game.value, event.value?.options ?? []));
function chooseEventOption(option: string) {
  if (game.value) return act({ type: "choose", instanceId: activeEventId(game.value), option });
}
const systemOverlay = computed(() => systemPanels.includes(dialog.value));
const desktopGame = (window as Window & { xxrsGame?: { quit(): void } }).xxrsGame;
function quitGame() {
  if (dialog.value === "quit" && !ui.busy) desktopGame?.quit();
}
let settlingIntent: Intent | undefined;
const globalTravel = useStoryTravel(()=>titleScreen.value ? null : game.value,()=>ui.busy, intent=>{void executeAct(intent);}, true, () => !!settlingIntent, () => settlingIntent);
const {route:globalTravelRoute, arrived:globalTravelArrived,completedAfterBattle}=globalTravel;
const demoLimit = computed(() => demoBoundary(game.value));
const demoEnding = computed(() => !titleScreen.value && !ui.busy && !globalTravelRoute.value &&
  !flightPresentation.value && !dialog.value && !showingReceipt.value ? demoLimit.value : null);
const activeAscension = computed(() => !titleScreen.value && !demoLimit.value && !!game.value?.ascension && !inSecond(game.value) && !game.value?.pending);
const modal = computed(() =>
  demoEnding.value ? "demo" :
  activeAscension.value ? "ascension" :
  globalTravelRoute.value ? "travel" :
  titleScreen.value || systemOverlay.value
    ? dialog.value
    : showingReceipt.value
      ? "action-feedback"
      : battleSettlement.value ? dialog.value
      : event.value
        ? activeEventId(game.value!)
        : game.value?.status !== "alive" && game.value && !(game.value.high && game.value.status==="complete") && !receiptBattleFinishing.value
          ? game.value.status
          : dialog.value,
);
const showPanelModal = computed(() =>
  !!modal.value && !demoEnding.value && !activeAscension.value && !showingReceipt.value && !globalTravelRoute.value,
);
const details = computed(() =>
  game.value ? breakthroughDetails(game.value, true) : null,
);
const regularRetreat = computed(() => game.value ? retreatPlan(game.value) : null);
const openingRetreat = computed(() => {
  const state = game.value;
  if (!state || displayedPane.value !== 'practice' || state.realm || !state.journey.learning.book ||
      state.story.stage !== 'unmet' || state.pending || state.social.scene) return null;
  const plan = regularRetreat.value;
  if (!plan?.stopsForStory || !plan.batchMonths) return null;
  return { months: plan.batchMonths, gain: plan.batchGain, exitAge: plan.exitAge, remaining: plan.remainingAtExit, visitMonth: state.month + plan.batchMonths };
});
const showOpeningRetreat = computed(() => !!openingRetreat.value && !openingRetreatDetails.value);
const showPracticeDuration = computed(() => displayedPane.value === "chores" ||
  (displayedPane.value === "practice" && !showOpeningRetreat.value &&
    (ui.running || (game.value && !atFirstGate(game.value) &&
      (game.value.realm !== 3 || !actionError(game.value, "cultivate"))))));
async function act(intent: Intent, accent?: SoundCue) {
  if (!game.value || demoLimit.value || ui.busy || receiptExpanded.value || battleSettlement.value || localBattleHold.value) return false;
  if (view.value === "cultivation" && !dialog.value) {
    const automatic = ui.running;
    if (askExpiry(game.value, practiceDuration(game.value, intent), automatic, () => {
      if (automatic) ui.running = true;
      else void executeAct(intent);
    }, intent)) {
      ui.running = false;
      return false;
    }
  }
  if (additionalStoryRoute(game.value, intent)) {
    ui.running=false;
    globalTravel.act(intent);
    return false;
  }
  return executeAct(intent, accent);
}
async function executeAct(intent: Intent, accent?: SoundCue) {
  if (!game.value || demoLimit.value || ui.busy || receiptExpanded.value || battleSettlement.value || localBattleHold.value) return false;
  const automatic = ui.running;
  actionOrigin = document.activeElement as HTMLElement | null;
  const old = game.value,
    n = dispatch(old, { ...intent, id: crypto.randomUUID() });
  if (demoBoundary(n) === "beyond") {
    ui.running = false;
    notice.value = "凝丹可在本体继续。试玩的最后一程是筑基后驾剑远行。";
    return false;
  }
  if (n === old) {
    if (automatic) {
      ui.running = false;
      pauseReason.value = automaticPause(
        old,
        activity.value,
        queueMode.value,
        old,
      );
      notice.value = pauseReason.value
        ? ""
        : "本次行动未能成行，自动行动已停下，未有消耗。";
    } else
      notice.value =
        `本次行动未执行：${rejectedActionReason(old, intent).replace(/。+$/, "")}。没有新增消耗。`;
    return false;
  }
  if (intent.type === "volume") {
    const film = volumeFilm(old,n) ?? commandFilm(old,n,intent) ?? momentFilm(old,n,intent.action);
    const ok = await persist(n, undefined, film ? () => {
      if (film.kind==="nascent" && n.high && !document.hidden && !matchMedia("(prefers-reduced-motion: reduce)").matches)
        thunderFilm.value=true;
      else cinema.show(film);
    } : undefined);
    if (ok && !activeFilm.value && !thunderFilm.value && !travelOnStage.value && n.qiJourney.volume) {
      const cue = accent ?? n.qiJourney.volume.cue;
      if (!inSecond(n)&&!n.high) sound.cue(cue, {channel:"first-volume"});
      else if (cue!=="cloth-lift" && cue!=="minor-settle") {
        const impact=cue==="guard"||cue==="strike"||cue==="discern";
        sound.cue(cue,{channel:"second-volume",gain:impact?0.56:cue==="sword-passing"?0.12:cue==="water-drop"?0.22:0.44});
      }
    }
    if (ok && n.qiJourney.volume?.scene === "done" && !inSecond(n)&&!n.high) resetJourneyView();
    return ok;
  }
  if (intent.type === "personalNote") return persist(n);
  const beforeKnock = intent.type === "nascentJourney" && intent.action.kind === "startKnock" ? old : undefined;
  if (intent.type === "nascentJourney" && n.status === "complete" && old.status === "alive") freshSeal.value = n;
  const settledReceipt = n.crossing || activeVolume(n) ? null : actionReceipt(old, n, intent);
  const clearedThunder = old.nascentSoul.thunder.battle?.kind === "tribulation" && n.nascentSoul.thunder.cleared;
  const settlementField: SettlementField | null = !settledReceipt?.battle || n.status !== 'alive' ||
    settledReceipt.advancement || settledReceipt.milestone || settledReceipt.valleyHarvest ||
    clearedThunder ? null :
    old.adventure.rescue && view.value === 'story' && !dialog.value ? 'rescue' :
    old.expedition.duel && view.value === 'story' && !dialog.value ? 'expedition' :
    old.social.arena.duel && dialog.value === 'arena' ? 'arena' : dialog.value ? 'panel' : 'story';
  pendingBattleField.value = settlementField ?? (settledReceipt?.valleyHarvest ? 'story' : null);
  // Keep the battle score while the last exchange is still playing on the field.
  closingBattleAudio.value = (settlementField || clearedThunder || settledReceipt?.milestone?.kind === "champion") && activeEncounter(old)
    ? gameAudioScene(old, dialog.value, currentScene.value.name, audioChapter.value) : null;
  settlingIntent = settlementField ? intent : undefined;
  const film = commandFilm(old, n, intent);
  const birthdayInRetreat = film?.kind === "comingOfAge" && view.value === "cultivation" && !ui.history;
  // Reserve the screen after saving but before the new scene starts its own short animation.
  const ok = await persist(n, beforeKnock ?? flightArchive(old, n), film && !birthdayInRetreat ? () => { cinema.show(film); } : undefined);
  settlingIntent = undefined;
  if (!ok) {
    freshSeal.value = null;
    pendingBattleField.value = null;
  }
  if (ok) {
    if (birthdayInRetreat) birthdayPending.value = true;
    else if (n.realm || n.status !== "alive") birthdayPending.value = false;
    if (intent.type === "workshop" && dialog.value === "gear" && n.pending && !old.pending) {
      preparationSelection.value = interruptedPreparation(n, intent.order);
      rememberInterruptedPreparation(n, intent.order, localStorage);
    } else if (preparationSelection.value?.interrupted) {
      const { order } = preparationSelection.value;
      forgetInterruptedPreparation(old, localStorage);
      if (continuesWorkshopPreparation(intent) && n.status === "alive") {
        preparationSelection.value = interruptedPreparation(n, order);
        rememberInterruptedPreparation(n, order, localStorage);
      } else preparationSelection.value = null;
    }
    const encounter = activeEncounter(old);
    const continuing = battleStart?.last === old ? battleStart : undefined;
    const start = continuing?.start ?? old;
    const resumed = continuing?.resumed ?? !!encounter;
    const nextEncounter = activeEncounter(n);
    const contribution = encounter ? recordBattleTurn(continuing?.contribution, old, intent, resumed) : undefined;
    battleStart = nextEncounter ? { last: n, start: encounter === nextEncounter ? start : old, resumed: encounter === nextEncounter && resumed,
      contribution: encounter === nextEncounter ? contribution : undefined } : undefined;
    // The mounted field observes the saved state before a result can cover it.
    if (settledReceipt?.battle) await nextTick();
    const journey = storyRoute(old, intent);
    // The journey itself presents ordinary arrival; keep named/earned results above it.
    const journeyPresented = journey && !n.wayfaring.trip && !n.wayfaring.passage &&
      storyArrived(n, old, journey) && !settledReceipt?.scene &&
      !settledReceipt?.person && !settledReceipt?.ritual && !settledReceipt?.spotlight &&
      !settledReceipt?.milestone && !settledReceipt?.advancement;
    if (automatic && automaticRetreat.value && intent.type === "advance" && intent.activity === "cultivate") {
      automaticRetreat.value = { ...automaticRetreat.value, months: n.month - automaticRetreat.value.startMonth,
        letter: carryLetter(automaticRetreat.value.letter, settledReceipt?.retreat?.letter, n.month) };
      if (automaticRetreat.value.months >= automaticRetreat.value.requestedMonths) ui.running = false;
    } else automaticRetreat.value = null;
    if (old.realm === 0 && n.realm === 1 && hasCultivationKit(n) && !studyError(n))
      writeStoryPreference(n, 'foundation', localStorage);
    else advanceStoryPreference(old, n, localStorage);
    if(n.qiJourney.cultivation.work){ui.running=false;dialog.value="";view.value="story";}
    combatFeedback.value = projectCombatFeedback(old, n, intent);
    if (!automatic) pauseReason.value = null;
    const changedScene =
      old.adventure.step !== n.adventure.step ||
      old.adventure.road.stage !== n.adventure.road.stage ||
      old.adventure.mist.stage !== n.adventure.mist.stage;
    if (changedScene && !dialog.value) {
      await nextTick();
      window.scrollTo({ top: 0, behavior: "instant" });
    }
    const performed =
      intent.type === "advance"
        ? intent.activity
        : intent.type === "queueTick"
          ? old.journey.queue[0]?.action
          : undefined;
    const ordinaryActivity=performed && performed in practiceOutcomeNames ? performed as Activity : null;
    if (ordinaryActivity) {
      const continuing = automatic && practice.value === performed;
      practicePlayback.stop();
      if (!continuing) practiceSerial.value++;
      // Skipping the birthday film must not send the actor back into a younger pose.
      if (activeFilm.value?.kind !== "comingOfAge")
        practicePlayback.play([{value:performed as Activity,durationMs:settledReceipt?.retreat ? retreatDuration(settledReceipt.retreat.months) + 200 : 3600}]);
    }
    const structuredRetreat = intent.type === "advance" &&
      ((old.realm === 2 && !!intent.until) || intent.until === "foundationLate");
    const scenePractice=view.value==='cultivation' && !ui.history && n.status==='alive' && ordinaryActivity && !structuredRetreat
      ? practiceOutcome(ordinaryActivity,settledReceipt,practiceResult.value,automatic) : null;
    if (scenePractice && automaticRetreat.value) scenePractice.retreat = automaticRetreat.value;
    practiceResult.value=scenePractice;
    if(scenePractice) closeCultivationPane(true);
    const delayedNascent = view.value === 'story' && audioChapter.value === 'nascent' &&
      old.nascentSoul.thunder.battle?.kind === 'tribulation' && !old.nascentSoul.thunder.cleared && n.nascentSoul.thunder.cleared && n.status === 'alive';
    const travelOwnsSound =
      (intent.type === 'wayfaring' && intent.action.kind === 'study' && old.wayfaring.swordFlight === 'none' && n.wayfaring.swordFlight === 'practiced') ||
      journeyPresented;
    // The visible first breath and the three bells own these beats, including delayed scene loads.
    const arrivalOwnsSound = old.adventure.step === "ferry" && intent.type === "qiJourney" &&
      (intent.action === "entry:steady" || (intent.action.startsWith("origin:") && n.social.gender !== "male"));
    const milestoneKind = settledReceipt?.milestone?.kind;
    const milestoneOwnsSound = !automatic && intent.type !== 'adventure' && milestoneKind &&
      (!!milestoneRevealSounds[milestoneKind] ||
        (milestoneKind === "ceremony" && musicVolume.value > 0 && !practicePlayback.reduced.value));
    let settlementSound: SoundCue | undefined;
    if (
      !automatic || !!settledReceipt?.advancement ||
      (old.status !== n.status && ["dead", "complete"].includes(n.status))
    )
      if (!activeFilm.value && !travelOwnsSound && !arrivalOwnsSound && !delayedNascent && !(settledReceipt?.advancement && !settledReceipt.milestone && intent.type !== 'adventure'))
        {
          const {cue, cast} = actionAudio(old, n, intent);
          // The lightning field plays the incoming strike after the command succeeds.
          const fieldImpact = intent.type === 'rift' && old.realm === 3 && cue === 'step' &&
            !['leave','take','burn','deeper','venture','restore'].includes(intent.action.step);
          if (settlementField || milestoneOwnsSound) {
            if (settlementField) settlementSound = cue;
            const impact = settledReceipt?.battle ? cast ?? battleMoveSound(intent) : undefined;
            if (impact && impact !== cue) sound.cue(impact, { channel: 'combat' });
          } else if (intent.type === 'nascentSoul' && n.nascentSoul.emerged) sound.cue(cue, afterAudio(cue));
          else if (realmEffectFiles.has(cue)) sound.cue(cue, { channel: "realm-duty" });
          else if (endingAudioFiles.has(cue)) sound.cue(cue, {channel: 'ending-moment'});
          else if (settledReceipt?.battle || ["strike", "guard", "discern", "hurt"].includes(cue) || cast) {
            if (cast && cast !== cue && soundPrefs.value.enabled && !document.hidden) {
              sound.cue(cast, {channel: "combat"});
              combatResultTimer = setTimeout(() => {
                if (!titleScreen.value && game.value === n) sound.cue(cue, {channel: "combat"});
              }, 780);
            } else sound.cue(cue, {channel: "combat"});
          } else if (!fieldImpact) sound.cue(cue);
        }
    stopBreakthroughScore();
    const realmSummary = milestoneKind === 'foundation' || milestoneKind === 'golden';
    breakthroughScore.value = !realmSummary && !delayedNascent && soundPrefs.value.enabled && musicVolume.value > 0 ? breakthroughMusic(old, n) : null;
    if (breakthroughScore.value) breakthroughTimer = setTimeout(stopBreakthroughScore, 11000);
    clearTimeout(receiptTimer);
    if (settlementField && settledReceipt) {
      const source = dialog.value ? 'panel' : 'story';
      const finishing = source === 'panel' ? panelBattleFinishing.value : storyBattleFinishing.value;
      receiptWaitingFor.value = finishing ? source : null;
      receipt.value = null;
      battleSettlement.value = { field: settlementField, receipt: settlementReceipt(settlementField, settledReceipt, start, n, resumed, contribution), cue: settlementSound, wellOpened: openedWell(old, n) };
      pendingBattleField.value = null;
      ui.running = false;
      return ok;
    }
    // The open herb stall already shows the saved quantity and remaining stones.
    const stallPurchase = intent.type === 'supplies' && view.value === 'story' &&
      audioChapter.value === 'qi' && !dialog.value;
    const wellResponse = intent.type === 'spirit' && view.value === 'story' &&
      audioChapter.value === 'foundation' && !dialog.value && !ui.history &&
      n.status === 'alive' && !n.pending && !n.social.scene && !settledReceipt?.milestone && !settledReceipt?.advancement;
    const retryInPlace = view.value === 'story' && audioChapter.value === 'qi' && !dialog.value &&
      intent.type === 'advance' && ['rest','work','gather'].includes(intent.activity) &&
      !n.pending && !n.social.scene && !settledReceipt?.milestone && !settledReceipt?.advancement &&
      qiReturnFeedback(old)?.spring && qiReturnFeedback(n)?.spring;
    receipt.value = retryInPlace || wellResponse || stallPurchase || scenePractice || delayedNascent || journeyPresented || settledReceipt?.sceneLocal ? null : automatic && automaticRetreat.value && settledReceipt?.retreat && n.status === "alive" && !settledReceipt.milestone && !settledReceipt.advancement ? null : settledReceipt;
    arrivalFinished.value = false;
    receiptSerial.value++;
    const multiMonthPractice = intent.type === "advance" && (receipt.value?.retreat?.months ?? 0) > 1;
    // Keep the first retreat in full, and keep results visible when a panel covers the dock.
    const expandRetreat = multiMonthPractice &&
      (!hasShownRetreat || !!dialog.value || !!receipt.value?.unlocks?.length);
    receiptExpanded.value =
      !receipt.value?.marketBoard && (!!receipt.value?.ritual || !!receipt.value?.spotlight || expandRetreat) &&
      (!automatic || !!receipt.value?.advancement) && intent.type !== "adventure";
    const battleScene = dialog.value ? "panel" : "story";
    const battleFinishing = battleScene === "panel" ? panelBattleFinishing.value : storyBattleFinishing.value;
    const thunderRetreat = intent.type === "nascentSoul" && receipt.value?.battle &&
      old.nascentSoul.thunder.battle?.kind === "tribulation" && !n.nascentSoul.thunder.battle &&
      n.status === "alive" && !n.nascentSoul.thunder.cleared;
    receiptWaitingFor.value = battleFinishing && (receiptExpanded.value || thunderRetreat) ? battleScene : null;
    if (receiptExpanded.value) {
      if (multiMonthPractice && !receipt.value?.advancement && !receipt.value?.milestone) hasShownRetreat = true;
      ui.running = false;
      if (!receiptWaitingFor.value) dialog.value = "";
    }
    // Ordinary actions stay non-blocking; the full details remain in the log.
    else if (!receiptWaitingFor.value && receipt.value && !receipt.value.scene && activeFilm.value?.kind !== "comingOfAge")
      receiptTimer = setTimeout(dismissReceipt, 6500);
    pendingBattleField.value = null;
  }
  if (ok && automatic) {
    const reason = automaticPause(n, activity.value, queueMode.value, old);
    if (reason) {
      ui.running = false;
      pauseReason.value = reason;
    }
  }
  return ok;
}
const volumeVisible=computed(()=>!titleScreen.value&&(activeVolume(game.value)||inSecond(game.value)||!!game.value?.high&&game.value.status!=="dead"));
async function start() {
  if(badSeed.value)return;
  if (!ui.busy && !loadError.value)
    if (
      await persist(
        createPlayerGame(
          name.value,
          origin.value,
          Number(birthSeed.value) || crypto.getRandomValues(new Uint32Array(1))[0],
          aptitude.value,
          "male",
        ),
      )
    ) {
      resetJourneyView();
      const arrive = () => { arrivalInscription.value = "qi"; };
      if (!cinema.show({ kind: "opening" }, arrive)) arrive();
    }
}
async function advance(months: number) {
  queueMode.value = false;
  await act({ type: "advance", activity: activity.value, months });
}
async function resumeFoundationJourney(chapter: "foundation" | "contest" = "foundation") {
  if (!game.value || game.value.realm !== 1 || ui.busy || receiptExpanded.value) return;
  storyEntry.value = chapter;
  await resumeStory();
  await nextTick();
  storyScenes.value?.choose(chapter);
}
function resumeStory() {
  if (dialog.value === "world" && atlasMode.value === "explore") setAtlasMode("story");
  dialog.value = "";
  showRoad.value = false;
  return switchView("story");
}
function openTravelFromShortcut(intent: Intent, source: "quoted" | "preview" = "preview") {
  if (!globalTravel.open(intent, source)) return false;
  resumeStory();
  return true;
}
async function travelFromMap(intent: Intent) {
  if (!game.value || ui.busy || receiptExpanded.value) return;
  ui.running = false;
  if (openTravelFromShortcut(intent)) return;
  if (await act(intent)) resumeStory();
}
async function cultivationOutlookAct(intent: Intent, source: "quoted" | "preview" = "quoted") {
  if (ui.running || receiptExpanded.value || battleSettlement.value || localBattleHold.value) return;
  if (openTravelFromShortcut(intent, source)) return;
  if (await act(intent) && intent.type === "foundationJourney" && intent.action.kind === "battle" &&
    game.value?.foundationJourney.duel) resumeStory();
}
async function worldAct(intent: Intent) {
  ui.running = false;
  if (intent.type === "prepare") {
    await prepare(intent.kind);
    return;
  }
  await act(intent);
}
async function openMist() {
  if (game.value?.adventure.mist.stage === "dormant")
    await worldAct({ type: "mist", action: "receive" });
  showRoad.value = false;
}
function runQueue() {
  resetExpiry();
  dialog.value = "";
  view.value = "cultivation";
  queueMode.value = true;
  pauseReason.value = null;
  ui.running = true;
}
async function prepare(kind: "refine" | "retreat") {
  ui.running = false;
  if (kind === "retreat" && foundationRetreat.value?.crossesAppointment) {
    dialog.value = "retreat";
    return;
  }
  await act({ type: "prepare", kind });
}
function foundationCommand(intent: Intent) {
  return intent.type === "prepare" ? prepare(intent.kind) : act(intent);
}
async function commitBreak() {
  if (await act({ type: "ascension", action: "start" })) dialog.value = "";
}

function download(value: unknown, suffix = "") {
  const url = URL.createObjectURL(
    new Blob([JSON.stringify(value, null, 2)], { type: "application/json" }),
  );
  const a = document.createElement("a");
  a.href = url;
  a.download = "青玄行记" + suffix + ".json";
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
async function importSave(e: Event) {
  ui.running = false;
  const el = e.target as HTMLInputElement,
    file = el.files?.[0];
  try {
    if (ui.busy || receiptExpanded.value) return;
    if (!file) return;
    if (file.size > 2e6) throw new Error("存档不得超过 2 MB");
    const s = migrateSave(JSON.parse(await file.text()));
    if (ui.busy || receiptExpanded.value) return;
    if (
      confirm("以此存档替换当前进度？建议先导出备份。") &&
      (await persist(s, undefined, remountStoryForLoadedSave))
    ) {
      forgetInterruptedPreparation(s, localStorage);
      loadError.value = false;
      dialog.value = "";
      receipt.value = null;
      clearTimeout(receiptTimer);
    }
  } catch (e) {
    notice.value = String(e);
  } finally {
    el.value = "";
  }
}
function keyboard(e: KeyboardEvent) {
  if(thunderFilm.value){if(e.key==="Escape")finishThunder(true);return;}
  if (activeFilm.value) return;
  if (arrivalInscription.value) {
    if (e.key === "Escape") { e.preventDefault(); finishInscription(); }
    return;
  }
  if(volumeVisible.value&&!dialog.value){
    if(e.key==="Escape")openPanel("system");
    return;
  }
  if (activeAscension.value) return;
  if (battleSettlement.value || localBattleHold.value) return;
  if (demoEnding.value && e.key === "Escape") {
    e.preventDefault();
    returnToTitle();
    return;
  }
  const target = e.target instanceof Element ? e.target : null;
  if (e.key === "Escape" && dialog.value === "quit") {
    e.preventDefault();
    closePanel();
    return;
  }
  if (
    e.key === "Escape" &&
    !receiptExpanded.value &&
    (event.value || (game.value && game.value.status !== "alive"))
  ) {
    e.preventDefault();
    dialog.value = systemOverlay.value ? "" : "system";
    return;
  }
  if (!modal.value) {
    if (e.key === "Escape" && view.value === "cultivation" && cultivationPane.value) {
      e.preventDefault();
      closeCultivationPane();
      return;
    }
    if (e.key === "Escape") {
      e.preventDefault();
      openPanel("system");
    } else if (
      !titleScreen.value && !sceneCombat.value && !e.isComposing && !e.altKey && !e.ctrlKey && !e.metaKey &&
      !target?.closest("input, textarea, select, [contenteditable=true]")
    ) {
      const id = (
        {
          c: "character",
          b: "inventory",
          e: "equipment",
          m: "world",
          j: "journal",
          k: "skills",
        } as Record<string, string>
      )[e.key.toLowerCase()];
      if (id) {
        e.preventDefault();
        openPanel(id);
      }
    }
    return;
  }
  if (
    e.key === "Escape" &&
    (titleScreen.value || (!event.value && game.value?.status === "alive"))
  )
    closePanel();
  if (e.key === "Tab") {
    const nodes = Array.from(
      document.querySelectorAll<HTMLElement>(
        "[role=dialog] button:not(:disabled),[role=dialog] input:not(:disabled),[role=dialog] select,[role=dialog] summary",
      ),
    ).filter((node) => node.getClientRects().length > 0);
    const first = nodes[0],
      last = nodes.at(-1);
    if (!first) return;
    if (
      e.shiftKey &&
      (document.activeElement === first ||
        !nodes.includes(document.activeElement as HTMLElement))
    ) {
      e.preventDefault();
      last?.focus();
    } else if (
      !e.shiftKey &&
      (document.activeElement === last ||
        !nodes.includes(document.activeElement as HTMLElement))
    ) {
      e.preventDefault();
      first.focus();
    }
  }
}
watch(modal, async (value) => {
  if (value) {
    ui.running = false;
    await nextTick();
    document.querySelector<HTMLElement>("[role=dialog] h2")?.focus();
  }
});
function hidden() {
  audioInactive = document.hidden;
  if (document.hidden) { cancelCombatResult(); stopBreakthroughScore(); }
  sound.hidden(document.hidden);
  syncMusicPause(!!audibleTravel.value?.paused);
  if (document.hidden && ui.running) {
    ui.running = false;
    pauseReason.value = {
      text: "你离开后，修行便停下了；身不在此，不会自行积攒。回来再续便可。",
      target: queueMode.value ? "queue" : "cultivate",
      label: "查看修行",
    };
  }
}
let stopAutomaticClock: (() => void) | undefined;
let unmounted = false;
const stopAudioWatches: (() => void)[] = [];
onMounted(async () => {
  desktopLayout?.addEventListener?.('change', updateSceneWidth);
  if (localMusicEnabled) {
    if (unmounted) return;
    music = createMusicPlayer(
      undefined,
      (message) => {
        musicNotice.value = message;
      },
      (cue) => {
        musicPlaying.value = cue ? musicNames[cue] : "";
      },
    );
    stopAudioWatches.push(watch(quietEndingMusic, syncMusicVolume));
    stopAudioWatches.push(
      watch(
        () => ({
          preparingFilm: !!activeFilm.value && !cinema.score.value,
          score: cinema.score.value ?? (!titleScreen.value && game.value?.status === "alive" ? revealScore.value ?? breakthroughScore.value : null),
          travel: audibleTravel.value,
          scene: currentScene.value,
          audio: !titleScreen.value && panelScore.value?.chapter === "practice"
            ? { music: panelScore.value.music, ambient: null }
            : (!titleScreen.value && (pendingBattleField.value || receiptBattleFinishing.value || storyBattleFinishing.value) && closingBattleAudio.value) || gameAudioScene(
            titleScreen.value ? null : game.value,
            showingReceipt.value && globalTravelRoute.value?.domain !== "service" &&
              receipt.value?.advancement && !receipt.value.milestone ? "advancement" : dialog.value,
            currentScene.value.name,
            !ui.history && view.value === "story" && !(dialog.value === "arena" && panelScore.value)
              ? audioChapter.value : undefined,
            endingAudio.stage.value,
            dialog.value === "arena" ? panelScore.value?.music : visibleScore.value?.music,
            view.value === "cultivation" && !ui.history &&
              (!cultivationPane.value || cultivationPane.value === "chores") &&
              (practiceResult.value?.activity ?? practice.value ?? activity.value) === "work",
          ),
        }),
        ({ scene, audio, score, travel, preparingFilm }) => {
          // Hold the previous bed while the first frame loads. Skip/failure also releases this hold.
          if (preparingFilm) return;
          const cue = score ?? travel?.music ?? audio.music;
          const ambient = cinema.score.value || score === "first-orbit" ? null : travel ? travel.ambient : audio.ambient;
          if (!travel) departureAudio = { music: cue, ambient };
          const mood =
            presences[scene.name]?.weather ??
            ("mood" in scene ? scene.mood : "moon");
          sound.scene(mood as SoundMood, ambient, cue);
          musicTitle.value = musicNames[cue];
          const id = !score && travel?.score ? travel.id : undefined;
          const film = activeFilm.value;
          const envelope = film?.kind === "moment" && cinema.score.value
            ? () => Math.min(1, Math.max(0, (film.moment.seconds - .38 - (music?.position?.(film.moment.music) ?? 0)) / .72))
            : undefined;
          music?.scene(cue, id !== undefined && id !== travelScore, envelope ?? (id ? travel?.scoreLevel : undefined));
          travelScore = id;
          syncMusicPause(!!travel?.paused);
        },
        { immediate: true, flush: "post" },
      ),
    );
    stopAudioWatches.push(
      watch(
        () => [
          Boolean(
            !titleScreen.value &&
            (sceneConversation.value || visibleScore.value?.dialogue || event.value ||
              heart.value ||
              dialog.value === "npc" ||
              (receiptExpanded.value && receipt.value?.person)),
          ),
          !!audibleTravel.value?.landing,
          !!audibleTravel.value?.quietAmbience,
        ] as const,
        ([dialogue, landing, quietAmbience]) => {
          music?.duck(dialogue || landing);
          sound.duck(dialogue || quietAmbience);
        },
        { immediate: true },
      ),
    );
    stopAudioWatches.push(watch(
      () => Boolean(!titleScreen.value && game.value?.nascentSoul.emerged && !ui.history && view.value === 'story' && audioChapter.value === 'nascent'),
      (active, wasActive) => { if (wasActive && !active) sound.stopChannel('nascent-after'); },
    ));
    try {
      musicVolume.value = readMusicVolume(localStorage.getItem(musicVolumeKey));
    } catch {
      /* Optional local preference. */
    }
  }

  try {
    soundPrefs.value = soundSettings(localStorage.getItem(soundPreferenceKey));
  } catch {
    /* Optional settings. */
  }
  sound.settings(soundPrefs.value);
  syncMusicVolume();
  sound.hidden(document.hidden);
  music?.hidden(document.hidden);
  window.addEventListener("storage", syncSoundPreference);
  window.addEventListener("blur", blurSound);
  window.addEventListener("focus", hidden);
  document.addEventListener("pointerdown", unlockSound);
  document.addEventListener("keydown", unlockSound);
  document.addEventListener("visibilitychange", hidden);
  document.addEventListener("keydown", keyboard);
  await session.restore();
  if (!unmounted) stopAutomaticClock = startAutomaticClock(
    () => ui.running && !activeFilm.value && !ui.busy && !modal.value && !document.hidden,
    () => queueMode.value ? act({ type: "queueTick" }) : advance(1),
    error => {ui.running=false;notice.value=`自动行动已停止：${String(error)}`;},
  );
});
onUnmounted(() => {
  desktopLayout?.removeEventListener?.('change', updateSceneWidth);
  unmounted = true;
  stopBreakthroughScore();
  stopAudioWatches.forEach((stop) => stop());
  cancelCombatResult();
  sound.dispose();
  music?.dispose();
  practicePlayback.stop();
  window.removeEventListener("storage", syncSoundPreference);
  window.removeEventListener("blur", blurSound);
  window.removeEventListener("focus", hidden);
  document.removeEventListener("pointerdown", unlockSound);
  document.removeEventListener("keydown", unlockSound);
  clearTimeout(receiptTimer);
  stopAutomaticClock?.();
  document.removeEventListener("visibilitychange", hidden);
  document.removeEventListener("keydown", keyboard);
});
const visiblePlace = computed(() => {
  if (creating.value) return "create";
  if (titleScreen.value) return "title";
  if (ui.history) return "history";
  if (view.value === "story") return `story/${audioChapter.value}`;
  return `cultivation/${currentScene.value.image}`;
});
</script>
<template>
  <CrossingScene v-if="game?.crossing && !titleScreen" :game="game" :busy="ui.busy" @act="act" />
  <SceneVeil v-if="ready" ref="sceneVeil" :scene="visiblePlace" :backdrop="storyScenes?.backdrop" :seed="game?.seed ?? 0"
    :covered="!!(activeFilm || arrivalInscription || sceneCombat || globalTravelRoute || storyScenes?.travelRoute || activeAscension || demoEnding || showPanelModal)" />
  <DemoEnding v-if="game && demoEnding" :game="game" :outcome="demoEnding"
    :notice="notice" @revisit="restoreGame($event, { before: game, flight: 'return' })"
    @download="download(game, '-试玩存档')" @title="returnToTitle" />
  <AscensionPanel v-if="game && activeAscension" :game="game" :busy="ui.busy" :notice="notice" @act="act" />
  <div v-if="globalTravelRoute && game" class="overlay" role="dialog" aria-modal="true" aria-label="剧情旅行">
    <StoryTravelMap :game="game" :route="globalTravelRoute" :busy="ui.busy" :arrived="globalTravelArrived" @depart="globalTravel.depart" @close="globalTravel.close" @cancel="globalTravel.cancel" />
  </div>
  <PlaytestRecorder v-if="playtestEnabled" :game="game" />
  <div v-if="thunderFilm" class="thunder-film">
    <EnvironmentFilm src="/video/thunder-cloudbreak-v1.mp4" @finished="finishThunder()" @fallback="finishThunder()"/>
    <button @click="finishThunder(true)">跳过演出</button>
  </div>
  <CinemaScreen v-if="activeFilm" :game="game ?? undefined" :motive="game?.qiJourney.narrative.motive" :film="activeFilm" :gender="game?.social.gender ?? 'male'"
    @ready="cinema.ready" @finish="cinema.finish" @cue="sound.cue($event, filmEffect($event))" />
  <ArrivalInscription v-if="arrivalInscription" :river-ahead="!!game?.qiJourney.volume" :volume="arrivalInscription" :lost-notes="game?.qiJourney.narrative.pursuit === 'yielded'" :male="game?.social.gender === 'male'" :audible="soundPrefs.enabled"
    @toggle-sound="toggleSound" @finish="finishInscription" />
  <div v-if="ui.busy" class="saving-pulse" role="status">正在保存……</div>
  <SessionNotice v-if="notice && !activeAscension && !showPanelModal" :message="notice" @dismiss="notice = ''" />
  <div
    class="shell immersive-shell"
    :class="{ playing: game && !titleScreen, 'scene-combat': sceneCombat, 'cultivation-exploring': game && !titleScreen && !ui.history && view === 'cultivation', 'later-story': game && game.realm >= 1 && !titleScreen && !ui.history && view === 'story', 'story-exploring': game && !titleScreen && !ui.history && view === 'story', 'scene-first': game && !titleScreen && game.realm < 2 && !['alchemy', 'herb'].includes(game.qiJourney.cultivation.work?.kind ?? '') && game.adventure.step !== 'done' && game.goldenCore.expedition === 'idle' && !atContest && !ui.history && view === 'story' && (showRoad || game.adventure.mist.stage === 'dormant') }"
    :inert="!!arrivalInscription || !!activeFilm || thunderFilm || !!modal || visibleBattleSettlement?.field === 'story'"
  >
    <div
      class="world-wallpaper"
      :class="{ 'moon-gate-title': moonGateTitle }"
      :style="moonGateTitle ? undefined : { backgroundImage: `url(${currentScene.image})` }"
      aria-hidden="true"
    >
      <div v-if="ready && titleScreen && !creating && game?.social.gender === 'female'" class="title-figures">
        <img src="/art/title/hero-female.webp" alt="" />
        <img v-if="game.foundationJourney.bond === 'covenant'" src="/art/title/yinzhaochuan.webp" alt="" />
      </div>
    </div>
    <header v-show="!volumeVisible" class="game-hud" :class="{ 'has-docked-navigation': dockNavigation }">
      <button
        v-if="game && !titleScreen"
        class="avatar-entry"
        aria-label="人物属性" aria-keyshortcuts="C" title="查看人物属性与调养伤势"
        @click="openPanel('character')"
      >
        <HeroPortrait class="avatar-seal" :gender="game.social.gender" :realm="game.realm" :age="game.age" />
        <span class="avatar-details">
          <span class="avatar-detail-row"><span>{{ game.name }}</span><small
            >{{ hasCultivationKit(game) ? realmStageLabel(game) : "药乡来客 · 初识灵气" }} · {{ game.journey.main ? techniques[game.journey.main].name : "尚未选定主修" }}<span v-if="game.injury" class="hud-injury"> · 伤势 {{ game.injury }}</span></small
          ></span>
          <span class="avatar-detail-row"><CultivationStatus v-if="hasCultivationKit(game)" :game="game" /><small class="life-remaining"
            >余寿 {{ formatLifeMonths(remainingLifeMonths(game)) }}</small
          ></span>
        </span>
        <span class="profile-key">属性</span>
      </button>
      <span v-else class="brand">青玄行记</span>
      <div ref="navigationDock" v-show="dockNavigation" class="scene-navigation-dock">
        <div ref="viewDock" class="scene-view-dock"></div>
        <div ref="chapterDock" class="scene-chapter-dock"></div>
      </div>
      <Teleport :to="navigationDock || 'body'" :disabled="!dockNavigation || !navigationDock">
      <button
        class="sound-toggle"
        :title="soundPrefs.enabled ? '关闭声音' : '开启声音'"
        :aria-pressed="soundPrefs.enabled"
        @click="toggleSound"
      >
        {{ soundPrefs.enabled ? "声音已开" : "开启声音" }}
      </button>
      <small v-if="game && !titleScreen" class="world-date" aria-label="当前修行年月">
        修行 {{ formatLifeMonths(game.month) }}
      </small>
      <div class="location-entry" v-if="game && !titleScreen">
        <button :title="currentScene.name + ' · 打开地图（M）'" @click="openPanel('world')">{{ currentScene.name }}</button>
      </div>
      <button
        class="system-entry"
        aria-label="案头 Esc"
        @click="openPanel('system')"
      >
        ☰ 菜单
      </button>
      </Teleport>
      <input
        ref="fileInput"
        type="file"
        accept=".json"
        hidden
        @change="importSave"
      />
    </header>
    <main v-if="ready && titleScreen && !creating" class="title-screen">
      <p class="eyebrow">青玄界 · 听松山</p>
      <h1>青玄行记</h1>
      <p>
        听松问道，漫漫长生路。<br />
        仙途渺渺，或遇知己，结契同行。
      </p>
      <p v-if="game?.personalNote" class="resume-note">
        <small>我的手记 · 第 {{ game.personalNote.month }} 月 · {{ game.personalNote.place }}</small><br>
        {{ game.personalNote.text }}
      </p>
      <button v-if="game" class="primary" @click="resumeGame">
        继续游戏<small
          >{{ game.name }} · {{ realmStageLabel(game) }}<template v-if="resumePlace"> · {{ resumePlace }}</template> · 第
          {{ game.month }} 月</small
        >
      </button>
      <button
        :disabled="loadError"
        @click="game ? openPanel('new') : beginNew(false)"
      >
        新的旅程
      </button>
      <button @click="openPanel('saves')">读取进度</button
      ><button @click="openPanel('system')">案头诸事</button>
      <p v-if="build.edition === 'demo'" class="title-scope">{{ playableScope }}</p>
    </main>
    <main v-else-if="ready && (creating || !game)" class="creation">
      <div class="creation-art">
        <img class="creation-landscape" src="/art/scene2d/creation-cloud-gate.webp" alt="药舟望去，云上石阶通向远处的门，江岸亮着一户灯火" />
        <div class="art-copy">
          <span class="eyebrow">炼气篇 / 初入仙途</span>
          <h1>初入听松山</h1>
          <p>{{ practicePlayback.reduced.value ? gateGlimpse : "药船过了江心，下游一户人家刚点起火。" }}</p>
          <PathPreview>
            <div class="origin-skill" aria-live="polite">{{ origin === 'wood' ? '药谷循根' : '古阵听风' }} · {{ originProspects[aptitude] }}</div>
          </PathPreview>
        </div>
      </div>
      <section class="creation-form">
        <button class="quiet" :disabled="ui.busy" @click="creating = false">返回标题</button>
        <h2>道号与出身</h2>
        <div class="creation-naming">
          <HeroPortrait class="creation-portrait" alt="少年主角肖像" />
          <div class="creation-name-field">
            <label for="name">道号</label>
            <div class="creation-name">
              <input id="name" v-model="name" maxlength="16" class="name-input" />
              <button type="button" @click="name = randomCharacterName(name)">随机道号</button>
            </div>
          </div>
        </div>
        <p class="creation-identity">男修 · 十四岁启程<small>女修一途，尚待来日</small>
          <label class="birth-seed">种子 <input id="birth-seed" v-model.trim="birthSeed" inputmode="numeric" placeholder="随机" :aria-invalid="badSeed" title="填入行记种子，重走同一起点。不同选择会改变际遇。" /></label></p>
          <p v-if="badSeed" role="alert">请填 1 至 4294967295 的整数，留空则随机。</p>
        <h3>选择少时所长</h3>
        <div class="origin-list">
          <button v-for="(item, id) in origins" :key="id" type="button"
            :aria-pressed="origin === id" @click="origin = id">
            <strong>{{ item.name }}</strong>
            <small>{{ item.benefit }}</small>
          </button>
        </div>
        <h3>选择先天资质</h3>
        <div class="aptitude-list">
          <button
            v-for="(a, id) in aptitudes"
            :key="id"
            :class="{ selected: aptitude === id }"
            :aria-pressed="aptitude === id"
            @click="aptitude = id"
          >
            <strong>{{ a.name }}</strong
            ><small>{{ a.description }}</small>
          </button>
        </div>
        <p class="fineprint">根骨、悟性固定，神识可练。到听松药坪求学后，再选第一册功法。</p>
        <div class="departure-options">
        <button type="button" class="departure-audio" :aria-pressed="soundPrefs.enabled" @click="toggleSound">
          {{ soundPrefs.enabled ? "声乐已开 · 静音" : "开启配乐与音效" }}
        </button>
        <button
          class="primary start"
          :disabled="ui.busy || loadError || badSeed"
          @click="start"
        >
          踏入仙途<template v-if="replaceWithoutBackup">（覆盖当前进度）</template> <WoodenArrow />
        </button>
        </div>
        <p class="fineprint">
          本地单机 · 自动存档 · 无离线收益<br v-if="game" />
          <template v-if="replaceWithoutBackup">不会为「{{ game?.name }}」另存备份。返回标题可继续原旅程。</template>
          <template v-else-if="game">新角色独立开始，原旅程可在存档中读取。</template>
        </p>
      </section>
    </main>
    <SecondScene @title="returnToTitle" v-else-if="game && volumeVisible && (inSecond(game)||game.high)" :game="game" :act="act" :busy="ui.busy" :paused="!!(dialog||activeFilm||thunderFilm||arrivalInscription||receiptExpanded)" :audible="soundPrefs.enabled" @panel="openPanel" @sound="toggleSound"/>
    <VolumeScene v-else-if="game && volumeVisible" :game="game" :act="act" :busy="ui.busy" :paused="!!(dialog||activeFilm||thunderFilm||arrivalInscription||receiptExpanded)" :audible="soundPrefs.enabled" @panel="openPanel" @sound="toggleSound"/>
    <main
      v-else-if="game && !titleScreen"
      class="game-layout"
      :class="{
        'story-mode': view === 'story' && !ui.history,
      }"
    >
      <AscendantHall v-if="game.realm >= 2" ref="shrine" :game="game" :busy="ui.busy || receiptExpanded" :act="act" :notice="notice" />
      <RiftScene v-if="game.realm" ref="riftScene" @home="switchView('cultivation')" :game="game" :busy="ui.busy" :act="act" :notice="notice" />
      <section class="journey">
        <aside v-if="game.treasures.auction?.entered && !game.treasures.auction.closed" class="opening-guide auction-return" aria-label="拍卖正在进行">
          <p>你还在拍卖会场。结束竞拍或离场后，再继续修行与行旅。</p>
          <button @click="storyEntry=game.treasures.auction?.venue==='golden'?'sea':game.treasures.auction?.venue==='market'?'road':'foundation'; dialog=''; switchView('story')">返回拍卖会 · 继续竞拍或离场</button>
        </aside>
        <aside
          v-if="pauseReason && !ui.running"
          class="opening-guide"
          role="status"
          aria-label="修行暂停原因"
        >
          <p>{{ pauseReason.text }}</p>
          <button :disabled="ui.busy || receiptExpanded" @click="followPause">
            {{ pauseReason.label }}
          </button>
          <button class="quiet" @click="pauseReason = null">收起</button>
        </aside>
        <Teleport :to="viewDock || 'body'" :disabled="!dockNavigation || !viewDock">
        <nav v-if="!sceneCombat" class="journey-navigation" aria-label="游戏视图">
          <button
            :class="{ active: !ui.history && view === 'story' }"
            @click="switchView('story')"
          >
            当前冒险
          </button>
          <button :class="{ active: ui.history }" @click="ui.history = true">
            人生卷宗
          </button>
        </nav>
        </Teleport>
        <StoryScenes :key="storyViewRevision" :navigation-dock="dockNavigation ? chapterDock : undefined" ref="storyScenes" @conversation="sceneConversation = $event" @finishing="storyBattleFinishing = $event" @outcome-hold="localBattleHold = $event" @sound="playSceneSound" @stop-sound="stopSceneSound" @scene="audioChapter = $event" :entry-chapter="storyEntry" v-if="!ui.history && view === 'story'" :game="game" :busy="ui.busy || ui.running || receiptExpanded || !!battleSettlement || localBattleHold" :show-road="showRoad" :receipt="receipt" :combat-feedback="combatFeedback"
          @act="worldAct" @practice-mat="sitAtJourneyMat" @cultivate="switchView('cultivation')" @map="openPanel('world')" @breakthrough="dialog = 'break'" @mist="openMist" @family-trail="openFamilyTrail" @road="showRoad = true" @equipment="openPanel('gear')" @forge="openRelicWorkshop('sword')" @board="openPanel('fieldBoard')" @sect="openPanel('sect')" @inventory="openPanel('inventory')" />
        <template v-if="!ui.history && view === 'cultivation'"
          ><section
            class="cultivation-room desktop-scene"
            :class="{'has-practice-outcome':!!practiceResult}"
            aria-label="洞府场景与修行"
          >
            <RetreatStage v-if="automaticRetreat"
              class="cultivation-retreat"
              :timeline="automaticRetreat" :progress="1" :playing="ui.running && !modal" live
            />
            <PracticeStage v-else
              :age="game.age"
              :serial="practiceSerial"
              :form="game.daoLineage?.form"
              :elapsed-months="practiceResult?.months"
              :continuous="ui.running"
              :retreat="practiceResult?.activity === 'cultivate' ? practiceResult.retreat : undefined"
              :gender="game.social.gender"
              :realm="game.realm"
              :location="currentScene.name"
              :activity="practiceResult?.activity ?? practice ?? activity"
              :playing="!!practice && !modal"
            />
            <HiddenSite v-if="game.realm<3 && !cultivationPane && !practiceResult && !automaticRetreat && !ui.running && !modal && !receiptExpanded" :game="game" :busy="ui.busy" @act="act" />
            <SkyRoad v-if="game.realm===3 && !cultivationPane && !practiceResult && !automaticRetreat && !ui.running && !modal && !receiptExpanded" room :game="game" :busy="ui.busy" @act="act" />
            <RiftSign v-if="game.realm && !cultivationPane && !practiceResult && !automaticRetreat && !ui.running && !modal && !receiptExpanded" room :game="game" :busy="ui.busy" @inspect="riftScene?.show()" />
            <FieldSign v-if="!game.realm && !cultivationPane && !practiceResult && !automaticRetreat && !ui.running && !modal && !receiptExpanded" scene="mat" :activity="activity" :game="game" :busy="ui.busy" @act="act" />
            <TerraceDew v-if="!game.realm && !cultivationPane && !practiceResult && !automaticRetreat && !ui.running && !modal && !receiptExpanded" :game="game" :busy="ui.busy" @act="act" />
            <RoadLetter v-if="!game.realm && game.qiJourney.originRoad && !cultivationPane && !practiceResult && !automaticRetreat && !ui.running && !modal && !receiptExpanded" :game="game" :busy="ui.busy" @act="act" />
            <button v-if="practice && practiceResult && !automaticRetreat && !ui.running && !cultivationPane && !modal && !receiptExpanded"
              class="practice-skip" @click="practicePlayback.stop()">查看所得</button>
            <PracticeOutcome :key="game.month" :age="game.age" v-if="practiceResult && !ui.running && (automaticRetreat || !practice)" v-show="!cultivationPane && !modal && !receiptExpanded" :realm="game.realm" :outcome="practiceResult" :running="ui.running" @letter="openRetreatLetter" @close="practiceResult=null; automaticRetreat=null; practicePlayback.stop()">
              <BirthdayMoment v-if="birthdayPending" :reduced="practicePlayback.reduced.value" @close="birthdayPending = false" />
              <button v-if="returningField" class="field-return" :disabled="ui.busy || receiptExpanded" @click="inspectField">{{returningField}}</button>
              <WatchReturn v-if="game.realm===3 && (practiceResult.months>=12 || practiceResult.activity==='work')" :game="game" :busy="ui.busy" @act="act" @leave="leaveCultivation" />
              <button v-if="practiceResult.months>=12 && urgent.length" @click="openRetreatLetter(urgent[0]!.id)">先看要事 · {{urgent[0]!.title}}</button>
              <LessonTrail v-if="game.realm===3 && practiceResult.months>=12" :game="game" :busy="ui.busy || ui.running" receipt @act="cultivationOutlookAct" />
              <YearsApart v-if="!ui.running" :game="game" :months="practiceResult.months" inline />
              <HiddenSite v-if="game.realm<3 && displayedPane==='practice'" inline :game="game" :busy="ui.busy||ui.running" @act="act" />
              <ResonanceVisit v-if="game.realm && !ui.running" :game="game" :busy="ui.busy" @act="act" />
              <ReturnVisit v-if="practiceResult.activity === 'cultivate' && game.realm" :game="game" :months="practiceResult.months" :busy="ui.busy" />
              <TidePause v-if="game.realm === 2" :game="game" :planned="0" :busy="ui.busy" @shore="inspectTide" />
              <TideLetter v-if="practiceResult.activity==='cultivate' && game.realm>=1" :game="game" :busy="ui.busy||ui.running" receipt :maximum="plannedRetreatMonths" @act="act" />
              <RiftSign v-if="game.realm && practiceResult.activity==='cultivate'" :game="game" :busy="ui.busy" @inspect="riftScene?.show()" />
              <p v-if="practiceResult.activity === 'cultivate' && !game.realm && !game.qiJourney.cultivation.middle && !game.pending">{{ breathSign(game, practiceResult.changes.find(c => c.label === '修为')?.before) }}</p>
              <div v-if="practiceResult.activity !== 'cultivate'" class="practice-again">
                <ResumeRetreat v-if="practiceResult.activity==='work' && game.realm>=2 && plannedRetreatMonths"
                  :game="game" :planned="plannedRetreatMonths" :busy="ui.busy" funding @act="act"
                  @review="openCultivationPane('practice')" @leave="leaveCultivation" />
                <button v-if="!actionError(game, practiceResult.activity)" :disabled="ui.busy"
                  @click="act({ type: 'advance', activity: practiceResult.activity, months: 1 })">
                  再{{ activityName(game.realm,practiceResult.activity,practiceOutcomeNames[practiceResult.activity]) }}一月
                </button>
                <span v-else>{{ actionError(game, practiceResult.activity) }}</span>
                <TrainAtMat v-if="practiceResult.activity === 'study'" :game="game" :busy="ui.busy" @train="trainAfterStudy" />
                <button v-if="practiceResult.activity === 'study' && canReviewMain(game)" :disabled="ui.busy" @click="openPanel('skills')">查看主修功法</button>
                <button :disabled="ui.busy" @click="openCultivationPane('chores')">另选修行</button>
              </div>
              <ResumeBreath v-else-if="!game.realm" :game="game" :shown-letter="practiceResult.retreat?.letter?.id" :busy="ui.busy" @act="act" @review="openCultivationPane('practice')" @letter="openRetreatLetter" @practice="inspectField" />
              <ResumeRetreat v-else :game="game" :planned="plannedRetreatMonths" :long-limit="longRetreatLimit" :busy="ui.busy"
                @act="act" @review="openCultivationPane('practice')" @leave="leaveCultivation" />
              <p v-if="newFoundationLetter">洞府来信「{{newFoundationLetter.title}}」。打坐时可拆阅，继续闭关也会留着。</p>
            </PracticeOutcome>
            <aside v-show="!cultivationPane && !automaticRetreat && !practiceResult" class="cultivation-summary" aria-label="洞府当前目标">
              <BirthdayMoment v-if="birthdayPending && !practiceResult && !ui.running && !practice" :reduced="practicePlayback.reduced.value" @close="birthdayPending = false" />
              <h2>{{ currentScene.name }}</h2>
              <strong v-if="game.realm < 3">{{ realmStageLabel(game) }} · {{ game.realm === 0 ? game.qi : game.realm === 1 ? game.foundationJourney.cultivation : game.outerSea.cultivation }} 修行</strong>
              <strong v-else-if="game.nascentSoul.ability === 'done'">{{ realmStageLabel(game) }} · 婴元 {{ game.nascentJourney.growth.cultivation }} / {{ nascentCap(game.nascentJourney.growth.cultivation) }}</strong>
              <strong v-else>元婴初成 · 出关与定界</strong>
              <p>{{ nextGoal(game) }}</p>
              <button v-if="materialToRefine || earlyPractice" class="opening-outing" :disabled="ui.busy || ui.running || receiptExpanded" @click="inspectOuting">{{ materialToRefine ? "去山下炼化" + materialToRefine : earlyPractice }}</button>
              <button v-if="fieldInvitation" class="opening-outing" :disabled="ui.busy || receiptExpanded" @click="inspectField">{{ fieldInvitation }}</button>
              <button v-if="!game.realm && game.expedition.cleared === 2 && !game.qiJourney.cultivation.middle && game.qi < 120" class="opening-outing" :disabled="ui.busy || ui.running" @click="openCultivationPane('practice')">蒲团 · 小周天</button>
              <button v-if="opening && !game.realm && game.qi < 120 && game.journey.learning.book && game.expedition.cleared < 2 && ['road','skills','gear'].includes(opening.action)"
                class="opening-outing" :disabled="ui.busy || ui.running || receiptExpanded" @click="followOpening">{{ opening.label }}</button>
              <button v-if="game.realm >= 2 && !cultivationPane && !practiceResult && !automaticRetreat && !ui.running && !modal" :disabled="ui.busy || receiptExpanded" @click="shrine?.show()">
                {{ !game.treasures.ascendant ? '灵宝 · 砚池山影' : game.realm === 3 && game.treasures.ascendant.won.length === 1 ? '通天灵宝 · 天外梭门' : '御使灵宝' }}
              </button>
              <InnerSeal v-if="game.realm >= 2 && !cultivationPane && !practiceResult && !automaticRetreat && !ui.running && !modal"
                :game="game" :busy="ui.busy || receiptExpanded" @act="act" @sound="playSceneSound" />
              <ShadowPractice v-if="!cultivationPane && !practiceResult && !automaticRetreat && !ui.running && !modal" :game="game" :busy="ui.busy || receiptExpanded" @act="act" />
              <button v-if="game.injury" :disabled="ui.busy || ui.running" @click="activity = 'rest'; openCultivationPane('chores')">伤势 {{ game.injury }} · 查看调养</button>
            </aside>
            <button v-if="ui.running" class="cultivation-pause" @click="ui.running = false">暂停当前修行</button>
            <PanelFoldTransition :immediate="skipCultivationFold">
            <fieldset
              v-show="cultivationPane"
              :inert="!cultivationPane"
              class="cultivation-panel scene-controls"
              :class="{ 'opening-retreat-card': showOpeningRetreat, 'guide-card': displayedPane === 'notes' }"
              :disabled="
                !!game.social.arena.duel || !!game.foundationJourney.duel
              "
              aria-label="洞府修行"
            >
              <div class="cultivation-panel-heading"><h3>{{ {practice:'打坐修行',chores:'修行与杂务',prepare:'突破筹备',notes:'修行指引'}[displayedPane] }}</h3><PanelFoldButton aria-label="收起洞府操作" @click="closeCultivationPane()" /></div>
              <div ref="cultivationPanelBody" class="cultivation-panel-body">
              <RevisitScene v-if="displayedPane==='practice'" :game="game" :busy="ui.busy||ui.running" @act="act"/>
              <HiddenSite v-if="game.realm<3 && displayedPane==='practice'" inline :game="game" :busy="ui.busy||ui.running" @act="act" />
              <ResonanceVisit v-if="game.realm && displayedPane==='practice'" :game="game" :busy="ui.busy||ui.running" @act="act" />
              <TideLetter v-if="game.realm>=1 && displayedPane==='practice'" :game="game" :busy="ui.busy||ui.running" :maximum="plannedRetreatMonths" @act="act" />
              <FieldPractice ref="fieldPanel" v-if="game.fieldPractice && (displayedPane === 'practice' || (displayedPane === 'chores' && !showChoreDetails))" :plan="displayedPane === 'practice' ? plannedRetreatMonths ?? regularRetreat?.batchMonths : undefined" :game="game" :busy="ui.busy || ui.running" @act="act" />
              <div class="chores-main">
                <PracticeChoices v-show="displayedPane === 'chores' && !showChoreDetails" v-model="activity" :game="game" :disabled="ui.busy || ui.running" :plan="regularRetreat" />
                <InjuryImpact v-if="displayedPane === 'chores' && !showChoreDetails && game.injury" compact :game="game" :busy="ui.busy || ui.running" @act="act" />
              </div>
              <div v-if="openingRetreat" class="opening-retreat">
                <template v-if="showOpeningRetreat">
                  <p>第 {{ openingRetreat.visitMonth }} 月，陆迟会在渡口等你。到时自动出关。</p>
                  <button class="primary" :disabled="ui.busy || ui.running || !!actionError(game, 'cultivate')"
                    @click="act({ type: 'advance', activity: 'cultivate', months: openingRetreat.months })">
                    开始闭关 {{ formatLifeMonths(openingRetreat.months) }} · 预计修为 +{{ openingRetreat.gain }}
                  </button>
                  <small>出关年龄 {{ formatLifeMonths(openingRetreat.exitAge) }} · 余寿 {{ formatLifeMonths(openingRetreat.remaining) }}</small>
                  <p v-if="actionError(game, 'cultivate')" role="status">{{ actionError(game, 'cultivate') }}</p>
                </template>
                <button class="secondary" :aria-expanded="openingRetreatDetails" aria-controls="cultivation-pane-details"
                  @click="openingRetreatDetails = !openingRetreatDetails">
                  {{ openingRetreatDetails ? '收起完整修行安排' : '查看完整修行安排' }}
                </button>
              </div>
              <div v-show="displayedPane === 'notes'" class="cultivation-notes">
        <aside v-if="game.realm >= 2 && displayedPane === 'notes'" class="opening-guide">
          <div>
            <strong>眼下的方向</strong>
            <p>{{ currentGoal }}</p>
            <button :disabled="ui.busy || receiptExpanded" @click="openPanel('world')">查看山河地图</button>
          </div>
        </aside>
        <LearningChoices :game="game" :busy="ui.busy" @act="worldAct" />
        <FirstPractice :game="game" :busy="ui.busy" @forge="openRelicWorkshop('sword')" />
        <details
          v-if="horizon && game.realm < 2 && !ui.history && game.adventure.step === 'done' && game.journey.learning.book"
          class="opening-guide"
          aria-label="行旅目标"
        >
          <summary>这一程 · {{ horizon.stage }}</summary>
          <p>青玄界 · 听松山行旅</p>
          <p><strong>本篇终点：</strong>{{ horizon.chapter }}</p>
          <button
            :disabled="ui.busy || receiptExpanded"
            @click="openPanel('arena')"
          >
            可选志向 · 听松试剑榜
          </button>
          <small>十八岁后可登台；行路、救人与修行都不要求上榜。</small>
        </details>
        <aside
          v-if="opening && !ui.history && game.journey.learning.book"
          class="opening-guide"
          aria-label="初入仙途指引"
        >
          <div>
            <strong>{{ opening.title }}</strong>
            <p>{{ opening.body }}</p>
            <button
              :disabled="ui.busy || receiptExpanded"
              @click="followOpening"
            >
              {{ opening.label }}
            </button>
          </div>
        </aside>

              </div>
              <div v-show="displayedPane !== 'notes' && !showOpeningRetreat && (displayedPane !== 'chores' || showChoreDetails)" id="cultivation-pane-details">
              <div v-show="displayedPane !== 'chores'">
              <template v-if="displayedPane === 'prepare'">
              <div class="progress-label">
                <h2>
                  {{ game.realm === 3 ? "元婴修行" : game.realm === 2 ? realmStageLabel(game) + " · 外海道途" : game.realm ? "筑基已成 · 构筑与历练" : "炼气 → 筑基" }}
                </h2>
                <strong v-if="game.realm === 0"
                  >{{ game.qi }} / {{ MAX_QI }}</strong
                >
                <strong v-else-if="game.realm === 1"
                  >筑基修行 {{ game.foundationJourney.cultivation }} /
                  600</strong
                >
                <strong v-else-if="game.realm === 2">金丹修行 {{ game.outerSea.cultivation }} / {{goldenCap(game)}}</strong>
                <strong v-else-if="game.nascentSoul.ability === 'done'">{{ realmStageLabel(game) }} · 婴元 {{ game.nascentJourney.growth.cultivation }} / {{ nascentCap(game.nascentJourney.growth.cultivation) }}</strong>
              <strong v-else>元婴初成 · 出关与定界</strong>
              </div>
              <div v-if="game.realm === 0" class="qi-track">
                <i :style="{ width: (game.qi / MAX_QI) * 100 + '%' }"></i>
              </div>
              <div v-if="game.realm === 1" class="qi-track">
                <i
                  :style="{
                    width: game.foundationJourney.cultivation / 6 + '%',
                  }"
                ></i>
              </div>
              </template>
              <button
                v-if="game.realm === 1 && opening?.action === 'road'"
                :disabled="ui.busy || receiptExpanded"
                @click="followOpening"
              >
                {{ opening.label }}
              </button>
              <BreathRetreat :game="game" :busy="ui.busy || ui.running" :active="displayedPane === 'practice' && !showOpeningRetreat" @act="act">
                <CultivationPanel v-if="displayedPane === 'practice'" :game="game" :busy="ui.busy || ui.running"
                  :open-skills="game.journey.learning.book ? () => openPanel('skills') : undefined" @act="act" />
                <template #planner>
                  <CultivationOutlook
                    v-if="activity === 'cultivate'"
                    v-show="displayedPane === 'practice'"
                    compact
                    :game="game"
                    :months="3"
                    automatic
                    :busy="ui.busy || ui.running"
                    @inspect="riftScene?.show()"
                    @shore="inspectTide"
                    @contest="resumeFoundationJourney('contest')"
                    @standing="openPanel('sect')"
                    @plan="plannedRetreatMonths = $event"
                    @long-limit="longRetreatLimit = $event"
                    @act="cultivationOutlookAct"
                  />
                </template>
              </BreathRetreat>
              <details v-if="displayedPane === 'practice'" class="monthly-practice"><summary>查看当前目标</summary><p class="next-goal">{{ nextGoal(game) }}</p></details>
              </div>
              <InjuryImpact v-if="displayedPane === 'chores' && showChoreDetails" :game="game" :busy="ui.busy || ui.running" @act="act" />
              <p v-if="displayedPane === 'chores' && showChoreDetails" class="next-goal">{{ nextGoal(game) }}</p>
              <details v-show="showPracticeDuration" class="monthly-practice">
                <summary>自动行动说明</summary>
              <p class="fineprint">每 0.8 秒行动一个月。遇到要事、修为已满或离开洞府时暂停。吐纳不赚灵石，缺灵石可选{{ workName(game.realm) }}。</p>
              </details>
              <section v-if="game.realm === 0" v-show="displayedPane === 'prepare'" aria-label="突破与固本准备">
              <button v-if="materialToRefine || earlyPractice" :disabled="ui.busy || ui.running || receiptExpanded" @click="inspectOuting">{{ materialToRefine ? "去山下炼化" + materialToRefine : earlyPractice }}</button>
              <p class="next-goal">{{ breakthroughError(game) || '筑基条件已齐，可查看把握。' }}</p>
              <div class="preparations">
                <button
                  class="secondary"
                  :disabled="ui.busy || !!foundationPill?.error"
                  @click="prepare('refine')"
                >
                  炼筑基丹 · 六月温养后亲手掌火<small>{{
                    foundationPill?.error || `玉髓芝 1 株、${foundationPill?.cost}`
                  }}</small></button
                ><button
                  class="secondary"
                  :disabled="ui.busy || !!preparationError(game, 'retreat')"
                  @click="prepare('retreat')"
                >
                  闭关固本 · 六月<small>{{
                    preparationError(game, "retreat") ||
                    `灵石 −${foundationRetreat?.stones} / 根基 +${foundationRetreat?.foundationGain} / 修为 +${foundationRetreat?.qiGain}`
                  }}</small>
                </button>
              </div>
              <button
                class="break-button full"
                :disabled="ui.busy || game.realm >= 1 || game.qi < MAX_QI"
                @click="dialog = 'break'"
              >
                叩问天关 · 尝试筑基 <WoodenArrow />
              </button>
              <details v-if="game.foundationSetback && 'note' in game.foundationSetback" class="last-result">
                <summary>重读丹炉夹页</summary>
                <p>{{ game.foundationSetback.note }}</p>
              </details>
              <details>
                <summary>查看青石遗府与取药</summary>
                <FoundationJourney v-if="displayedPane === 'prepare'"
                  in-cultivation-room :game="game" :busy="ui.busy || ui.running"
                  @command="foundationCommand"
                />
              </details>
              </section>
              <section v-if="game.realm > 0" v-show="displayedPane === 'prepare'" aria-label="当前境界筹备">
                <button :disabled="ui.busy" @click="openPanel('gear')">准备丹药与灵器</button>
                <button :disabled="ui.busy" @click="openPanel('skills')">研修功法</button>
                <button v-for="route in breakthroughChapters" :key="route.id" :disabled="ui.busy" @click="visitPreparation(route.id)">{{route.label}}{{game.realm === 3 ? ' · 归山海路' : ''}}</button>
                <button :disabled="ui.busy" @click="leaveCultivation">前往{{ game.realm === 1 ? '筑基' : game.realm === 3 ? '元婴' : '外海' }}行旅</button>
              </section>
              <p v-if="displayedPane === 'prepare' && game.realm" class="next-goal">{{ nextGoal(game) }}</p>
              <details v-if="game.result" class="last-result"><summary>最近修行经过</summary><p>{{ game.result }}</p></details>
              </div>
              <LessonTrail v-if="game.realm===3 && displayedPane==='practice'" :game="game" :busy="ui.busy || ui.running" @act="cultivationOutlookAct" />
              <FoundationCrossroads v-if="game.realm===1 && (displayedPane === 'practice' || (displayedPane === 'chores' && !showChoreDetails))" :game="game" :busy="ui.busy || ui.running" @act="act" />
              <LineagePractice v-if="game.realm >= 2 && (displayedPane === 'practice' || (displayedPane === 'chores' && !showChoreDetails))" :game="game" :busy="ui.busy || ui.running" @act="act" @inspect="riftScene?.show()" />
              </div>
          <nav v-show="displayedPane === 'chores'" class="facility-actions" aria-label="山居设施">
            <button v-if="game.journey.branch !== 'none'" @click="openPanel('sect')">{{ game.realm >= 2 ? '师门与旧事' : '师门与委托' }}</button
            ><button @click="openPanel('gear')">丹药与法器准备</button
            ><button @click="openPanel('arena')">听松擂台</button
            ><button @click="openPanel('queue')">修行安排</button>
          </nav>
              <div v-show="showPracticeDuration" class="cultivation-panel-footer" role="group" aria-label="行动时长">
                <div class="action-selection">
                  <strong>已选 · {{ activity === 'cultivate' ? '吐纳' : activityName(game.realm,activity,practiceOutcomeNames[activity]) }}</strong>
                  <span>{{ activity === 'rest' ? '痊愈即停' : '遇要事提前停下' }}</span>
                  <button v-if="displayedPane === 'chores'" :aria-expanded="showChoreDetails"
                    @click="showChoreDetails = !showChoreDetails; cultivationPanelBody?.scrollTo(0, 0)">
                    {{ showChoreDetails ? '返回选择' : game.injury ? '伤势与说明' : '修行说明' }}
                  </button>
                </div>
                <div class="cultivation-actions">
                  <button
                    class="primary"
                    :disabled="
                      ui.busy || (!ui.running && !!actionError(game, activity))
                    "
                    @click="startAutomatic"
                  >
                    {{ ui.running ? "暂停" : "自动行动" }}<template v-if="!ui.running && displayedPane === 'practice' && !game.realm && !game.qiJourney.cultivation.middle && plannedRetreatMonths"> · {{ formatLifeMonths(plannedRetreatMonths) }}</template></button
                  ><button
                    class="secondary"
                    :disabled="
                      ui.busy || ui.running || !!actionError(game, activity)
                    "
                    @click="advance(1)"
                  >
                    行动一月</button
                  ><button
                    class="secondary"
                    :disabled="
                      ui.busy || ui.running || !!actionError(game, activity)
                    "
                    @click="advance(3)"
                  >
                    行动三月
                  </button>
                </div>
              </div>
            </fieldset>
            </PanelFoldTransition>
          </section>

        </template>
        <div
          v-if="ui.history"
          :class="{ 'desktop-scene history-room': ui.history }"
        >
          <SceneBackdrop
            v-if="ui.history"
            image="/scenes/moon-terrace.png"
            title="这段旅程的卷宗"
            eyebrow="灯下回望"
            body="摊开旧卷，走过的山路、赴过的约定与没说完的话，都还留在这里。"
            compact
          />
          <section class="timeline" :class="{ 'scene-controls': ui.history }">
            <LifeCard v-if="ui.history && game.status==='alive'" :game="game" />
            <div class="panel-heading">
              <h2>人生卷宗</h2>
              <span class="muted">{{
                ui.history ? "最近 180 条" : "近事三则"
              }}</span>
            </div>
            <article
              v-for="(entry, i) in game.log.slice(0, ui.history ? 180 : 3)"
              :key="i"
              :class="entry.kind"
            >
              <span class="timeline-dot"></span
              ><time>第 {{ entry.month }} 月</time>
              <p>{{ journalText(entry.text) }}</p>
            </article>
          </section>
        </div>
      </section>
    </main>
    <p v-else class="loading">正在展开绘卷……</p>
    <template v-if="game && !titleScreen && !volumeVisible">
      <aside class="quest-tracker">
        <button
          :aria-expanded="targetVisible"
          @click="targetVisible = !targetVisible"
        >
          当前目标 {{ targetVisible ? "−" : "+" }}
        </button>
        <p v-if="targetVisible">{{ currentGoal }}</p>
        <button v-if="targetVisible" @click="openPanel('journal')">
          行迹与见闻
        </button>
      </aside>
      <nav v-if="!sceneCombat" class="quick-dock" aria-label="场景快捷操作">
        <button v-if="hasCultivationKit(game)" class="dock-cultivation"
          :aria-pressed="!ui.history && view === 'cultivation'"
          @click="switchView('cultivation')">洞府修行</button>
        <div v-if="!ui.history && view === 'cultivation'" class="cultivation-objects" role="group" aria-label="洞府现场入口">
          <button v-if="game.social.arena.duel" @click="openPanel('arena')">返回听松擂台 · 继续交锋</button>
          <button :disabled="ui.busy || ui.running" :aria-pressed="cultivationPane === 'practice'" @click="openCultivationPane('practice')"><span class="object-place">蒲团 · </span>打坐修行</button>
          <button :aria-pressed="cultivationPane === 'chores'" @click="openCultivationPane('chores')"><span class="object-place">案几 · </span>修行与杂务</button>
          <button :aria-pressed="cultivationPane === 'prepare'" @click="openCultivationPane('prepare')"><span class="object-place">丹炉 · </span>突破筹备</button>
          <button :aria-pressed="cultivationPane === 'notes'" @click="openCultivationPane('notes')"><span class="object-place">灯下 · </span>修行指引</button>
          <button :disabled="ui.busy || receiptExpanded" @click="leaveCultivation"><span class="object-place">山门 · </span>{{ game.realm === 0 ? '炼气历练' : game.realm === 1 ? '筑基行旅' : game.realm === 3 ? '元婴行旅' : '外海行旅' }}</button>
        </div>
        <SceneShortcuts v-if="hasCultivationKit(game)" :grouped="wideScene" label="行装与功法" inline>
          <button @click="openPanel('inventory')">{{ game.itemGrowth.ring ? '储物戒' : '储物袋' }} <kbd>B</kbd></button>
          <button title="查看与更换主器（E）" @click="openPanel('equipment')">装备 <kbd>E</kbd></button>
          <button @click="openPanel('skills')">功法 <kbd>K</kbd></button>
        </SceneShortcuts>
        <button @click="openPanel('world')">地图 <kbd>M</kbd></button>
        <SceneShortcuts :grouped="wideScene" label="见闻与人物" inline>
          <button @click="openPanel('journal')" title="回看行程与往事（J）">见闻 <kbd>J</kbd></button>
          <button @click="openPanel('relationship')">人物关系</button>
          <button v-if="mayRevisit(game)" :disabled="ui.busy || ui.running" @click="act({type:'volume',action:'revisit',step:game.qiJourney.volume!.step})">循旧帖访故人</button>
        </SceneShortcuts>
        <QinStory v-if="game.realm>0 && game.social.gender==='male'" :game="game" :busy="ui.busy || ui.running || receiptExpanded" @act="act" @sound="playSceneSound" />
        <MountainCourt v-if="game.realm>=2 && game.social.gender==='male'" :game="game" :busy="ui.busy || ui.running || receiptExpanded" @act="act" @sound="playSceneSound" />
        <button v-if="!game.nascentJourney.ending.snapshot" @click="openPanel('correspondence')">{{ mailLabel }}</button>
        <button v-if="game.journey.branch !== 'none'" @click="openPanel('sect')">{{ game.realm >= 2 ? '师门与旧事' : '师门与委托' }}</button>
        <button v-else-if="caravanAvailable" @click="openPanel('caravan')">{{ game.realm >= 2 ? "故人旧事" : game.realm === 1 ? "青嶂委托" : "药队委托" }}</button>
      </nav>
    </template>
  </div>
  <div v-if="visibleBattleSettlement && ['story', 'panel'].includes(visibleBattleSettlement.field)" class="battle-settlement-layer">
    <BattleSettlement :receipt="visibleBattleSettlement.receipt" :next-label="visibleBattleSettlement.nextLabel" @continue="continueBattle" />
  </div>
  <div v-if="receipt && showingReceipt && globalTravelRoute?.domain !== 'service'" class="feedback-layer">
    <ActionFeedback
      :key="receiptSerial"
      :receipt="receipt"
      :continue-to-practice="view === 'story' && receipt.practiceHandoff"
      :continue-label="breakthroughHandoff === 'road' ? '出关 · 重返青嶂旧阵' : breakthroughHandoff === 'foundation' ? '出关 · 去行前居学御剑' : undefined"
      @sound="playReceiptSound" @stop-sound="stopSceneSound"
      expanded
      @equip="reviewReceiptEquipment"
      @wear="equipFirstRelic()"
      @prove="equipFirstRelic(true)"
      :journey-label="game && view === 'cultivation' && !game.pending && !game.social.scene && !receipt.returnTo
        ? ['去山道看历练','回筑基行旅','回外海行旅','回元婴行旅'][game.realm] : undefined"
      @trail="inspectAfterAdvancement"
      @close="closeReceipt"
      ><template #years>
        <YearsApart v-if="game && receipt.months >= 12 && (receipt.fieldOutcome || receipt.retreat || receipt.advancement)"
          :game="game" :months="receipt.months" />
      </template><template #combat
        ><CombatFeedbackView
          initial-playback
          v-if="game && combatFeedback"
          :game="game"
          :result="combatFeedback" /></template
    ></ActionFeedback>
  </div>
  <SceneArrival
    v-else-if="
      receipt?.scene &&
      !receiptExpanded &&
      !holdEarlyStoryReport &&
      receipt.scene.from !== receipt.scene.to &&
      !(receipt.scene.chapter === 'adventure' && game?.adventure.step === 'home') &&
      !modal &&
      !arrivalFinished
    "
    :key="receiptSerial"
    :from="receipt.scene.from"
    :to="receipt.scene.to"
    @finish="arrivalFinished = true"
  />
  <div v-else-if="receipt && !receiptExpanded && !receipt.scene && !modal && sceneCombat && !holdEarlyStoryReport" class="combat-receipt-entry">
    <button v-if="completedAfterBattle" @click="globalTravel.viewReturn">查看归途</button>
    <button @click="inspectReceipt" aria-label="查看本合结果与消耗">本合结果 · 查看明细</button>
  </div>
  <div v-else-if="!globalTravelRoute && !storyScenes?.travelMapOpen && !battleSettlement && !receiptExpanded && !receiptBattleFinishing && !modal && !holdEarlyStoryReport && (completedAfterBattle || (receipt && !receipt.marketBoard && !receipt.scene))" class="receipt-dock">
    <button v-if="completedAfterBattle" @click="globalTravel.viewReturn">查看归途</button>
    <ActionFeedback v-if="receipt"
      :key="receiptSerial"
      :receipt="receipt"
      @close="closeReceipt"
      @inspect="inspectReceipt"
    />
  </div>
  <div
    v-if="showPanelModal"
    class="overlay"
    :data-mood="heart ? eventMood : 'day'"
  >
    <section
      :key="dialog || (game ? activeEventId(game) || game.status : 'loading')"
      class="modal"
      :data-panel="dialog"
      :class="{
        'event-plane': !!event && !titleScreen && !systemOverlay,
        'story-dialog':
          !!event ||
          dialog === 'break' ||
          (game && ['complete', 'dead'].includes(game.status)),
      }"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
      :inert="visibleBattleSettlement?.field === 'panel'"
    >
      <SessionNotice v-if="notice" :message="notice" @dismiss="notice = ''" />
      <template
        v-if="
          dialog &&
          (titleScreen ||
            systemOverlay ||
            (!event && game?.status === 'alive') ||
            !game) &&
          panelTitles[dialog]
        "
      >
        <div class="panel-heading">
          <h2 id="modal-title" tabindex="-1">{{ dialog === 'world' && atlasMode === 'explore' ? '陆迟家书' : dialog === 'inventory' && game?.itemGrowth.ring ? '储物戒' : dialog === 'sect' && game && game.realm >= 2 ? '师门与旧事' : dialog === 'caravan' && game && game.realm ? (game.realm >= 2 ? '故人旧事' : '青嶂委托') : panelTitles[dialog] }}</h2>
          <button aria-label="关闭面板" :disabled="panelBattleFinishing || !!battleSettlement" @click="closePanel">✕</button>
        </div>
        <CharacterSheet v-if="dialog === 'character' && game"
          :game="game" :busy="ui.busy || ui.running" @act="act" @open="openPanel">
          <button v-if="game.archive" class="quiet" @click="download(game.archive, '-旧版原档')">导出旧版原档</button>
        </CharacterSheet>
        <RetreatWarning v-else-if="dialog === 'expiry' && expiry && game"
          :risks="expiry.risks" :months="expiry.months" :month="game.month"
          @letter="openRetreatLetter" @practice="inspectField" @cancel="closePanel" @proceed="expiry.continueAction()" />
        <CorrespondencePanel
          v-else-if="dialog === 'correspondence' && game" :initial-letter="openedLetter" :inbox="desk ?? undefined"
          :game="game" :busy="ui.busy || ui.running" @act="worldAct"
          @chapter="chapter => { storyEntry = chapter; resumeStory(); storyScenes?.choose(chapter); }"
          @caravan="visitCaravan"
          @navigate="destination => { if (destination === 'story') resumeStory(); else openPanel(destination); }"
        />
        <InventoryPanel
          v-else-if="dialog === 'inventory' && game"
          :initial-relic="inventoryRelic"
          :initial-proof="inventoryProof"
          @array="returnToArray"
          :initial-pouch="inventoryPouch"
          :initial-equipment="inventoryEquipment"
          @shrine="shrine?.show()"
          :receipt="receipt"
          :game="game"
          :busy="ui.busy"
          @act="worldAct"
          @forge="dialog = 'gear'"
          @breakthrough="dialog = 'break'"
        />
        <WorldPanel
          :preparation-selection="preparationSelection"
          @update:preparation-selection="setPreparationSelection"
          :combat-feedback="combatFeedback"
          @equipment="openPanel('skills')"
          @finishing="panelBattleFinishing = $event"
          v-else-if="worldTab && game"
          :key="worldTab"
          :initial-tab="worldTab"
          :initial-cart="cartBoard && worldTab === 'arena'"
          :initial-race="fieldBoard && worldTab === 'arena'"
          :atlas-mode="atlasMode"
          @update:atlas-mode="setAtlasMode"
          v-model:selected-place="selectedPlace"
          embedded
          :game="game"
          :receipt="receipt"
          :busy="ui.busy || receiptExpanded || !!battleSettlement"
          :running="ui.running"
          @act="worldAct"
          @run-queue="runQueue"
          @travel="travelFromMap"
          @family-dossier="showFamilyDossier" @foundation="resumeFoundationJourney"
          @resume-story="resumeStory"
        />
        <JournalPanel v-else-if="dialog === 'journal' && game" :game="game" :busy="ui.busy" :goal="game.realm >= 1 ? nextGoal(game) : currentGoal" @write="act({type:'personalNote', text:$event, place:journalPlace})" @act="act" @open="openPanel" />
        <div v-else-if="dialog === 'caravan' && game && caravanContact" class="desktop-scene">
          <p v-if="caravanContact.letter" class="notice">药队来信 · {{ caravanContact.speaker }}<br />{{ caravanContact.letter }}</p>
          <MentorCourt v-else :game="game" :speaker="caravanContact.speaker" :speech="caravanContact.speech" :salutation="caravanContact.salutation" />
          <RecognitionPanel :game="game" :busy="ui.busy || ui.running" @act="worldAct" @home="globalTravel.open" />
        </div>
        <SavePanel
          v-else-if="dialog === 'saves'"
          :game="game"
          :busy="ui.busy"
          @restore="restoreGame"
        />
        <template v-else-if="dialog === 'new' && game">
          <p>是否为「{{ game.name }}」第 {{ game.month }} 月的进度另存一份旅程备份？</p>
          <p>若不备份，点击「踏入仙途」后将覆盖当前进度。已有手动存档和备份不受影响。</p>
          <div class="system-options">
            <button class="primary" :disabled="ui.busy" @click="beginNew(true)">保留旧旅程，创建角色</button>
            <button :disabled="ui.busy" @click="beginNew(false)">不备份，创建角色</button>
            <button :disabled="ui.busy" @click="closePanel">取消</button>
          </div>
        </template>
        <template v-else-if="dialog === 'backup'"
          ><p>用于迁移设备或保留额外备份。日常进度由游戏自行保存。</p>
          <button :disabled="!game" @click="game && download(game)">
            导出备份</button
          ><button @click="fileInput?.click()">导入备份</button></template
        >
        <template v-else-if="dialog === 'settings'"
          ><DesktopDisplaySettings />
          <p id="reading-size-label">阅读字号</p>
          <div class="panel-tabs" role="group" aria-labelledby="reading-size-label">
            <button :aria-pressed="!largeReading" @click="setTextSize(false)">标准</button>
            <button :aria-pressed="largeReading" @click="setTextSize(true)">大字</button>
          </div>
          <p v-if="readingNotice" role="status">{{ readingNotice }}</p>
          <BattleHelp :enabled="trainingEnabled" :eligible="trainingEligible" :playing="!!game" :notice="trainingNotice" @toggle="toggleTraining"/>
          <DialogueSettings />
          <p>行动回执的演出可按 Esc 跳过。减少动态效果跟随系统设置。</p>
          <h3>山间声音</h3>
          <template v-if="localMusicEnabled">
            <p>场景配乐 · {{ musicTitle }}</p>
            <p role="status">
              {{
                !soundPrefs.enabled ? "声音已关闭"
                  : musicVolume === 0 ? "剧情配乐已静音"
                  : musicPlaying ? "正在播放 · " + musicPlaying
                  : "音乐尚未播放"
              }}
            </p>
            <label class="sound-volume"
              >剧情配乐 {{ Math.round(musicVolume * 100) }}%
              <input
                type="range"
                min="0"
                max="1"
                step="0.05"
                v-model.number="musicVolume"
                @input="storeMusicVolume"
              />
            </label>
            <p>对话时配乐自动压低，离开对话后恢复。</p>
            <p v-if="musicNotice" role="status">{{ musicNotice }}</p>
          </template>
          <button :aria-pressed="soundPrefs.enabled" @click="toggleSound">
            {{ soundPrefs.enabled ? "静音" : "开启声音" }}
          </button>
          <label class="sound-volume"
            >环境声 {{ Math.round(soundPrefs.ambience * 100) }}%
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              v-model.number="soundPrefs.ambience"
              @input="storeSound"
            />
          </label>
          <label class="sound-volume"
            >行动音效 {{ Math.round(soundPrefs.effects * 100) }}%
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              v-model.number="soundPrefs.effects"
              @input="storeSound"
            />
          </label>
          <p>
            声音默认关闭，开启后记住偏好。切到后台时暂停；所有线索都有文字提示。
          </p>
          <p v-if="soundPreferenceNotice" role="status">{{ soundPreferenceNotice }}</p>
          <p v-if="soundNotice" role="status">{{ soundNotice }}</p></template
        >
        <GameHelp v-else-if="dialog === 'help'" :game="game" />
        <div v-else-if="dialog === 'quit'" class="system-options">
          <p>退出将关闭《青玄行记》。<template v-if="!titleScreen">返回开始界面后，可选择「继续游戏」回到当前进度。</template></p>
          <button @click="closePanel">取消</button>
          <button v-if="!titleScreen" :disabled="ui.busy" @click="returnToTitle">返回开始界面</button>
          <button class="quit-desktop" :disabled="ui.busy" @click="quitGame">确认退出到桌面</button>
        </div>
        <div v-else class="system-options">
          <p>{{ playableScope }}</p>
          <small>版本 {{ build.version }} · {{ build.id }}</small>
          <button @click="closePanel">
            {{ creating ? "返回创建角色" : titleScreen ? "关闭菜单" : "返回游戏" }}
          </button>
          <button v-if="!titleScreen" :disabled="ui.busy" @click="returnToTitle">返回开始界面</button>
          <button v-if="game" @click="dialog = 'saves'">
            保存游戏 / 读取进度</button
          ><button v-else @click="dialog = 'saves'">读取进度</button
          ><button @click="dialog = 'settings'">画面与声音 · 战斗帮助</button
          ><button @click="dialog = 'help'">修行要略</button
          ><button @click="dialog = 'backup'">备份与迁移</button>
          <button v-if="desktopGame" class="quit-desktop" :disabled="ui.busy" @click="dialog = 'quit'">退出到桌面</button>
        </div>
      </template>
      <template v-else-if="event && game && !titleScreen">
        <CultivationScene v-if="game.pending?.kind === 'relic' && !game.qiJourney.cultivation.relic"
          :game="game" :busy="ui.busy" heading-id="modal-title" @act="act" />
        <EventScene v-else
          :image="eventScene || '/scenes/mist-path.jpg'"
          :letter-visit="!!game.pending && ['meeting', 'letter', 'visit'].includes(game.pending.kind)"
          :readable-portrait="!!game.pending && ['meeting', 'letter', 'visit', 'crossing', 'relic'].includes(game.pending.kind)"
          :title="event.title"
          :body="event.body"
          :portrait="soloRelic ? null : (heart?.portrait ?? npc?.portrait)"
          :speaker="currentEventSpeech?.speaker"
          :speech-turns="currentEventSpeech?.lines"
        >
          <template v-if="eventChoices.exit.length" #exit>
            <EventChoices :options="eventChoices.exit" :busy="ui.busy" @choose="chooseEventOption" />
          </template>
          <EventChoices :options="eventChoices.options" :busy="ui.busy" @choose="chooseEventOption" />
        </EventScene></template
      >
      <template v-else-if="game?.status === 'legacy'"
        ><h2 id="modal-title" tabindex="-1">旧卷珍藏，新篇启程</h2>
        <p class="event-body">{{ game.result }}</p>
        <p>
          旧卷：{{ game.archive?.name }} · 止步于{{ ["炼气", "筑基", "金丹", "元婴", "化神", "飞升"][game.archive?.realm ?? 0] ?? "旧境" }}
        </p>
        <button
          class="secondary full"
          @click="download(game.archive, '-旧版原档')"
        >
          导出完整旧版原档</button
        ><button
          class="primary full"
          :disabled="ui.busy"
          @click="act({ type: 'beginChapter', path: origin, aptitude })"
        >
          保留旧档，以十四岁重新开篇（明心善悟）
        </button></template
      >
      <template v-else-if="game && ['complete', 'dead'].includes(game.status)">
        <DeathScene v-if="game.status === 'dead'" :game="game" />
        <SealedEndingScene v-else-if="sealedEnding" :key="game.seed" :game="game" :animate="freshSeal === game" @presented="freshSeal=null" />
        <SceneBackdrop v-else
          :image="
            game.status === 'complete'
              ? '/scenes/cloud-frontier.jpg'
              : '/scenes/moon-terrace.png'
          "
          :title="game.status === 'complete' ? '筑基篇完成' : '灯尽，前缘未尽'"
          eyebrow="修行履历 · 此篇落笔"
          :body="game.result"
          heading-id="modal-title"
          compact
        />
        <section class="scene-controls" aria-label="修行履历与旅程操作区">
          <div class="ending-actions">
          <button class="primary full" :disabled="ui.busy" @click="openPanel('new')">
            另启新程 · 新建角色
          </button>
          <button :disabled="ui.busy" @click="openPanel('saves')">
            读取存档
          </button>
          <button class="quiet full" @click="download(game)">
            导出旅程存档
          </button>
          </div>
          <div v-if="game.status === 'dead' || sealedEnding" class="ending-sound">
            <button :aria-pressed="soundPrefs.enabled" @click="toggleSound">{{ soundPrefs.enabled ? '关闭终章声音' : '开启终章声音' }}</button>
            <small role="status">{{ musicPlaying ? '正在播放 · ' + musicPlaying : soundPrefs.enabled ? '配乐待播放' : '终章声音已关闭' }}</small>
            <small v-if="musicNotice || soundNotice" role="status">{{ musicNotice || soundNotice }}</small>
          </div>
          <details v-if="sealedEnding" class="life-review"><summary>回看完整修行履历</summary><LifeReview :game="game" /></details>
          <LifeReview v-else :game="game" />
          <p v-if="!sealedEnding" class="muted">
            {{
              game.status === "complete"
                ? "本卷告一段落。你的修为、关系和行旅记录都在，可以继续探索。"
                : "这段人生已经结束。可以读取此前存档，或新建独立角色；新的角色不继承此生修为与关系。"
            }}
          </p>
          <button
            v-if="!sealedEnding && game.status === 'complete' && game.age < game.limit"
            class="primary full"
            :disabled="ui.busy"
            @click="act({ type: 'continue' })"
          >
            继续修行 · 追寻山外故事
          </button>
          <details class="life-review">
            <summary>回看修行卷宗</summary>
            <p v-for="(entry, i) in game.log" :key="i">
              第 {{ entry.month }} 月 · {{ journalText(entry.text) }}
            </p>
          </details>

        </section></template
      >
      <template v-else-if="dialog === 'break' && game">
        <SceneBackdrop
          image="/scenes/moon-terrace.png"
          title="炼气 → 筑基"
          eyebrow="屏息 · 叩问天关"
          body="风声仿佛停在洞府之外。你将一路积累的灵气收束于丹田，丹药与修为备齐之后，便可叩关；是否再打磨根基，由你决定。"
          heading-id="modal-title"
          compact
        />
        <section class="scene-controls breakthrough-controls" aria-label="突破操作区">
          <h3 class="controls-heading">确认丹药与突破风险</h3>
          <p v-if="game.expedition.accepted && game.expedition.cleared === 2">
            {{ expeditionGoal(game) }}
          </p>
          <p v-else class="muted">
            筑基后开放功法通达与灵器精炼，可继续已有的行路与探索。
          </p>
          <FoundationOdds v-if="details" :odds="details" :pills="game.pills" />
          <details><summary>查看筑基筹备与补丹</summary>
          <FoundationJourney
            :game="game"
            :busy="ui.busy || ui.running"
            @command="foundationCommand"
          />
          </details>
          <PreparationValues v-if="details" :game="game" :maximum="details.maximum" />
          <GrowthPreview :game="game" :request="{ kind: 'break' }" compact />
          <p class="warning-text">
            本次突破耗时一月，剩余寿元
            {{
              formatLifeMonths(remainingLifeMonths(game))
            }}；若当月寿尽，将先结束人生，不能靠突破延寿。成功增加一百年寿元上限。{{
              game.ward
                ? "护脉丹纹生效：首次失败保留九成修为、不减寿，随后消耗；伤势仍 +2。"
                : "失败保留七成修为、伤势 +2、寿元上限 −1 年。"
            }}可养伤、炼丹、固本后再试。
          </p>
          <p v-if="breakthroughError(game)" class="warning-text">
            {{ breakthroughError(game) }}
          </p>
          <button
            class="primary full"
            :disabled="ui.busy || !!breakthroughError(game)"
            @click="commitBreak"
          >
            凝神，开始三段行功</button
          ><button class="quiet full" :disabled="ui.busy" @click="dialog = ''">
            尚需准备
          </button>
        </section></template
      >
      <template v-else-if="dialog === 'retreat' && game"
        ><h2 id="modal-title" tabindex="-1">这次闭关将错过约期</h2>
        <p class="event-body">
          闭关六个月无法中途出关。陆迟会独行，同行与护法机会将失去；之后仍可独自重返遗府取丹。确定仍要闭关吗？
        </p>
        <p class="event-body">
          若想守约，先取消闭关，再用劳作或凝神推进到第 {{ game.story.deadline }} 月。寻常行事遇上赴约之期，自会停下。
        </p>
        <button
          class="primary full"
          :disabled="ui.busy"
          @click="
            async () => {
              if (await act({ type: 'prepare', kind: 'retreat' })) dialog = '';
            }
          "
        >
          仍然闭关，接受失约</button
        ><button class="quiet full" @click="dialog = ''">
          暂不闭关 · 保留约定
        </button></template
      >
      <template v-else-if="dialog === 'npc' && game && npc">
        <div class="panel-heading">
          <h2 id="modal-title" tabindex="-1">陆迟 · 人物档案</h2>
          <button @click="closePanel">{{ dossierFromFamilySearch ? '返回陆家灯下' : '合上档案' }}</button>
        </div>
        <img class="dossier-art" :src="npc.portrait" alt="陆迟人物立绘" />
        <p class="npc-quote">{{ npc.quote }}</p>
        <p class="eyebrow">{{ npc.whereabouts }}</p>
        <p class="event-body">{{ npc.known }}</p>
        <h3>与你的往事</h3>
        <p>{{ npc.history }}</p>
        <p v-if="game.memories.confided">
          你听他说起家人与那盏灯。他终于把心事告诉了你。
        </p>
        <p v-if="game.memories.support !== 'none'">
          风雪回访：{{
            {
              herbs: "他为你带来炼丹的灵草。",
              heal: "他为你温养经脉，稳固根基。",
              lesson: "你们共读残诀，彼此印证。",
            }[game.memories.support as "herbs" | "heal" | "lesson"]
          }}
        </p>
        <p v-if="game.memories.crossing !== 'none'">
          青石遗府，你们曾共同穿过石阵。
        </p>
      </template>
    </section>
  </div>
</template>


<style scoped>
.journey:has(.auction-world) > .auction-return { display: none; }
.breakthrough-controls summary{cursor:pointer;line-height:1.6}.breakthrough-controls>button{display:block;width:100%;margin-top:10px;line-height:1.5}
@media (min-width: 1000px) {
  .modal[data-panel="break"] {
    display: grid;
    grid-template-columns: 29% minmax(0, 1fr);
    width: min(1160px, 96vw);
    max-height: calc(100dvh - 40px);
    padding: 18px;
  }
  .modal[data-panel="break"] > .notice { grid-column: 1 / -1; }
  .breakthrough-controls {
    display: grid;
    grid-template-columns: 2fr 1fr;
    column-gap: 12px;
  }
  .breakthrough-controls > :not(button) { grid-column: 1 / -1; }
  .breakthrough-controls > :is(.warning-text, .muted) { font-size: 14px; }
  .breakthrough-controls > .warning-text { margin: 8px 0 12px; }
  .modal .breakthrough-controls > button { margin: 0; font-size: 15px; }
}
</style>

<style scoped>
.battle-settlement-layer { position:fixed; inset:0 0 24px; z-index:35; pointer-events:none; }
</style>

<style scoped>
.thunder-film{position:fixed;inset:0;z-index:1000;background:#111d2b}
.thunder-film button{position:absolute;bottom:5%;right:4%;color:white;background:#12252ce0}
</style>
