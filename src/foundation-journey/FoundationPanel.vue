<script setup lang="ts">
import { pendingImprint } from "../combat/game";
import { teachingPost } from "../recognition/mentors";
import {useSceneScore} from "../presentation/scene-score";
import {yuArchive} from "../timeline/cultivators";
import FieldPrize from "../scene2d/combat/FieldPrize.vue";
import { encounter, isQiChoice, type Choice } from "../turning-point/encounter";
import RivalField from "../field-signs/RivalField.vue";
import { autoBattleContext } from "../scene2d/combat/auto-battle";
import SeasonAir from "../world-revisits/SeasonAir.vue";
import ProofChoice from "../proof-chronicle/ProofChoice.vue";
import { vowRecoilText } from "../proof-chronicle/content";
import { hasFact, vowRecoil } from "../proof-chronicle/rules";
import { readFerryPlace, writeFerryPlace, type FerryPlace } from "../scene2d/story-preference";
import { useFoundationBattleField } from "./battle-presentation";
import WellTrialLight from "./WellTrialLight.vue";
import { useBattleSettlement } from "../scene2d/combat/battle-settlement";
import SpiritOrderPicker from "../scene2d/combat/SpiritOrderPicker.vue";
import type {SpiritOrder} from "../combat";
import { rescueCampWitness } from "./rescue-camp";
import RescueSignal from "./RescueSignal.vue";
import { recordedRescueLine } from "./rescue-line";
import { foundationSetback } from "./setback-feedback";
import SetbackFeedback from "./SetbackFeedback.vue";
import { monthlyWorkIncome } from "../preparation-rates";
import { scoutReturn, type ScoutGesture } from "./scout-return";
import CoreBench from "./CoreBench.vue";
import QiPeoplePanel from '../qi-journey/QiPeoplePanel.vue';
import {oldFriendAt, shopKeeper, shopPassedOn} from '../qi-journey/people';
import { sideClosure } from './side-closure';
import { innMedicineNote, innScene, innSnowNote, innWaymarkX } from "./inn-scene";
import { backflowAction, canReadBackflow, frontierAnchor } from "./frontier-anchor";
import { estateWitness, isEstateCaseAction } from "./estate-accounts";
import EstateLift from "./EstateLift.vue";
import OriginRoadEcho from "./OriginRoadEcho.vue";
import { originEncounter } from "./origin-encounter";
import RootBasket from "./RootBasket.vue";
import { estateLift } from "./estate-lift";
import EstateShift from "./EstateShift.vue";
import EstateOldAccounts from "./EstateOldAccounts.vue";
import SpringAppointmentNotice from "./SpringAppointmentNotice.vue";
import { springAppointments } from "./spring-appointments";
import BoardGiftSlip from "./BoardGiftSlip.vue";
import FerryPassageRecord from "./FerryPassageRecord.vue";
import FerryRoadChoices from "./FerryRoadChoices.vue";
import ArrivalFieldClue from "./ArrivalFieldClue.vue";
import { arrivalField, frontierStoneArea } from "./arrival-field";
import SideClosure from './SideClosure.vue';
import { actionReceipt, type ActionReceipt } from '../action-feedback';
import { retreatWindow } from "./sword-pursuit";
import { foundationArts, foundationArtTell } from "./combat-arts";
import SnowPracticeFeedback from "./SnowPracticeFeedback.vue";
import SnowFieldNotes from "./SnowFieldNotes.vue";
import { quietVisit } from "./quiet-visit";
import QuietVisit from "./QuietVisit.vue";
import SnowSupplyPanel from "../estate-life/SnowSupplyPanel.vue";
import EstateLifePanel from "../estate-life/EstateLifePanel.vue";
import { apprenticeOrder } from "../estate-life/apprentice-order";
import { revisitLocation } from "../world-revisits/rules";
import { movePurpose } from "../player-guidance";
import {revisitView} from "../world-revisits/projection";
import EstateHands from "../world-revisits/EstateHands.vue";
import { estateWork } from "../world-revisits/estate-work";
import { estateGeneration } from "../world-revisits/seasons";
import RevisitPanel from "../world-revisits/RevisitPanel.vue";
import AuctionScene from "../auction/AuctionScene.vue";
import { auctionLocationError } from "../auction";
const auctionOpen = ref(false);
import {foundationSpeakerFoot, frontierBoatmanFoot} from "../scene2d/actor-anchors";
import { knowsInland } from "../wayfaring/discovery";
import LettersScene from "../ties/LettersScene.vue";
import {eligible,unbound} from "../ties/record";
import MoonScene from "./moon/MoonScene.vue";
import { poolHere, rivalMonths } from "./moon/record";
import { names as moonNames } from "./moon/story";
import CliffScene from "./tide-cliff/CliffScene.vue";
import { cliffPlace, cliffLabel } from "./tide-cliff/rules";
import CacheScene from "../item-growth/CacheScene.vue";
import { cacheSite } from "../item-growth/rules";
import StoneCasket from "../item-growth/StoneCasket.vue";
const cacheOpen = ref(false);
import SpiritScene from "../spirit/SpiritScene.vue";
import { spiritSite } from "../spirit/rules";
const spiritOpen = ref(false);
import InnRoadSigns from "./InnRoadSigns.vue";
import { innRoad } from "./inn-roads";
import TravelMap from "../wayfaring/TravelMap.vue";
import SwordFlightLesson from "../wayfaring/SwordFlightLesson.vue";
import { firstFoundationJourney } from "./first-journey";
import { preferredTravelMode, travelQuote, travelLocation, studyError } from "../wayfaring/rules";
import { foundationApproachPoint, wellSideFoot } from "./scene-approach";
import PaintedSceneTargets from "../scene2d/PaintedSceneTargets.vue";
import FoundationWorld from "./FoundationWorld.vue";
import FieldWritingTable from "../scene2d/FieldWritingTable.vue";
import SecretPactPanel from "../secret-pact/SecretPactPanel.vue";
import { foundationCap, foundationBlock } from "./growth-state";
import { formationPreparation } from "../golden-core/preparation";
import CombatField from "../scene2d/combat/CombatField.vue";
import CombatBar from "../scene2d/combat/CombatBar.vue";
import { splitExchangeReport } from "../scene2d/combat/exchange-report";
import type { Move } from "../expedition/content";
import { heroArt, sceneSpeakerArt } from "../presentation/art";
import { computed, ref, watch, nextTick, onBeforeUnmount } from "vue";
import NarrativeStage from "../scene2d/NarrativeStage.vue";
import { pactView } from "../secret-pact/view";
import { boatmanSpeech, boatmanNote, hasFreightPapers } from '../secret-pact/foreign-ledger';
import { pactQuote } from '../secret-pact/rules';
import { foundationStoryObjects } from "./local-story";
import { foundationCompanionPresent } from "./scene-performance";
import FerryEvidence from "./FerryEvidence.vue";
import { ferryKin } from "./ferry-inquiry";
import SnowGatePapers from "./SnowGatePapers.vue";
import SnowGateRecords from "./SnowGateRecords.vue";
import { snowWitnesses } from "./snow-witnesses";
import { snowHands, snowHandedOver, snowClosureArt, type SnowPull } from "./snow-reunion";
import SnowPouch from "./SnowPouch.vue";
import { foundationActionObject } from "./scene-objects";
import CombatFeedbackView from "./CombatFeedback.vue";
import type { CombatFeedback } from "./feedback";
import { opponentRealmName } from "../realm-pressure";
import type { State, Intent } from "../world";
import type { JourneyAction } from "./state";
import type { SoundCue } from "../sound-cues";
import { challenges, destinations, guestBouts, isGuestBout } from "./content";
import { moves } from "../expedition/content";
import {
  foundationTurn,
  foundationDefeatInjury,
  foundationPower,
  foundationBattleReadiness,
} from "./combat";
import {
  journeyActionError,
  foundationGoal,
  cultivationStage,
} from "./progression";
import { foundationBoard, journeyOptions, journeyPresentation } from "./view";
import { readingLead } from "../reading";
import JourneyResult from "./JourneyResult.vue";
import PeerChallenge from "./PeerChallenge.vue";
import { peerLetters, peerWon, earnedLaurel, type Peer } from "./peer-invitations";
import ZhouSparring from "./ZhouSparring.vue";
import { canSparWithZhou, zhouLossRound } from "./zhou-sparring";
import { homecoming } from "./aftermath";
import { journeyPreparation } from "./preparation";
import { formatLifeMonths } from "../progression";
import FrontierCurrent from "./FrontierCurrent.vue";
import { frontierSurge } from "./frontier-current";
import { exposedLine } from "./field-turn";
import { foundationBattleCue, foundationBattleHint, foundationMoveSetup } from "./battle-cues";
import { lineHeldAtWell, wellEntryClue, wellOpening } from "./well-entry";
import CultivationOutlook from "../CultivationOutlook.vue";
import { canPlanFoundationMiddle } from "./middle-retreat";
const props = withDefaults(
  defineProps<{
    game: State;
    arrivalFrom?: State["foundationJourney"]["location"];
    combatFeedback?: CombatFeedback | null;
    busy: boolean;
    mode?: "journey" | "board" | "relationship";
  }>(),
  { mode: "journey" },
);
watch(() => props.game.treasures.auction?.venue === 'foundation' && props.game.treasures.auction.entered && !props.game.treasures.auction.closed, entered => { if(entered)auctionOpen.value=true; }, {immediate:true});
const emit = defineEmits<{ act: [intent: Intent]; equipment: []; road: []; finishing: [active: boolean]; sound: [cue: SoundCue]; stopSound: [cue: SoundCue] }>();
watch(() => cacheSite(props.game), available => { if(!available) cacheOpen.value = false; });
watch(() => props.game.itemGrowth.trial, trial => { if(trial) cacheOpen.value = true; }, {immediate:true});
watch(() => props.game.spirit.trial, trial => { if(trial?.source === "well") spiritOpen.value = true; }, {immediate:true});
const preparation = computed(() =>
  journeyPreparation(props.game, props.mode === "board"),
);
const middlePreparation = computed(() => props.mode === "journey" && canPlanFoundationMiddle(props.game));
const ending = computed(() => homecoming(props.game));
const formation = computed(() => props.game.realm === 1 && props.game.foundationJourney.cultivation === 600
  ? formationPreparation(props.game) : "");
const q = computed(() => props.game.foundationJourney);
import { provideBattleTempo } from "../scene2d/combat/battle-tempo";
import { expectedMove } from "./tactics";
const tempo = provideBattleTempo();
const spiritOrder=ref<SpiritOrder>("rest");
watch(()=>q.value.duel?.turn,()=>spiritOrder.value="rest");
const opportunity = computed(() => encounter(props.game));
function decide(id: Choice) { if (!isQiChoice(id)) act({ kind: "pactChoice", choice: id }); }
const autoBattle = computed(() => {
  const duel = q.value.duel;
  if (!duel) return;
  const context = autoBattleContext(props.game, 'foundation-' + duel.id, duel.effect, expectedMove(props.game) === 'guard');
  if (!context || !duel.spirit || spiritOrder.value === "rest") return context;
  return { ...context, pauseReason: "已选神念副令，请手动出招，或改为留念后再开启自动斗法。" };
});
const foundationReport = computed(() => q.value.duel?.turn ? splitExchangeReport(q.value.last, `第 ${q.value.duel.turn} 合：`) : null);
const board = computed(() => foundationBoard(props.game));
const boardReward = computed(
  () =>
    q.value.board.last.split("。").find((line) => line.includes("首胜灵石")) ||
    "",
);
const options = computed(() =>
  journeyOptions(
    props.game,
    props.mode === "relationship" ? "relationship" : "journey",
  ),
);
const battlePreparation = computed(() =>
  q.value.duel ? foundationBattleReadiness(props.game, q.value.duel.id) : null,
);
const foe = computed(() => (q.value.duel ? challenges[q.value.duel.id] : null));
function turnDetails(turn: ReturnType<typeof foundationTurn>, purpose: string, setup = "") {
  if (!turn) return { detail: purpose, preview: "" };
  const { damage, incoming, herbs, healing, battle, outcome } = turn;
  const cost = [herbs ? `耗草 ${herbs}` : "", healing ? `回气 ${healing}` : ""].filter(Boolean).join(" · ");
  const warning = outcome !== "loss" ? "" : battle.hp <= 0
    ? "此招承伤会耗尽气势，回春也来不及。"
    : "打满十二合仍未取胜，须败退。";
  const finish = outcome === "win" ? "抢先制胜，对手来不及还手。" : "";
  return {
    detail: [finish || (warning ? "" : purpose), cost].filter(Boolean).join(" · "),
    warning,
    preview: [`伤敌 ${damage} / 承伤 ${incoming}`, cost, warning || finish || setup].filter(Boolean).join(" · "),
  };
}
const moveOptions = computed(() => Object.entries(moves).map(([id, label]) => {
  const move = id as Move;
  const turn = foundationTurn(props.game, move, undefined, spiritOrder.value);
  return {
    id, label, note: turn?.exchange.note, forecast: turn ?? undefined,
    disabled: !!journeyActionError(props.game, { kind: "move", move }),
    ...turnDetails(turn, turn?.herbs || turn?.healing ? "" : movePurpose[move]!, foundationMoveSetup(props.game, move)),
  };
}));
const artOptions = computed(() => foundationArts(props.game));
const fieldOptions = computed(() => [...moveOptions.value, ...artOptions.value.map(a => {
  const turn = a.error ? null : foundationTurn(props.game, a.move, a.id, spiritOrder.value);
  const info = turnDetails(turn, a.error || a.hint);
  const imprint = turn && pendingImprint(props.game,q.value.duel,a.move,a.id);
  if (imprint) info.detail = "破招可接" + imprint + " · " + info.detail;
  return {
    id: a.id, category: "art" as const, label: a.name, disabled: !!a.error, forecast: turn ?? undefined, ...info,
    preview: turn ? [info.preview, turn.outcome === "ongoing" ? turn.exchange.note : a.hint].filter(Boolean).join(" · ") : a.error,
  };
})]);
function fieldMove(id:string){
  const art = artOptions.value.find(a => a.id === id);
  if(art) act({kind:'move',move:art.move,art:art.id,...(q.value.duel?.spirit?{order:spiritOrder.value}:{})});
  else if(['guard','strike','discern'].includes(id))act({kind:'move',move:id as Move,...(q.value.duel?.spirit?{order:spiritOrder.value}:{})});
}
const setback = computed(() => props.mode === 'journey' ? foundationSetback(props.game) : undefined);
const presentation = computed(() => {
  const base=journeyPresentation(props.game, props.mode === "relationship");
  return setback.value ? {...base, body:setback.value.scene, speaker:setback.value.speaker, speech:setback.value.speech, portrait:sceneSpeakerArt[setback.value.speaker]} : base;
});
const active = ref("");
const snowPull = ref<SnowPull>();
watch(active, () => { snowPull.value = undefined; });
const lettersOpen=ref(false);
const moonOpen = ref(false);
const moonSite = computed(() => props.mode === "journey" && poolHere(props.game));
const moonLabel = computed(() => {
  const m = q.value.moon;
  if (!m) return "沉月台 · 苏婉宁留了绳";
  if (m.prize) return "沉月台 · 重温" + moonNames[m.prize];
  if (m.wonAt !== undefined) return "沉月台 · 水下藏珍";
  const left = m.sent + rivalMonths - props.game.month;
  return left > 0 ? "沉月台 · 距头船抵达 " + left + " 月" : "沉月台 · 白莲未谢";
});
watch(moonSite, site => { if (!site) moonOpen.value = false; });
watch(() => q.value.duel?.id, (id, prev) => {
  if (prev === "moon" && !id && moonSite.value) moonOpen.value = true;
});
const cliffOpen = ref(false);
const cliffSite = computed(() => props.mode === "journey" && cliffPlace(props.game));
watch(cliffSite, (site, before) => {
  if (!site) cliffOpen.value = false;
  else if (!before && (site === "window" || site === "flood")) cliffOpen.value = true;
});
watch(() => q.value.rescue, (step, prev) => {
  if (prev === 2 && step === 3 && cliffSite.value === "trace" && !q.value.cliff?.entry)
    cliffOpen.value = true;
});
const foundationScene = ref<HTMLElement>();
watch(() => q.value.heroine.purpose, (purpose, before) => {
  if (before === 'none' && purpose !== 'none' && active.value === 'encounter' &&
      q.value.location === 'ferry' && document.activeElement === document.body) {
    foundationScene.value?.querySelector<HTMLButtonElement>('[data-descend-well]')?.focus({ preventScroll: true });
  }
}, { flush: 'post' });
const frontierStone = computed(() => props.mode === "journey" && q.value.location === "frontier" && props.game.secretPact.site === "away" && !q.value.duel ? frontierAnchor(q.value) : undefined);
const atFerry = computed(() => props.mode === "journey" && q.value.location === "ferry" && props.game.secretPact.site === "away" && !q.value.duel);
const canEnterWellRoom = computed(() => atFerry.value && q.value.ferry >= 2);
const ferryPlace = ref(readFerryPlace(props.game, localStorage));
const inWellRoom = computed(() => canEnterWellRoom.value &&
  (ferryPlace.value === "well" || (!ferryPlace.value && q.value.ferry === 2)));
const atFerryShore = computed(() => atFerry.value && !inWellRoom.value && props.game.realm === 1);
const confirmingGate = ref(false);
watch([active, () => props.game], () => { confirmingGate.value = false; });
const freshFerryBreak = ref<{ recoil: string }>();
watch(() => props.game, (after, before) => {
  freshFerryBreak.value = undefined;
  if (!atFerryShore.value || before.foundationJourney.location !== "ferry" ||
      before.foundationJourney.ferryOutcome !== "none" || after.foundationJourney.ferryOutcome !== "break") return;
  const recoiled = !hasFact(before, "ferryBreak") && hasFact(after, "ferryBreak") && vowRecoil(before, "ferryBreak");
  freshFerryBreak.value = { recoil: recoiled ? vowRecoilText(after.injury > before.injury) : "" };
});
const atWellEntrance = computed(() => atFerryShore.value && q.value.ferry === 1);
watch([() => q.value.location, () => q.value.ferry], () => {
  ferryPlace.value = readFerryPlace(props.game, localStorage);
});
function chooseFerryPlace(place: FerryPlace) {
  ferryPlace.value = place;
  writeFerryPlace(props.game, place, localStorage);
}
const wellRim = { id: "well-entry", label: "沉井石阶", x: 53.2, y: 62.5, width: 8, height: 9, actorControl: true };
const wellMarks = { id:"well-marks", label:"沉井旧刻", x:49, y:49, width:9, height:13 };
const wellEncounterLabel = computed(() => q.value.inheritance === "none" ? "井底古刻"
  : q.value.won.includes("application") ? "沉井拓本" : "试法阵");
async function openWellDestination() {
  if (props.busy || props.game.pending || !canEnterWellRoom.value) return;
  spiritOpen.value = false;
  chooseFerryPlace("well");
  await nextTick();
  if (!inWellRoom.value) return;
  active.value = "encounter";
  await nextTick();
  foundationScene.value?.querySelector<HTMLButtonElement>('[data-hotspot="encounter"]')?.focus({ preventScroll: true });
}
const atEstate = computed(() => props.mode === "journey" && q.value.location === "estate" && props.game.secretPact.site === "away" && !q.value.duel);
const appointmentLocation = computed(() => {
  const location = q.value.location;
  return props.mode === "journey" && props.game.secretPact.site === "away" && !q.value.duel && springAppointments(props.game) &&
    (location === "estate" || location === "snow" || (location === "inn" && props.game.realm === 1)) ? location : null;
});
const liftStage = ref<"still"|"listen"|"slip"|"held">("still");
const liftAvailable = computed(()=>atEstate.value && !!estateLift(props.game));
watch(active,()=>{liftStage.value="still";});
const atNursery = computed(() => atEstate.value && active.value === "estate-channel");
const estateHands = computed(() => atEstate.value && !atNursery.value ? estateGeneration(props.game) : null);
const onShift = computed(() => atEstate.value && q.value.aftermath.estate && q.value.sides.estate.outcome === "shared");
const estateDay = computed(() => estateHands.value && estateWork(estateHands.value, onShift.value && active.value === "estate-worker"));
const estateHost = computed(() => presentation.value.speaker === "岑霁" ? estateDay.value?.healer : undefined);
const worker = computed(() => {
  const witness = atEstate.value ? estateWitness(props.game) : undefined;
  return witness && { ...witness, ...estateDay.value?.worker };
});
const nurseryGate = computed(() => {
  const drained = q.value.sides.estate.step >= 2;
  const rootChannel = drained && atNursery.value;
  const bounds = rootChannel ? { x: 72, y: 78, width: 14, height: 10 }
    : atNursery.value ? { x: 64, y: 56, width: 17, height: 18 }
    : estateDay.value ? { x: 73, y: 46, width: 12, height: 12 }
    : { x: 67, y: 58, width: 17, height: 18 };
  return {
    id: "estate-channel", actorControl: true, ...bounds,
    label: rootChannel ? "老根下的细渠" : drained ? "循渠去看老根" : "育苗渠闸",
  };
});
const carriesPack = computed(() => props.mode === "journey" && props.game.secretPact.site === "away" &&
  ["estate","snow","inn","frontier","ferry"].includes(q.value.location) && !inInfirmary.value);
const arrival = computed(() => props.mode === "journey" ? arrivalField(props.game) : undefined);
const floatingLeaf = ref(false);
const arrivalWind = ref<"lee" | "pass">();
watch(active, () => { floatingLeaf.value = false; arrivalWind.value = undefined; });
watch(() => q.value.sides.estate.step, step => {
  if (step === 1 && active.value === "estate-waterline") active.value = "estate-channel";
});
watch(() => q.value.growth.routes.snow.choice, choice => {
  if (choice && active.value === "snow-windline") active.value = "encounter";
});
const atInn = computed(() => props.mode === "journey" && q.value.location === "inn" && props.game.secretPact.site === "away" && !q.value.duel);
const ferrySide = computed(() => atFerry.value && (active.value === "ferry-kin" || active.value === "ferry-records"));
const innField = computed(() => innScene(props.game));
const innNotes = computed(() => [innMedicineNote(props.game), innSnowNote(props.game)]
  .filter(note => note !== undefined));
const innPlace = ref<"gate" | "shelter">();
const innAtGate = computed(() => atInn.value && (innPlace.value ? innPlace.value === "gate" : innField.value.image === "roadside-pavilion"));
const innOverview = computed(() => {
  if (!innAtGate.value) return innField.value.observation;
  if (!q.value.sides.inn.step) return destinations.inn.intro;
  return "灶上的汤还冒着热气。檐下三块木牌，分别指向顺溪的车辙、上岭的绳桩和绕进石峡的小路。";
});
watch([atInn, () => q.value.sides.inn.step], () => { innPlace.value = undefined; });
function changeInnPlace() {
  if (!atInn.value || q.value.sides.inn.step < 2) return;
  innPlace.value = innAtGate.value ? "shelter" : "gate";
  active.value = "";
}
const fieldBackdrop = computed(() => {
  if (q.value.duel?.id === "culmination") return "/scenes/cloud-frontier.jpg";
  if (atNursery.value) return q.value.sides.estate.step === 1 ? "/art/foundation-journey/estate-nursery-sluice-v1.webp" : "/art/foundation-journey/estate-root-channel-v1.webp";
  if (atInn.value) return "/art/foundation-journey/" + (innAtGate.value ? "roadside-pavilion" : q.value.sides.inn.outcome === "roof" ? "inn-mended-shelter-v1" : "inn-old-shelter-v1") + ".webp";
  if (ferrySide.value) return active.value === "ferry-kin" && q.value.sister === "reunited"
    ? "/art/foundation-journey/ferry-infirmary-v1.webp" : "/art/foundation-journey/wuming-ferry.webp";
  if (inWellRoom.value || q.value.duel?.id === "application")
    return "/art/foundation-journey/inheritance-room.webp";
  if ((canEnterWellRoom.value && q.value.ferry === 2) || q.value.duel?.id === "exit")
    return "/art/foundation-journey/wuming-ferry.webp";
  return estateDay.value?.backdrop || presentation.value.image;
});
const inInfirmary = computed(() => ferrySide.value && active.value === "ferry-kin" && q.value.sister === "reunited");
useSceneScore(()=>inInfirmary.value&&yuArchive(props.game)?{chapter:"practice",music:"one-brush",dialogue:true}:undefined,"panel");
const encounterReceipt = ref("");
const reunionReceipt = ref(false);
watch(
  [active, () => q.value.location, () => q.value.last, () => q.value.sister],
  ([target, location, last, sister], [previousTarget, previousLocation, previousLast, previousSister]) => {
    reunionReceipt.value = target === "ferry-kin" && sister === "reunited" && previousSister !== sister;
    if (target !== previousTarget || location !== previousLocation) {
      encounterReceipt.value = "";
    } else if (last !== previousLast && (target === "encounter" || ferrySide.value)) {
      encounterReceipt.value = last;
    }
  },
);
const scene = computed(() =>
  props.mode === "board" || q.value.duel?.id.startsWith("rank")
    ? "/scenes/sect-arena.png"
    : props.game.secretPact.site === "zhaoxuan" ? "/art/secret-pact/zhaoxuan-chamber.webp" : props.game.secretPact.site === "brokenStele" ? "/art/world-story/foundation/broken-stele-inn.webp" : `/art/foundation-journey/${destinations[q.value.location].image}.webp`,
);
const { holding: holdingSettlement } = useBattleSettlement(props.mode === "journey" ? "story" : "panel");
const field = useFoundationBattleField(() => props.game, () => props.combatFeedback,
  () => q.value.duel?.id === "steady" ? challenges.steady.image :
    props.mode === "board" || q.value.duel?.id.startsWith("rank") || props.game.secretPact.site !== "away" ? scene.value : fieldBackdrop.value,
  () => holdingSettlement.value, () => tempo.rate.value);
const committedExchange = computed(() => {
  const reported = props.combatFeedback;
  const snapshot = field.snapshot.value;
  if (reported && snapshot && reported.turn === snapshot.turn && reported.foe === snapshot.enemyName) {
    return reported;
  }
});
const pactFinishing = ref(false);
watch(() => field.finishing.value || pactFinishing.value, active => emit("finishing", active));
onBeforeUnmount(() => emit("finishing", false));
const fieldDuel = computed(() => field.game.value.foundationJourney.duel);
const rockCurrent = computed(() => frontierSurge(field.game.value));
const sceneBattle = computed(() => fieldDuel.value?.id ?? field.closing.value?.id);
const sceneBody = computed(() => {
  if (inWellRoom.value && (q.value.inheritance !== "none" || q.value.ferry > 2))
    return "井壁的回声从侧室传来。地上阵纹绕过一道断痕，在石台前重新合拢。";
  if (canEnterWellRoom.value && !inWellRoom.value && q.value.ferry === 2 && q.value.inheritance === "none")
    return "渡头的铜铃又响了一声。渡客还握着凭单站在岸上，井口的石阶通向新开的传承室。";
  return presentation.value.body || destinations[q.value.location].intro;
});
const rescueLine = computed(() => {
  const d = fieldDuel.value;
  if (!d) return setback.value?.rescueLine;
  if (d.id !== "rescue" || d.ruleset !== 2) return;
  const snap = field.snapshot.value;
  if (snap && snap.turn > d.turn) {
    if (snap.effect === "discern" && d.effect === "guard") return "answered";
    return snap.effect === "guard" ? "held" : "slack";
  }
  return d.effect === "guard" ? "held" : recordedRescueLine(q.value.last);
});
const flowOpponent = computed(() => sceneBattle.value === "rescue" || sceneBattle.value === "steady");
const sparring = ref(false);
const opponent=ref<Peer>();
const guestPosts = computed(() => props.mode === "board" && props.game.realm === 1 && props.game.version >= 161
  ? guestBouts.map(id => {
    const action = { kind: "battle", battle: id } as const;
    return { id, action, foe: challenges[id], error: journeyActionError(props.game, action) };
  }) : []);
const letters=computed(()=>props.mode==="board" ? peerLetters(props.game) : []);
watch(letters, available=>{if(!available.some(l=>l.choice===opponent.value))opponent.value=undefined;});
const zhouAtBoard = computed(() => props.mode === "board" && canSparWithZhou(props.game));
const lossRound = computed(() => zhouAtBoard.value ? zhouLossRound(props.game) : undefined);
const retryZhou = { kind: "battle", battle: "rank2" } as const;
watch([() => props.game, () => props.mode], () => { sparring.value = false; });
const closure = computed(()=>props.mode==='journey'?sideClosure(props.game):undefined);
const closureWithHost = computed(() => closure.value?.side === 'estate' && closure.value.speaker === presentation.value.speaker);
const closureReceipt = ref<ActionReceipt|null>(null);
watch(()=>props.game,(after,before)=>{
 const c=sideClosure(after);
 if(!c || before.foundationJourney.location!==after.foundationJourney.location){closureReceipt.value=null;return;}
 const old=before.foundationJourney;
 if(old.sides[c.side].outcome!==after.foundationJourney.sides[c.side].outcome || old.aftermath[c.side]!==after.foundationJourney.aftermath[c.side]) {
  closureReceipt.value=actionReceipt(before,after,{type:'foundationJourney',action:c.done?{kind:'revisit',side:c.side}:{kind:'sideResolve',side:c.side,outcome:c.outcome}});
  active.value='closure';
 }
});
const quietOpen = ref(false);
const flightLessonOpen = ref(false);
const showFlightLesson = computed(() => props.mode === 'journey' && props.game.status === 'alive' && props.game.realm >= 1 &&
  travelLocation(props.game) === 'home' && !props.game.wayfaring.trip && props.game.wayfaring.swordFlight === 'none');
const firstJourney = computed(() => props.mode === "journey" ? firstFoundationJourney(props.game) : null);
const canStudyFlight = computed(() => showFlightLesson.value && !studyError(props.game));
const firstJourneyGoal = computed(() => firstJourney.value && (canStudyFlight.value
  ? `${teachingPost(props.game, 'jian').speaker}在崖边系了条红绳，一柄练习剑横在石上。`
  : firstJourney.value.clue));
const friendsVisit = computed(() => props.game.qiJourney.people.core ? `请${shopKeeper(props.game,"smith")}看阵枢`
  : shopPassedOn(props.game) ? "去看药谷和器坊的旧簿"
  : props.game.qiJourney.people.scout || props.game.qiJourney.people.smith ? "去见山下故人" : "拜访药谷和器坊");
const oldFriendsLabel = computed(() => "回行前居 · " + friendsVisit.value);

function openFlightLesson() {
  if (props.busy || !canStudyFlight.value) return;
  closeObject();
  flightLessonOpen.value = true;
}
function focusFirstJourney() {
  foundationScene.value?.querySelector<HTMLButtonElement>('button[data-first-journey], button[data-hotspot="flight-lesson"]')
    ?.focus({ preventScroll: true });
}

async function closeFlightLesson() {
  flightLessonOpen.value = false;
  await nextTick();
  focusFirstJourney();
}

async function goFromFirstJourney(branch: "ridge" | "survey" | "ferry" | "friends") {
  if (props.busy || !firstJourney.value || (branch !== "friends" && firstJourney.value.kind !== branch)) return;
  const returningFromSlope = flightLessonOpen.value;
  flightLessonOpen.value = false;
  if (returningFromSlope) await nextTick();
  if (branch === "ridge") emit("road");
  else if (branch === "ferry") act({ kind: "travel", destination: "ferry" });
  else selectObject(branch === "survey" ? "encounter" : props.game.qiJourney.people.core ? "smith" : "scout", true);
}
const quietAvailable = computed(() => props.mode === "journey" && !!quietVisit(props.game));
const quietEntry = ref<HTMLButtonElement>();
watch(quietAvailable, available => { if (!available) quietOpen.value = false; });
async function closeQuietVisit() { quietOpen.value = false; await nextTick(); quietEntry.value?.focus(); }
const world = ref<InstanceType<typeof FoundationWorld>>();
function changeFerryPlace() {
  closeObject();
  chooseFerryPlace(inWellRoom.value ? "shore" : "well");
}
function selectObject(id: string, focusOptions = false) {
  if(props.busy || q.value.duel)return;
  field.stop();
  if(id === "auction"){auctionOpen.value=true;return;}
  if(id === "cache"){cacheOpen.value=true;return;}
  if(id === "spirit"){spiritOpen.value=true;return;}
  if (id === "prepare" && carriesPack.value) {
    world.value?.cancelMovement();
    active.value = id;
    return;
  }
  active.value='';
  const arrived = () => {
    if (props.busy || q.value.duel) return;
    if (id === "inn-cross") changeInnPlace();
    else if (id === "flight-lesson") openFlightLesson();
    else {
      active.value = id;
      if (focusOptions) void nextTick(() => {
        foundationScene.value?.querySelector<HTMLElement>(".inspector-actions :is(button:not(:disabled), summary)")
          ?.focus({ preventScroll: true });
      });
    }
  };
  const target = hotspots.value.find(spot => spot.id === id);
  const faceX = id === "estate-lift" ? 77 : atEstate.value && (id === "revisit" || id === "estate-life") ? (estateHost.value?.foot.x ?? foundationSpeakerFoot.x)
    : id === "snow-windline" ? 22 : q.value.location === 'snow' && id === 'encounter' ? 51 : id === 'frontier-anchor' ? frontierStoneArea.x : id === 'inn-trace' ? 68 : target && 'foot' in target && target.kind === 'person' ? target.foot?.x : undefined;
  const atWork = estateDay.value && ["estate-worker", "revisit", "estate-life", "encounter", "closure", "spring-appointment"].includes(id);
  const destination = id === "estate-lift" ? {x:16,y:88} : id === "estate-worker" && estateDay.value
    ? { x: estateDay.value.worker.foot.x < 47 ? 16 : 80, y: 88 }
    : id === "estate-life" && estateDay.value && !estateHost.value && worker.value
    ? { x: 81, y: 88 }
    : atWork && estateHost.value
    ? { x: closure.value && !closureWithHost.value ? 16 : 47, y: 88 }
    : id === "scout" && apprentice.value ? {x:51,y:88}
    : (id === "smith" || id === "scout") && target ? {x:target.x + (id === "smith" ? -14 : 14),y:88} : id === "estate-worker" && worker.value
    ? {x:worker.value.foot.x + 10, y:worker.value.foot.y}
    : inWellRoom.value && id === "encounter" ? {x:53,y:86}
      : atWellEntrance.value && id === "ferry-kin" ? wellSideFoot
      : atWellEntrance.value && id === "encounter" && companionIsSpeaker.value ? {x:92,y:90}
      : atFerryShore.value && id === "encounter" && presentation.value.speaker === "苏婉宁" ? {x:53,y:90}
      : atFerryShore.value && q.value.ferry >= 2 && id === "encounter" ? {x:49,y:87}
      : id === "road" && q.value.location === "frontier" && q.value.rescue === 4 ? {x:84,y:88}
      : foundationApproachPoint(q.value.location, id);
  const speaking = target && "kind" in target && target.kind === "person";
  const readOnClick = speaking || id === "estate-channel";
  if (readOnClick || !world.value) arrived();
  world.value?.approachObject(destination, readOnClick ? undefined : arrived, id === "estate-channel" ? nurseryGate.value.x : faceX);
}
async function closeObject() {
  const previous = active.value;
  world.value?.cancelMovement();
  world.value?.skip();
  active.value = "";
  if (previous === "ferry-kin") {
    await nextTick();
    foundationScene.value?.querySelector<HTMLButtonElement>('[data-hotspot="ferry-kin"]')?.focus({ preventScroll: true });
  }
}
async function returnFromFerrySide(id: "cache" | "pact") {
  if (id === "cache") cacheOpen.value = false;
  else active.value = "";
  await nextTick();
  foundationScene.value?.querySelector<HTMLButtonElement>(`[data-hotspot="${id}"]`)?.focus({ preventScroll: true });
}
watch(()=>props.busy,busy=>{if(busy)world.value?.cancelMovement();});
const stageKey = computed(
  () =>
    `${props.mode}:${q.value.location}:${sceneBattle.value ?? (atInn.value ? "pavilion" : presentation.value.image)}:${inWellRoom.value}`,
);
watch(stageKey, () => {
  active.value = "";
});
const pact = computed(() => pactView(props.game));
const storyObjects = computed(() => props.mode === 'journey' ? foundationStoryObjects(props.game) : []);
const storyObject = computed(() => storyObjects.value.find(object => object.id === active.value));
const storyActions = computed(() => pact.value.actions.filter(option => storyObject.value?.actions.includes(option.action)));
const storyReceipt = ref('');
watch(active, () => { storyReceipt.value = ''; });
watch(() => props.game.secretPact.last, value => { if(storyObject.value) storyReceipt.value = value; });
const revisit = computed(()=>q.value.location==='estate' ? revisitView(props.game,'estate') : null);
const roadEcho = computed(() => props.mode === "journey" ? originEncounter(props.game) : undefined);
const estateApprentice = computed(() => !props.game.estateLife.work && apprenticeOrder(props.game));
const campWitness = computed(() => props.mode === "journey" ? rescueCampWitness(props.game) : undefined);
const oldFriends = computed(()=>props.mode==='journey' && props.game.realm===1 && q.value.location==='home');
const scoutGesture = ref<ScoutGesture>();
watch(active, () => { scoutGesture.value = undefined; });
const apprentice = computed(() => oldFriends.value && !q.value.duel
  ? scoutReturn(props.game, active.value === "scout", scoutGesture.value) : undefined);
const snowPayoffAvailable = computed(() => props.mode === "journey" && q.value.location === "snow" && q.value.won.includes("deer") && props.game.secretPact.site === "away" && !q.value.duel);
const snowApproach = computed(() => props.mode === "journey" && q.value.location === "snow" && !presentation.value.speaker);
const boatmanPresent = computed(() => props.mode === 'journey' && !q.value.duel &&
  q.value.location === 'frontier' && props.game.secretPact.site === 'away' && hasFreightPapers(props.game.secretPact.story.news));
const boatmanSelected = computed(() => boatmanPresent.value &&
  active.value === (presentation.value.speaker === '陶泊' ? 'encounter' : 'freight-boatman'));
const boatmanSpeaking = ref(false);
const freightReply = computed(() => {
  if (!boatmanPresent.value || !props.game.secretPact.story.askedBoatman) return;
  return boatmanSpeaking.value ? boatmanSpeech : "青篷七那两筐，是我叫人扔的。单子上有我的押，回去照实记。";
});
const companionIsSpeaker = computed(() => ["苏婉宁","青嶂勘路人","尹照川"].includes(presentation.value.speaker ?? "") &&
  foundationCompanionPresent(props.game, props.mode));
watch(active, () => { boatmanSpeaking.value = false; });
watch(() => props.game.secretPact.story.askedBoatman, asked => {
  boatmanSpeaking.value = asked && boatmanSelected.value;
});
const hotspots = computed(() => [
  ...(showFlightLesson.value ? [{ id: 'flight-lesson', label: '崖边试剑坡', x: 54, y: 34, landmark: true }] : []),
  ...(arrival.value && arrival.value.site !== "frontier" ? [
    roadEcho.value ? { ...arrival.value, label: arrival.value.label + " · " + roadEcho.value.speaker } : arrival.value,
  ] : []),
  ...(snowPayoffAvailable.value ? [{ id: "snow-marrow", label: "雪线采髓处", x: 81, y: 32 }] : []),
  ...(props.mode === "journey" ? snowWitnesses(props.game, snowPull.value, active.value === "snow-jiheng") : []),
  ...(props.mode === "board" && q.value.board.wins.length >= 3 ? [{ id: "rank-gift", label: q.value.growth.rankGift ? "补给签 · 已领讫" : "前八补给签", x: 29, y: 48 }] : []),
  ...(guestPosts.value.length ? [{id:"guest-bouts",label:"榜外战帖",x:78,y:31}] : []),
  ...(letters.value.length ? [{id:"peer-posts",label:"诸宗战帖",x:45,y:34}] : []),
  ...(zhouAtBoard.value ? [{id:"zhou-practice", label:"周雁回 · 松下试剑", x:70,y:49, kind:"person" as const,
    speaker:"周雁回", speech:lossRound.value ? "握这么紧，手不酸呀？歇一歇，我再走一遍。这回你只看我的脚。" : "我还惦记着你赢我那一招呢。得空来松下，再陪我过两剑吧？",
    actor:challenges.rank2.image, foot:{x:55,y:68}}] : []),
  ...(worker.value ? [worker.value] : []),
  ...(liftAvailable.value || (atEstate.value && active.value==="estate-lift")
    ? [{id:"estate-lift",label:!liftAvailable.value ? "稳住的根床" : liftStage.value==="held" ? "托起的根床" : "失稳的灵根床",x:77,y:79}] : []),
  ...(atEstate.value && q.value.sides.estate.step >= 1 ? [nurseryGate.value] : []),
  ...(appointmentLocation.value ? [{ id:"spring-appointment", label: appointmentLocation.value === "inn" ? "两地春约告示" : "春约告示",
    x: appointmentLocation.value === "estate" ? 29 : appointmentLocation.value === "snow" ? 89 : 44, y: appointmentLocation.value === "snow" ? 49 : 67 }] : []),
  ...(campWitness.value ? [{ id:"camp-witness", label:campWitness.value.name, kind:"person" as const, speaker:campWitness.value.name,
    speech:campWitness.value.words, actor:campWitness.value.actor, x:campWitness.value.foot.x, y:53, foot:campWitness.value.foot }] : []),
  ...(oldFriends.value ? [oldFriendAt(props.game,"smith",28),apprentice.value?.spot ?? oldFriendAt(props.game,"scout",70)] : []),
  ...(closure.value ? [{id:'closure',label:closure.value.title,x:closure.value.side==='inn' && closure.value.outcome==='leave' ? innWaymarkX : 27,y:closure.value.side==='estate'?52:58,kind:'person' as const,speaker:closure.value.speaker,speech:closure.value.speech,
    actorControl:closureWithHost.value, actor:closure.value.side==='snow' ? snowClosureArt(props.game, closure.value.outcome, closure.value.done) : closure.value.side==='inn' ? '/art/foundation-journey/inn-elder.webp' : closure.value.portrait, foot:closureWithHost.value ? (estateHost.value?.foot ?? foundationSpeakerFoot) : estateDay.value ? {x:47,y:88} : {x:27,y:88}}] : []),
  ...(props.mode==='journey' && revisitLocation(props.game,'estate') ? [{id:'estate-life',label:'炼药与验印',x:55,y:88}] : []),
  ...(props.mode==='journey' && revisit.value ? [{id:'revisit',label:revisit.value.title,actorControl:!!estateHands.value,x:72,y:52}] : []),
  ...(props.mode === "journey" && !auctionLocationError(props.game,"foundation") ? [{id:"auction",label:"晴川交易院 · 拍卖行",x:68,y:35}] : []),
  ...(atWellEntrance.value ? [wellRim] : []),
  {
    id: "encounter",
    kind: props.mode !== 'board' && presentation.value.speaker ? "person" as const : undefined,
    labelOnly: atInn.value && q.value.sides.inn.step === 3,
    speech: props.mode === 'board' ? undefined : presentation.value.speaker === '陶泊' ? freightReply.value ?? presentation.value.speech : presentation.value.speech,
    nearbySpeech: atWellEntrance.value && companionIsSpeaker.value,
    speechAnchor: atWellEntrance.value && companionIsSpeaker.value ? {x:75,y:44} : undefined,
    speaker: presentation.value.speaker,
    actorControl: companionIsSpeaker.value || inWellRoom.value,
    actor: props.mode !== 'board' && !companionIsSpeaker.value ? presentation.value.portrait : undefined,
    foot: atWellEntrance.value && companionIsSpeaker.value ? {x:75,y:87} : foundationSpeakerFoot,
    ...estateHost.value,
    ...(estateHost.value && estateDay.value?.greeting && q.value.growth.routes.estate.processed && !q.value.growth.routes.estate.revisited
      ? { speech: estateDay.value.greeting } : {}),
    label:
      props.mode === "board"
        ? "试剑石台"
        : props.mode === "relationship"
          ? "同行与来信"
          : presentation.value.speaker ||
            {
              home: "行前居",
              ferry: inWellRoom.value ? wellEncounterLabel.value : q.value.ferry === 1 ? "沉井石阶" : "离渡石阶",
              estate: "药庄",
              snow: ["碑脚旧令", "西门留引", "西门石案", "雪线阵口"][q.value.sides.snow.step],
              inn: q.value.sides.inn.step === 3 ? "行旅近况" : "旅亭",
              frontier: "古道",
            }[q.value.location],
    x: inWellRoom.value ? 56 : snowApproach.value ? 51 : foundationSpeakerFoot.x,
    y: inWellRoom.value ? 33 : atWellEntrance.value ? 51 : snowApproach.value ? (q.value.sides.snow.step < 3 ? 68 : 42) : q.value.location === "frontier" ? 45 : q.value.location === "estate" ? 51 : 57,
  },
  { id: "prepare", label: "随身行囊", actorControl: carriesPack.value, x: inWellRoom.value ? 31 : atFerry.value ? 36 : 23, y: 76 },
  ...(props.mode !== "board"
    ? [atFerryShore.value
        ? { id: "road", label: "渡口路图", x: 91, y: 58, hitArea: { x: 91, y: 58, width: 9, height: 12 } }
        : { id: "road", label: atInn.value ? "檐下三岔路牌" : "山路与去向", x: 77, y: 49 }]
    : []),
  ...(props.mode === "journey" && pact.value.visible
    ? [{ id: "pact", label: "照玄之约", x: atFerryShore.value ? 63 : 82, y: atFerryShore.value ? 92 : 67 }]
    : []),
  ...(boatmanPresent.value && presentation.value.speaker !== '陶泊' ? [{
    id:'freight-boatman', label:'陶泊', kind:'person' as const, speaker:'陶泊',
    speech:freightReply.value ?? '且等我系好船。你找我有事？',
    x:frontierBoatmanFoot.x, y:45, foot:frontierBoatmanFoot, actor:sceneSpeakerArt['陶泊'],
  }] : []),
  ...(props.mode === "journey" && q.value.location === "frontier" && q.value.condensation &&
    !q.value.won.includes("culmination") && props.game.secretPact.site === "away"
    ? [{ id: "culmination", label: "石阶上的归流阵", x: 64, y: 42 }] : []),
  ...(frontierStone.value && q.value.rescue < 2 ? [{ id: "frontier-anchor", label: frontierStone.value.label + (roadEcho.value ? " · " + roadEcho.value.speaker : ""),
    x: frontierStoneArea.x, y: frontierStoneArea.y, hitArea: frontierStoneArea }] : []),
  ...(atFerry.value ? [
    {
      ...ferryKin(props.game, q.value.sister !== "reunited" || inInfirmary.value),
      ...(q.value.sister === "reunited" && !inInfirmary.value ? {x:73, y:74} : {}),
      ...(reunionReceipt.value ? { speech: undefined } : {}),
    },
    { id: "ferry-records", label: "渡口凭据桌", x: 86, y: 88 },
  ] : []),
  ...(atInn.value ? [
    { id: "inn-trace", label: innField.value.trace, labelOnly: true, x: 68, y: q.value.sides.inn.step < 2 ? 72 : 64 },
    ...(q.value.sides.inn.step >= 2 ? [{ id: "inn-cross", label: innAtGate.value ? "过桥去溪边小亭" : "过桥回驿门", x: 18, y: 48 }] : []),
  ] : []),
  ...storyObjects.value.map(point => point.id === "well-marks" && inWellRoom.value ? {...point, actorControl:true} : point),
  ...(props.mode === "journey" && cacheSite(props.game) ? [{id:"cache",label:props.game.itemGrowth.ring?"侧室石匣 · 遗戒已得":"侧室石匣 · 前人遗物",x:78,y:82}] : []),
  ...(props.mode === "journey" && spiritSite(props.game) === "well" ? [{id:"spirit",label:props.game.spirit.manual==='learned'?"回声石壁 · 分念诀已通":"沉井回声 · 炼神残篇",x:39,y:47}] : []),
].filter(spot => {
  if (atWellEntrance.value && spot.id === "encounter" && !presentation.value.speaker) return false;
  if (atNursery.value) return spot.id === "estate-channel";
  if (inInfirmary.value) return spot.id === "ferry-kin";
  if (inWellRoom.value) return ["encounter", "prepare", "well-marks", "cache", "spirit"].includes(spot.id);
  if (canEnterWellRoom.value) {
    if (["well-marks", "cache", "spirit"].includes(spot.id)) return false;
    if (spot.id === "encounter" && q.value.ferry === 2) return q.value.inheritance !== "none";
  }
  if (!atInn.value) return true;
  if (!innAtGate.value) {
    if (!["closure", "encounter", "inn-trace", "inn-cross", "prepare"].includes(spot.id)) return false;
    if (spot.id === "encounter" && q.value.sides.inn.step === 3) return false;
  }
  if (spot.id === "closure") return innAtGate.value === (q.value.sides.inn.outcome === "leave");
  if (spot.id === "road") return innAtGate.value;
  if (spot.id === "inn-trace" && q.value.sides.inn.step >= 2) return !innAtGate.value;
  if (spot.id === "encounter") {
    if (q.value.sides.inn.step === 2) return !innAtGate.value;
    if (q.value.sides.inn.step === 3)
      return innAtGate.value && options.value.some(option => foundationActionObject(option.action) === "encounter");
  }
  return true;
}));
const companionTarget = computed(() => !sceneBattle.value && companionIsSpeaker.value
  ? hotspots.value.find(spot => spot.id === "encounter") : undefined);
const selectedOptions = computed(() =>
  props.mode === "board"
    ? []
    : options.value.filter((option) => {
      if (active.value === "encounter" && canEnterWellRoom.value) {
        const isWellAction = option.action.kind === "inherit" ||
          (option.action.kind === "battle" && option.action.battle === "application");
        return inWellRoom.value === isWellAction && foundationActionObject(option.action) === "encounter";
      }
      return active.value === 'closure' ? option.action.kind === 'revisit'
          : active.value === 'estate-worker' ? isEstateCaseAction(option.action)
          : active.value === 'estate-waterline' ? option.action.kind === 'sideInvestigate' && option.action.side === 'estate'
          : active.value === 'snow-windline' ? option.action.kind === 'routeChoose' && option.action.route === 'snow'
          : active.value === 'snow-wenheng' ? (option.action.kind === 'sideInvestigate' || option.action.kind === 'sideResolve') && option.action.side === 'snow'
          : active.value === 'estate-channel' ? option.action.kind === 'battle' && option.action.battle === 'estate'
          : active.value === "frontier-anchor"
            ? ("route" in option.action && option.action.route === "frontier") || (option.action.kind === "battle" && option.action.battle === "frontier" && q.value.rescue !== 2)
            : foundationActionObject(option.action) === active.value ||
            (active.value === 'encounter' && option.action.kind === 'routeProcess' && option.action.route === 'estate');
    }),
);
const atDeerChallenge = computed(() => props.mode === "journey" && q.value.location === "snow" && active.value === "encounter"
  && selectedOptions.value.some(({action}) => action.kind === "battle" && action.battle === "deer"));
const hasLocalPreparation = computed(() => active.value === "prepare" && selectedOptions.value.some(
  ({ action }) => (action.kind === "routePrepare" && action.route === "estate") ||
    action.kind === "steadyStudy" || (action.kind === "battle" && action.battle === "steady"),
));
const quotedRoad = ref(false);
const mapOpen=ref(false),mapDestination=ref<import('../wayfaring/routes').TravelDestination>('ferry');
defineExpose({ openFlightLesson, focusFirstJourney, mapOpen });
watch(() => props.game.wayfaring.trip, trip => {
  if (trip) openTravel(trip.to);
}, { immediate: true });
function openTravel(destination:import("../wayfaring/routes").TravelDestination, quoted = false){
  quotedRoad.value = quoted;
  mapDestination.value=destination;
  mapOpen.value=true;
}
function takeRoad(destination:import("../wayfaring/routes").TravelDestination){
  if (!props.busy && !mapOpen.value) openTravel(destination, true);
}
function act(action: JourneyAction, quoted = false) {
  if(props.busy || journeyActionError(props.game,action))return;
  if(action.kind==='travel' && world.value){
    active.value='';
    world.value.approachObject(foundationApproachPoint(q.value.location,'exit'),()=>{
      if (!props.busy && !mapOpen.value && !journeyActionError(props.game, action)) openTravel(action.destination, quoted);
    });
    return;
  }
  if(action.kind==='travel'){openTravel(action.destination, quoted);return;}
  world.value?.cancelMovement();world.value?.skip();
  field.submitted(action);
  emit("act", { type: "foundationJourney", action });
}
function cultivationOutlookAct(intent: Intent, source?: "preview") {
  if (intent.type === "foundationJourney" && intent.action.kind === "travel") {
    act(intent.action, source !== "preview");
    return;
  }
  emit("act", intent);
}
</script>
<template>
  <section ref="foundationScene"
    class="foundation-panel"
    :class="{'field-battle':!!sceneBattle || sparring || !!opponent}"
    :aria-label="
      mode === 'board'
        ? '听松筑基试剑榜'
        : mode === 'relationship'
          ? '筑基同行与去向'
          : '筑基行旅'
    "
  >
    <PeerChallenge class="stone-ring" v-if="opponent" :opponent="opponent" :game="game" :busy="busy" @act="emit('act',$event)" @close="opponent=undefined"/>
    <ZhouSparring class="stone-ring" v-else-if="sparring && zhouAtBoard" :round="lossRound" :game="game" :busy="busy" @close="sparring=false"/>
    <SwordFlightLesson v-else-if="flightLessonOpen" :game="game" :busy="busy" :landing-clue="firstJourney?.clue" @act="emit('act', $event)" @close="closeFlightLesson">
      <template v-if="firstJourney" #arrival-actions>
        <button :disabled="busy" aria-describedby="trial-flight-landing" @click="goFromFirstJourney(firstJourney.kind)">{{ firstJourney.label }}</button>
        <button :disabled="busy" @click="goFromFirstJourney('friends')">{{ oldFriendsLabel }}</button>
        <button class="flight-return" :disabled="busy" @click="closeFlightLesson">回行前居</button>
      </template>
    </SwordFlightLesson>
    <AuctionScene v-else-if="auctionOpen" :game="game" :busy="busy" venue="foundation" @act="emit('act',$event)" @close="auctionOpen=false" />
    <LettersScene v-else-if="lettersOpen && mode==='journey' && !sceneBattle && eligible(game)" :game="game" :busy="busy" @act="emit('act',$event)" @close="lettersOpen=false;active=''"/>
    <MoonScene v-else-if="moonOpen && moonSite && !sceneBattle" :game="game" :busy="busy" @act="emit('act',$event)" @close="moonOpen=false;active=''" />
    <CliffScene v-else-if="cliffOpen && cliffSite && !sceneBattle" :game="game" :busy="busy" @act="emit('act',$event)" @close="cliffOpen=false;active=''" />
    <CacheScene v-else-if="(cacheOpen && cacheSite(game)) || game.itemGrowth.trial" :game="game" :busy="busy" @act="emit('act',$event)" @close="returnFromFerrySide('cache')" />
    <SpiritScene v-else-if="spiritOpen || game.spirit.trial?.source==='well'" :game="game" :busy="busy" @act="emit('act',$event)" @close="spiritOpen=false" @try-form="openWellDestination" />
    <QuietVisit v-else-if="quietOpen && quietAvailable" :game="game" :busy="busy" @close="closeQuietVisit" />
    <template v-else>
    <TravelMap v-if="mapOpen" :game="game" :busy="busy" :destination="mapDestination" :quoted="quotedRoad" @act="emit('act',$event)" @close="mapOpen=false" />
    <div v-show="!mapOpen">
    <template v-if="(active === 'pact' || game.secretPact.site !== 'away') && !sceneBattle">
      <SecretPactPanel :game="game" :busy="busy" @act="emit('act', $event)" @travel="openTravel" @finishing="pactFinishing = $event">
        <template #heading-actions>
          <button v-if="game.secretPact.site === 'away'" class="return-to-place" @click="returnFromFerrySide('pact')">
            返回{{ destinations[q.location].name }}
          </button>
          <button v-if="game.wayfaring.trip" @click="openTravel(game.wayfaring.trip.to)">展开途中路图</button>
        </template>
      </SecretPactPanel>
    </template>
    <NarrativeStage compact-inspector :data-battle-site="sceneBattle"
      :class="{'trial-board':mode==='board', 'frontier-bank':scene.endsWith('/frontier-valley.webp'), 'inn-gate':atInn && innAtGate, 'estate-yard': !!estateDay && !sceneBattle, 'estate-order-open': atEstate && active === 'revisit', 'well-fight': sceneBattle === 'well', 'low-field': (sceneBattle?.startsWith('rank') && sceneBattle !== 'rank2') || sceneBattle === 'well' || sceneBattle === 'culmination' || sceneBattle === 'snow' || sceneBattle === 'estate', 'ferry-shore-field': atFerryShore, 'side-duel': sceneBattle === 'rank2' || sceneBattle === 'deer' || sceneBattle === 'salamander' || sceneBattle === 'frontier' || sceneBattle === 'sluice' || sceneBattle === 'moon' || flowOpponent, 'flow-duel': flowOpponent, 'breathing-duel': sceneBattle === 'steady', 'well-trial': sceneBattle === 'application', 'well-entry-stage': atWellEntrance && active === 'well-entry', 'ferry-settlement-stage': atFerryShore && q.ferry === 3, 'journey-object-open': atNursery || (carriesPack && active === 'prepare')}"
      v-else
      :image="sceneBattle === 'deer' ? '/art/secret-realms/marrow.webp' : sceneBattle === 'moon' ? '/art/moon-pool/terrace.webp' : sceneBattle === 'sluice' ? '/art/tide-cliff/cliff.webp' : field.image.value"
      :title="
        sceneBattle === 'deer' ? '雪线 · 寒髓晶脉' :
        sceneBattle === 'moon' ? '沉月台 · 倒月潭' :
        sceneBattle === 'sluice' ? '断潮崖 · 药泉暗府' :
        sceneBattle === 'well' ? '无名渡 · 沉井遗府' :
        sceneBattle === 'application' ? '沉井传承室 · 试法阵' :
        sceneBattle === 'exit' ? '无名渡 · 离渡石阶' :
        sceneBattle === 'salamander' ? '晴川药庄 · 药泽水渠' :
        mode === 'board' || sceneBattle?.startsWith('rank') ? '听松试剑榜 · 筑基组' :
        game.secretPact.site === 'zhaoxuan' ? '照玄遗府' :
        game.secretPact.site === 'brokenStele' ? '断碑驿' :
        inWellRoom ? '沉井传承室' : destinations[q.location].name
      "
      :stage-key="stageKey"
      :body="sceneBody"
      :goal="sceneBattle || active === 'rank-gift' ? '' : atInn && !active ? innOverview : atEstate && !active && !q.growth.routes.estate.prepared ? (arrival?.goal || presentation.body || destinations.estate.intro) : active==='estate-life' ? '为下一程备药，自选合作、求教或购买。' : mode === 'board' ? board.next : setback?.rescueLine ? '程砚还在外桩旁看绳。' : atFerryShore && q.ferry === 4 ? '沿渡路出发，三条去路在听雨旅亭分开。' : arrival?.goal || firstJourneyGoal || foundationGoal(game)"
      :hotspots="sceneBattle ? [] : hotspots"
      :active="active"
      :battle="!!sceneBattle"
      @select="selectObject"
      @close="closeObject"
    >
      <template v-if="mode === 'board' && (letters.length || guestPosts.length) && !sceneBattle" #heading-actions>
        <button v-if="guestPosts.length" :disabled="busy" @click="selectObject('guest-bouts', true)">榜外战帖</button>
        <button v-if="letters.length" :disabled="busy" @click="selectObject('peer-posts')">诸宗战帖</button>
      </template>
      <template v-else-if="game.wayfaring.trip" #heading-actions>
        <button @click="openTravel(game.wayfaring.trip.to)">展开途中路图</button>
      </template>
      <template v-else-if="canEnterWellRoom && !sceneBattle" #heading-actions>
        <button v-if="atFerryShore && q.ferry === 3" :disabled="busy" @click="selectObject('encounter')">到离渡石阶</button>
        <button v-if="atFerryShore && q.ferry === 2 && q.inheritance !== 'none'" :disabled="busy" @click="selectObject('road')">看渡口路图</button>
        <button :disabled="busy" @click="changeFerryPlace">{{ inWellRoom ? '回无名渡码头' : '入沉井传承室' }}</button>
      </template>
      <template v-if="atFerryShore" #prop-ferry-records><FieldWritingTable image="/art/items/family-letter.webp" /></template>
      <template v-if="atFerryShore && q.sister === 'reunited' && !inInfirmary" #prop-ferry-kin>
        <span class="prop-art infirmary-sign"><img src="/art/foundation-journey/tingyu-rest-sign-v1.webp" alt="" /><b>侧院</b></span>
      </template>
      <template v-if="atFerryShore" #prop-pact><FieldWritingTable image="/art/items/route-map.webp" /></template>
      <template #prop-estate-life><FieldWritingTable image="/art/items/herbs.webp" /></template>
      <template #prop-estate-lift>
        <RootBasket :active="liftStage!=='still'" :steady="liftStage==='held' || !liftAvailable" />
      </template>
      <template #prop-cache><StoneCasket :open="!!game.itemGrowth.ring" /></template>
      <template #world="{ choose }">
        <button v-if="apprentice && active === 'scout'" type="button" class="scout-basket"
          :aria-label="'药篓 · ' + apprentice.action" :aria-pressed="scoutGesture === 'pack'"
          :disabled="busy || scoutGesture === 'pack'" @click.stop="scoutGesture='pack'">
          <img src="/art/initiation/ferry-drift-basket.webp" alt="" />
          <img v-if="scoutGesture==='pack' && game.qiJourney.people.scoutReward==='medicine'"
            src="/art/initiation/ferry-herb-pouch.webp" alt="" />
        </button>
        <SeasonAir v-if="atEstate && !atNursery && !sceneBattle" :month="game.month" />
        <EstateHands v-if="estateHands && estateDay && !sceneBattle" :hands="estateHands" :terrace="estateDay.terrace" :label="revisit?.title" @select="choose('revisit')" />
        <PaintedSceneTargets v-if="inWellRoom && !sceneBattle"
          :points="[{ id:'encounter', label:wellEncounterLabel, x:66, y:58, width:16, height:12 }, wellMarks]"
          :active="active" @select="choose" />
        <PaintedSceneTargets v-if="atWellEntrance" :points="[wellRim]" :aspect="1280 / 549" :active="active" @select="choose" />
        <PaintedSceneTargets v-if="atEstate && q.sides.estate.step >= 1 && !sceneBattle"
          :points="[nurseryGate]" :active="active" @select="choose" />
        <SnowGatePapers v-if="mode === 'journey' && q.location === 'snow' && q.sides.snow.step < 3 && !q.duel && game.secretPact.site === 'away'" />
        <div v-if="arrival?.site === 'snow' && !sceneBattle" class="arrival-windline" :data-pulled="arrivalWind" aria-hidden="true"><i></i><i></i></div>
        <div v-if="mode === 'board' && q.board.wins.length >= 3 && !fieldDuel" class="board-gift-marker" aria-hidden="true"><span>前八补给</span></div>
        <img v-if="innAtGate" class="inn-waypost" src="/art/foundation-journey/tingyu-waypost.webp" alt="" />
        <img v-if="atInn && q.sides.inn.step < 2" class="inn-badger" src="/art/foundation-journey/badger-atuan.webp" alt="阿团正叼着提梁灯往桥边走" />
        <FoundationWorld ref="world" :estate-pose="estateDay?.companionPose" :at-estate-channel="atNursery" :inn-at-gate="innAtGate" :at-ferry-side="ferrySide || (canEnterWellRoom && !inWellRoom)" :in-infirmary="inInfirmary" :in-well-room="inWellRoom" :frontier-leaf="floatingLeaf" :show-rescue-signal="!!rescueLine" :game="field.game.value" :mode="mode"
          :arrival-from="arrivalFrom" :companion-target="companionTarget?.label" :companion-selected="active === 'encounter'" :busy="busy"
          :pack-visible="carriesPack && !atNursery && !sceneBattle" :pack-open="active === 'prepare'" @pack="choose('prepare')"
          @talk="choose('encounter')" @start="active = ''" />
        <RescueSignal v-if="rescueLine" :line="rescueLine" :on-field="!!fieldDuel" :turn="field.snapshot.value?.turn" />
        <CombatField :terrain="sceneBattle === 'deer' ? 'snow' : undefined" :equipment="game" :pursuit="combatFeedback?.swordContact" :data-retreat="retreatWindow(game)" :realm="game.realm" @skip="field.stop" :snapshot="field.snapshot.value" :resting-pose="fieldDuel?.id === 'steady' ? 'meditate' : 'idle'" :hero="heroArt(game)" :hero-name="game.name" :art="combatFeedback?.art" :healing="committedExchange?.healing">
          <template v-if="sceneBattle === 'application' && field.snapshot.value?.tell" #field-effect="{ beat }">
            <WellTrialLight :tell="field.snapshot.value.tell" :beat="beat" :incoming="committedExchange?.incoming" />
          </template>
          <template v-else-if="fieldDuel?.id==='rank5' && field.snapshot.value?.tell" #field-effect="{ beat }">
            <RivalField v-if="!beat" foe="qiu" :move="field.snapshot.value.tell" />
          </template>
          <template v-else-if="rockCurrent" #field-effect="{ beat }">
            <FrontierCurrent v-if="!beat" :current="rockCurrent" />
          </template>
        </CombatField>
        <FieldPrize v-if="q.duel" :game="game" />
      <CombatBar :field-warning="!!exposedLine(game)?.warning" :opportunity="opportunity" @decide="decide" :auto-battle="autoBattle" :battle="q.duel ?? undefined" v-if="q.duel && foe" :turn="q.duel.turn" :player="q.duel.hp" :player-max="foundationPower(game).hp" :enemy="q.duel.enemy" :enemy-max="foe.hp" :enemy-name="`${foe.foe} · ${opponentRealmName(foe)}`" :tell="[foundationBattleCue(game), foundationArtTell(game)].filter(Boolean).join(' ' )" :help="foundationBattleHint(game)" :options="fieldOptions" :busy="busy" :retreat-disabled="!!journeyActionError(game,{kind:'withdraw'})" :retreat-label="isGuestBout(q.duel.id) ? '收招 · 不添伤，补给不退' : q.duel.id.startsWith('rank') ? '收招认输 · 保留名次' : lineHeldAtWell(game) ? '借归绳撤退 · 补给不退' : '沿原路撤退 · 补给不退'" @move="fieldMove" @retreat="act({kind:'withdraw'})">
          <template #preparation>
            <SpiritOrderPicker v-if="q.duel.spirit" v-model="spiritOrder" :pool="q.duel.spirit" :growth="game.nascentJourney.growth.cultivation" :site="false" :disabled="busy" />
          </template>
          <template #result>
            <p v-if="foundationReport?.lead" class="pursuit-result" role="status">{{ foundationReport.lead }}</p>
            <p v-if="committedExchange?.effects.includes('照玄护脉法')" class="pursuit-result" role="status">本合使出了照玄护脉法。</p>
            <p v-if="committedExchange?.effects.includes(wellOpening.result)" class="pursuit-result" role="status">{{ wellOpening.result }}</p>
            <p v-if="combatFeedback?.pursuit && combatFeedback.foe === foe.foe && combatFeedback.turn === q.duel.turn" class="pursuit-result" role="status">{{ combatFeedback.pursuit }}</p>
            <SnowPracticeFeedback :game="game" :feedback="combatFeedback" />
          </template>
        </CombatBar>
        <details v-if="q.duel && foe" class="field-battle-details">
          <summary>交锋准备与本合明细</summary>
          <p>{{battlePreparation?.description}} {{battlePreparation?.cooperationNote}}</p>
          <p>基础伤害 {{foundationPower(game).damage}} · 护体 {{foundationPower(game).armor}}。主动撤退不新增伤势；败退伤势 +{{ foundationDefeatInjury(game) }}，排名与已得成果保留。</p>
          <p v-for="m in moveOptions" :key="m.id">{{m.label}}：{{m.note || '无额外效果'}}</p>
          <CombatFeedbackView :game="game" :result="combatFeedback" />
          <p>{{ foundationReport?.rest ?? q.last }}</p>
        </details>
      </template>
      <template #notes>
        <p>
          {{ cultivationStage(game) }} · 修行 {{ q.cultivation }}/600 ·
          当前可积累至 {{ foundationCap(game) }}
        </p>
        <p v-if="game.realm === 1">{{ formation || foundationBlock(game) }}</p>
        <details v-if="q.last && mode !== 'board'"><summary>刚才经过</summary><p>{{q.last}}</p></details>
      </template>
      <template #status>
        <button v-if="moonSite && !sceneBattle && !active" :disabled="busy" data-moon @click="moonOpen=true">{{ moonLabel }}</button>
        <button v-if="cliffSite && !sceneBattle && !active" :disabled="busy" @click="cliffOpen=true">{{ cliffLabel(game) }}</button>
        <FerryRoadChoices v-if="!active && !sceneBattle && atFerryShore && q.ferry === 4" :game="game" :busy="busy" :fresh-break="freshFerryBreak" compact @select="takeRoad" />
        <button v-if="!active && mode === 'journey' && game.realm === 1 && !journeyActionError(game, { kind: 'epilogue' })"
          :disabled="busy" @click="act({ kind: 'epilogue' })">归山 · 在窗下卸下行囊</button>
        <div v-else-if="!active && firstJourney" class="first-journey-actions">
          <button v-if="canStudyFlight" :disabled="busy" @click="openFlightLesson">去试剑坡学御剑</button>
          <button :disabled="busy" data-first-journey @click="goFromFirstJourney(firstJourney.kind)">{{ firstJourney.label }}</button>
          <button v-if="!showFlightLesson" :disabled="busy" @click="goFromFirstJourney('friends')">{{ friendsVisit }}</button>
        </div>
        <span v-else-if="!active && canStudyFlight">{{ teachingPost(game, 'jian').speaker }}已在试剑坡备好练习剑。</span>
        <small v-if="mode === 'board' && !q.duel && combatFeedback && combatFeedback.outcome !== 'ongoing'" class="board-settlement" role="status">
          {{ combatFeedback.foe }} · 第 {{ combatFeedback.turn }} 合{{ combatFeedback.outcome === 'win' ? '获胜' : '败退' }} ·
          伤敌 {{ combatFeedback.damage }}，承伤 {{ combatFeedback.incoming }}<template v-if="combatFeedback.healing">，回气 {{ combatFeedback.healing }}</template>
        </small>
        <template v-if="mode === 'board' && active !== 'rank-gift' && !q.duel && q.board.last">
          <div v-if="lossRound" class="zhou-retry">
            <button :disabled="busy" @click="sparring=true">与周雁回拆第 {{ lossRound }} 合 · 免费试一招</button>
            <button :disabled="busy || !!journeyActionError(game,retryZhou)" @click="act(retryZhou)">再上试剑榜 · 一月 / {{ board.entryCost }} 灵石</button>
            <small v-if="journeyActionError(game,retryZhou)">{{ journeyActionError(game,retryZhou) }}</small>
          </div>
          <small v-else-if="q.board.wins.length" class="board-settlement" role="status"
            >已获胜 {{ q.board.wins.length }} 场 · 首胜奖励已入袋</small
          >
          <small v-if="boardReward" class="board-settlement">{{
            boardReward
          }}</small>
          <button v-if="q.board.last" @click="active = 'encounter'">查看本场经过</button>
        </template>
      </template>
      <aside v-if="firstJourney?.kind === 'ridge' && (active === 'encounter' || active === 'road')" aria-label="青嶂归路指引">
        <p>{{ firstJourney.clue }}</p>
        <button :disabled="busy" @click="goFromFirstJourney('ridge')">{{ firstJourney.label }}</button>
      </aside>
      <CombatFeedbackView
        v-if="!q.duel && active === 'encounter' && mode !== 'relationship'"
        :game="game"
        :result="combatFeedback"
      />
      <SetbackFeedback v-if="setback && (active === 'encounter' || active === 'prepare')" :feedback="setback" />
      <p v-if="campWitness && active === 'camp-witness'" class="camp-scene">{{ campWitness.scene }}</p>
      <section v-if="apprentice && active === 'scout'" aria-label="泉谷的兽迹册" class="scout-return">
        <p v-if="!scoutGesture">筑基 {{ apprentice.years }} 载。{{ apprentice.note }}</p>
        <p v-if="scoutGesture" role="status">{{ apprentice.result }}</p>
        <button v-if="scoutGesture !== 'trace'" :disabled="busy" @click="scoutGesture='trace'">沿旧墨描出青蟒的水痕</button>
        <button v-if="scoutGesture !== 'pack'" :disabled="busy" @click="scoutGesture='pack'">{{ apprentice.action }}</button>
        <button v-if="game.qiJourney.people.scales" :disabled="busy" @click="scoutGesture='master'">{{ apprentice.trade }}</button>
      </section>
      <CoreBench v-else-if="oldFriends && (active==='scout' || active==='smith') && !q.duel"
        :key="active" :game="game" :smith="active==='smith'" :busy="busy" @act="act">
        <QiPeoplePanel :game="game" :who="active" :busy="busy" inline-tools @act="emit('act',$event)" />
      </CoreBench>
      <section v-if="boatmanSelected" aria-label="回船货损">
        <p v-if="game.secretPact.story.askedBoatman" role="status">{{ boatmanNote }}</p>
        <button v-else :disabled="busy || !!pactQuote(game, 'askBoatman').error"
          @click="emit('act', { type:'secretPact', action:'askBoatman' })">问陶泊：“青篷七那趟回船，怎么报了损？”</button>
      </section>
      <section v-if="storyObject && !q.duel" class="local-story" :aria-label="storyObject.label">
        <p v-if="storyReceipt" role="status">{{ storyReceipt }}</p>
        <p v-else>{{ storyObject.body }}</p>
        <button v-for="option in storyActions" :key="option.action"
          :disabled="busy || !option.available"
          @click="emit('act', {type:'secretPact', action:option.action})">
          {{ option.label }}<small>{{ option.detail }}</small><small v-if="option.error">{{ option.error }}</small>
        </button>
      </section>
      <aside
        v-if="
          active === 'prepare' &&
          preparation &&
          mode !== 'relationship' &&
          (preparation.missing ||
            preparation.injury ||
            preparation.needsFunds ||
            preparation.needsHerbs)
        "
        class="foundation-preparation"
        :class="{ 'foundation-preparation--middle': middlePreparation }"
        aria-label="当前挑战准备"
      >
        <p v-if="preparation.missing && !middlePreparation">
          {{
            preparation.optionalBattle ? "同阶应战参考修行" : "下一段需要修行"
          }}
          {{ preparation.target }}，还差 {{ preparation.missing }}。{{
            preparation.optionalBattle ? "也可凭机缘直接越阶挑战。" : ""
          }}下方常规闭关最多
          {{ formatLifeMonths(preparation.months) }}，途中若遇要事，会先停下。
        </p>
        <CultivationOutlook
          v-if="preparation.missing"
          :game="game"
          :target="preparation.target"
          :months="preparation.months"
          :busy="busy"
          :show-foundation-middle="mode === 'journey'"
          @act="cultivationOutlookAct"
        />
        <button
          v-if="preparation.missing"
          :disabled="busy || preparation.months < 1"
          @click="
            emit('act', {
              type: 'advance',
              activity: 'cultivate',
              months: preparation.months,
            })
          "
        >
          常规闭关 · 最多 {{ formatLifeMonths(preparation.months) }}
        </button>
        <button
          v-if="preparation.injury"
          :disabled="busy"
          @click="
            emit('act', {
              type: 'advance',
              activity: 'rest',
              months: preparation.restMonths,
            })
          "
        >
          免费静养 · 最多 {{ preparation.restMonths }} 月
        </button>
        <button
          v-if="preparation.needsHerbs"
          :disabled="busy || game.stones < 8"
          @click="emit('act', { type: 'supplies' })"
        >
          购灵草 4 · 灵石 −8
        </button>
        <p v-if="preparation.needsHerbs">
          长春首合守势或换招转入守势可额外减伤
          4；受击后仍有气势时，每株灵草可回复最多 7 气势。 当前灵草
          {{ game.herbs }}，建议备足 4 株，不是入场条件。
        </p>
        <button
          v-if="preparation.needsFunds"
          :disabled="busy"
          @click="emit('act', { type: 'advance', activity: 'work', months: 1 })"
        >
          劳作一月 · 灵石 +{{ monthlyWorkIncome(game) }}
        </button>
      </aside>
      <button v-if="active === 'encounter' && quietAvailable && !q.duel" ref="quietEntry" :disabled="busy" @click="quietOpen = true">到窗边歇脚 · 看图聊聊</button>
      <details
        v-if="
          active === 'encounter' &&
          q.epilogue &&
          mode === 'journey' &&
          q.location === 'home' &&
          !q.duel
        "
        class="chapter-ending"
        aria-label="筑基篇尾声"
      >
        <summary>回想{{ ending.title }}</summary>
        <p>{{ ending.circulation }}</p>
        <p>{{ ending.inheritance }}</p>
        <details class="return-recollections">
          <summary>回想沿途的人和事</summary>
          <p v-for="line in ending.recollections" :key="line">{{ line }}</p>
        </details>
        <details class="return-recollections">
          <summary>听掌门说起凝丹</summary>
          <p>{{ ending.council }}</p>
        </details>
        <p>{{ ending.closing }}</p>
      </details>

      <template v-else-if="zhouAtBoard && !lossRound && active === 'zhou-practice'">
        <p>按眼下功法和行装复练，点到为止。练习随离场结束，不计年月、耗材、伤势与榜单奖赏。</p>
        <button :disabled="busy" @click="sparring=true">与周雁回复练</button>
      </template>
      <template v-else-if="mode==='board' && active==='guest-bouts'">
        <p>榜外切磋 · 建议筑基中期。每场行前一月，限十二合。落败伤势 +2，收招不添伤。名次不变，已用补给不退。</p>
        <template v-for="post in guestPosts" :key="post.id">
          <strong>{{ post.foe.foe }} · {{ opponentRealmName(post.foe) }}</strong>
          <p>{{ post.foe.purpose }}</p>
          <button :disabled="busy || !!post.error" @click="act(post.action)">
            {{ post.error || ('应战' + post.foe.foe.split(' · ')[0] + ' · 灵石 −' + post.foe.cost + '，首胜 +' + post.foe.prize) }}
          </button>
        </template>
      </template>
      <template v-else-if="mode==='board' && active==='peer-posts'">
        <p>凭所学拆招，点到为止。不耗年月、灵草，不添伤势。石上剑影限三合，同境论剑限五合。</p>
        <template v-for="letter in letters" :key="letter.choice">
          <p>{{letter.line}}</p>
          <button :disabled="busy || peerWon(game,letter.choice)" @click="opponent=letter.choice">{{letter.name}} · {{peerWon(game,letter.choice) ? '已破招' : letter.choice==='peiStone' ? '试剑石上接三剑' : '应帖一战'}}</button>
        </template>
        <template v-if="earnedLaurel(game)">
          <p>执事捧着两只匣子上台。“请魁首先挑一份，余下的留给后面的道友。”</p>
          <button :disabled="busy" @click="emit('act',{type:'proofChronicle',action:{kind:'laurel',choice:'peerWard'}})">备护阵 · 护脉丹一瓶、灵石 16</button>
          <button :disabled="busy" @click="emit('act',{type:'proofChronicle',action:{kind:'laurel',choice:'peerHerbs'}})">备炉火 · 灵草 10</button>
        </template>
        <p v-else-if="peerWon(game,'peerWard') || peerWon(game,'peerHerbs')">魁首已择礼。</p>
        <p v-else>听松夺魁，再有一张筑基同辈的胜帖，可先择凝丹资粮。裴逐风的炼气剑影不计入内。</p>
      </template>
      <BoardGiftSlip v-else-if="mode === 'board' && active === 'rank-gift'" :game="game" :busy="busy" :rank="board.title" @claim="act" />
      <template v-else-if="mode === 'board' && active === 'encounter'">
        <button v-if="q.board.wins.length >= 3 && !q.growth.rankGift" @click="selectObject('rank-gift')">查看记名执事留下的补给签</button>
        <p>
          筑基修行 {{ q.cultivation }}/600 ·
          {{ cultivationStage(game) }}。每场行前一月、灵石 {{ board.entryCost }}；最多 12
          合，败退伤势 +2，可免费静养后再来。
        </p>
        <JourneyResult
          v-if="q.board.last"
          :text="q.board.last"
          label="查看最近一场奖励与对手回应"
        />
        <p class="next-goal">{{ board.next }}</p>
        <button :disabled="busy" @click="emit('equipment')">
          查看功法装配
        </button>
        <ol class="foundation-ranks">
          <li
            v-for="row in board.rows"
            :key="row.id"
            :class="{ current: row.current, won: row.won }"
          >
            <h3>
              {{ row.rank }} · {{ row.foe }} · {{ opponentRealmName(row) }}
            </h3>
            <p>{{ row.purpose }}</p>
            <p>
              {{ foundationBattleReadiness(game, row.id).description }}
              {{ foundationBattleReadiness(game, row.id).cooperationNote }}
            </p>
            <p>
              首胜奖励：灵石 {{ row.prize }}、筑基修行
              {{
                row.cultivationReward
              }}（当前上限 {{ foundationCap(game) }}）{{
                row.extra ? `、${row.extra}` : ""
              }}。每场首胜可获报酬。
            </p>
            <p v-if="row.won">已获胜 · {{ row.turns }} 合 · 奖励已入袋</p>
            <template v-else-if="row.current"
              ><small>{{
                journeyActionError(game, { kind: "battle", battle: row.id }) ||
                "准备就绪，可登台"
              }}</small
              ><button
                :disabled="
                  busy ||
                  !!journeyActionError(game, { kind: 'battle', battle: row.id })
                "
                @click="act({ kind: 'battle', battle: row.id })"
              >
                挑战{{ row.foe }}
              </button></template
            >
            <small v-else
              >先击败前一位对手；同阶参考修行 {{ row.stage * 200 }}</small
            >
          </li>
        </ol>
      </template>
      <template v-else>
        <template v-if="mode === 'journey'">
          <SnowSupplyPanel v-if="q.location==='snow' && !q.duel && (active==='prepare' || active==='snow-marrow' || (active==='encounter' && !atDeerChallenge && !snowPayoffAvailable))" :game="game" :busy="busy" @act="emit('act',$event)" @estate="openTravel('estate')"/>
          <SpringAppointmentNotice v-if="active === 'spring-appointment' && appointmentLocation"
            :game="game" :site="appointmentLocation === 'inn' ? undefined : appointmentLocation" :busy="busy"
            @act="act" @travel="openTravel" />
          <p v-if="active === 'snow-jiheng' && !snowHandedOver(game) && q.sides.snow.step === 2">季衡收好门令，向你抱拳，深深一揖。</p>
          <p v-else-if="active === 'snow-jiheng' && !snowHandedOver(game) && q.sides.snow.step === 1">季衡把绳圈递过来，另一头绕在臂上。两张令纸压在绳下，只有主门令钤着他的印。</p>
          <p v-else-if="active === 'snow-jiheng'">{{ snowHands(game).watch }}把拇指按在印底缺了一角的地方。<template v-if="q.sides.snow.step > 0">两张令纸上，只有主门令钤着这方印。</template></p>
          <SnowPouch v-if="active === 'snow-wenheng'" :pull="snowPull" @pull="snowPull=$event" :game="game" :busy="busy" @records="selectObject('encounter')" />
          <p v-if="atInn && active === 'inn-trace'">{{ innField.observation }}</p>
          <OriginRoadEcho v-if="roadEcho && (active === 'prepare' || active === 'estate-waterline' || active === 'frontier-anchor')"
            :game="game" :encounter="roadEcho" :busy="busy" @act="act" />
          <ArrivalFieldClue v-if="arrival?.id === active" :key="arrival.site" :site="arrival.site"
            :busy="busy" :middle="q.cultivation >= 200" :snow-prepared="q.growth.routes.snow.prepared"
            :backflow-error="canReadBackflow(game) ? journeyActionError(game, backflowAction) : undefined" @backflow="act(backflowAction)"
            @prepare="selectObject('prepare')" @records="selectObject('encounter')" @float="floatingLeaf = true"
            @wind="arrivalWind = $event" @sound="emit('sound', $event)" @stop-sound="emit('stopSound', $event)" />
          <p v-else-if="frontierStone && active === 'frontier-anchor'" class="frontier-inscription">{{ frontierStone.text }}</p>
          <template v-if="atEstate && active === 'estate-channel'">
            <p>{{ q.sides.estate.step === 1 ? '匣底补页要先偿工钱，育苗簿却和庄账对不上。眼下闸水漫过老根，下面几垄仍旧发白。药工指出一条早已填平的旧渠，先稳住阵势才能看清。' : '闸水落下去，露出老根底下那道窄沟。三根育苗签各刻着不同的记号，沿着沟，一直排进阙家的老圃。' }}</p>
            <p v-if="q.sides.estate.step === 2">药工和掌柜在外头等你，旧欠怎么还，还要和他们谈。</p>
          </template>
          <EstateLift v-if="atEstate && active==='estate-lift'" v-model="liftStage" :game="game" :busy="busy"
            @sound="emit('sound',$event)" @stop-sound="emit('stopSound',$event)" @lift="act" @ordinary="liftAvailable ? selectObject('encounter',true) : closeObject()" />
          <button v-if="liftAvailable && (active==='prepare' || active==='encounter' || active==='estate-worker')"
            :disabled="busy" @click="selectObject('estate-lift',true)">药工在水边招手 · 去看失稳的灵根床</button>
          <EstateShift v-if="onShift && active === 'estate-worker'" :game="game" :busy="busy"
            @take="emit('act',{ type:'estateLife',action:$event })" @bench="selectObject('estate-life')" />
          <EstateOldAccounts v-else-if="atEstate && active === 'estate-worker' && q.sides.estate.step !== 2" :game="game" />
          <FerryEvidence v-if="atFerry && active === 'ferry-records'" :game="game" />
          <EstateLifePanel v-if="active==='estate-life' && revisitLocation(game,'estate')" :game="game" :busy="busy" @act="emit('act',$event)"/>
          <button v-if="atEstate && active === 'revisit' && estateApprentice" :disabled="busy"
            @click="selectObject('estate-life', true)">随师徒去药案 · {{ estateApprentice.label }}</button>
          <RevisitPanel v-if="q.location==='estate' && active==='revisit'" :game="game" site="estate" :busy="busy" @act="emit('act',$event)"/>
          <template v-if="active === 'prepare' && !hasLocalPreparation">
            <h3>筑基行旅 · 青玄界</h3>
            <p>
              {{ cultivationStage(game) }} · 修行 {{ q.cultivation }}/600 ·
              当前可积累至 {{ foundationCap(game) }}
            </p>
            <aside v-if="formation" aria-label="凝丹筹备">
              <h4>凝丹筹备</h4>
              <p>{{ formation }}</p>
            </aside>
            <p v-else-if="game.realm === 1">{{ foundationBlock(game) }}</p>
          </template>
          <template v-if="active === 'road'">
            <template v-if="atInn">
              <p v-for="note in innNotes" :key="note" class="inn-people-note">{{ note }}</p>
            </template>
            <InnRoadSigns v-if="atInn" :game="game" :busy="busy" @select="destination => act({ kind: 'travel', destination }, true)" />
            <FerryRoadChoices v-else-if="atFerryShore" :game="game" :busy="busy" @select="takeRoad" />
            <button :disabled="busy" @click="openTravel(q.location==='home'?'ferry':'home')">展开大地图 · 查看路程与御剑</button>
            <nav class="destination-list" aria-label="筑基行旅地点">
              <button
                v-for="(place, id) in destinations"
                v-show="knowsInland(game,id) && !((atInn || atFerryShore) && innRoad(id))"
                :key="id"
                :disabled="
                  busy ||
                  !!journeyActionError(game, {
                    kind: 'travel',
                    destination: id,
                  })
                "
                :title="
                  journeyActionError(game, { kind: 'travel', destination: id })
                "
                :aria-pressed="q.location === id"
                @click="act({ kind: 'travel', destination: id }, true)"
              >
                {{ place.name }}
                <small v-if="q.location === id">此处</small>
                <small v-else>{{ preferredTravelMode(game) === 'flight' ? '御剑前往' : '沿陆路前往' }} · {{ formatLifeMonths(travelQuote(game, id).remaining) }}</small>
              </button>
            </nav>
          </template>
          <p v-if="active === 'culmination'">{{ challenges.culmination.purpose }}</p>
          <template v-if="active === 'encounter'">
            <SnowGateRecords v-if="q.location === 'snow' && q.sides.snow.step < 3" :step="q.sides.snow.step" :later="snowHandedOver(game)" />
            <SnowFieldNotes v-if="q.location === 'snow' && q.cultivation >= 200 && q.ferry >= 4" :game="game" />
            <img
              v-if="presentation.portrait && !presentation.speaker"
              class="encounter-portrait"
              :src="presentation.portrait"
              :alt="presentation.speaker || '现场人物'"
            />
            <p v-if="atFerryShore && q.ferry === 2 && q.inheritance !== 'none'">执卫横枪。过了这道口，三地药路皆通。</p>
            <p v-else-if="atFerryShore && q.ferry === 3">执卫收了枪，渡客还在岸边等你开口。</p>
            <p v-else-if="!presentation.speech && !inWellRoom && !(atFerry && q.ferry === 4) && !(q.location === 'snow' && q.sides.snow.step < 3)">{{ sceneBody }}</p>
          </template>
          <template v-if="active === 'prepare'">
            <component :is="hasLocalPreparation ? 'details' : 'div'" :class="{ 'inline-preparation-help': !hasLocalPreparation }">
            <summary v-if="hasLocalPreparation">功法装配与通用补给说明</summary>
            <p>行旅途中，也可随时回洞府修行。</p>
            <button :disabled="busy" @click="emit('equipment')">
              装配传承与功法
            </button>
            <details>
              <summary>挑战吃力时，怎样准备？</summary>
              <p>
                高小境界敌人有真实的境界压制；修行到同阶或取得越阶机缘后，再衡量胜算。先静养伤势，再比较三招的承伤、蓄势与换招收益；一直重复同一套连招也可能撞上重击。
              </p>
              <p>
                护身诀可于功法中装配并研修，每级研修增加护体
                1；主修研修每级增加基础伤害 2。研修需心得 2、灵石 12、灵草
                2，筑基后可达二级。
              </p>
              <p>
                灵器可于丹器处精炼，灵瓶增强护体，灵剑提高伤害。可炼阶数、所需材料与提升效果，以当前精炼报价为准。
              </p>
              <p v-if="game.journey.main === 'spring'">
                长春守势需有灵草，且承伤后仍存活才会回气；储物袋有药也不能在交锋中起死回生。
              </p>
            </details>
            </component>
          </template>
        </template>
        <template v-else-if="mode === 'relationship' && active === 'encounter'">
          <img
            v-if="presentation.portrait && !presentation.speaker"
            class="encounter-portrait"
            :src="presentation.portrait"
            :alt="presentation.speaker || '同行的人'"
          />
          <p v-if="!presentation.speech">{{ presentation.body }}</p>

          <p>
            {{
              q.bond === "covenant"
                ? "已结为道侣。"
                : q.bond === "promised"
                  ? "对方正等你的答复，也可以再想一想。"
                  : unbound(game) ? "两心相许，各修其道。" : game.ties?.choice==="release" ? "已还约书，往后只作故友。" : "尚未结契。可以相约准备远行，也可以继续做朋友。"
            }}
          </p>
          <p>
            联系：{{
              { none: "尚未约定", letters: "药队递信", station: "旅亭留信" }[
                q.contact
              ]
            }}。闭关与现实离线不会损害关系。
          </p></template
        >
        <SideClosure v-if="active==='closure' && closure && closure.side !== 'estate'" :closure="closure" :receipt="closureReceipt" />
        <JourneyResult v-if="reunionReceipt && encounterReceipt" :text="encounterReceipt" expanded />
        <div v-if="atWellEntrance && active === 'well-entry'" class="well-entry-choices">
          <p>{{ wellEntryClue }}</p>
          <small v-if="selectedOptions.length" class="action-cost">选定即下井 · {{ selectedOptions[0]?.cost }}</small>
          <button v-for="option in selectedOptions" :key="option.label"
            :data-well-approach="option.action.kind === 'battle' ? option.action.wellApproach ?? 'solo' : undefined"
            :disabled="busy || !!option.error" @click="act(option.action)">
            <span>{{ option.label }}</span>
            <small>{{ option.detail }}</small>
            <small v-if="option.error" class="action-risk">{{ option.error }}</small>
          </button>
        </div>
        <div v-else class="foundation-options" :class="{ 'snow-decisions':active === 'snow-wenheng' }">
          <article
            v-for="option in selectedOptions"
            :key="JSON.stringify(option.action)"
            :class="{ 'gate-plan': option.action.kind === 'passGate' }"
          >
            <p v-if="option.action.kind === 'battle'">
              {{
                foundationBattleReadiness(game, option.action.battle)
                  .description
              }}
              <span v-if="foundationBattleReadiness(game, option.action.battle).cooperation">{{ foundationBattleReadiness(game, option.action.battle).cooperationNote }}</span>
            </p>
              <small v-if="option.detail" class="action-risk">{{ option.detail }}</small>
              <small v-if="option.cost" class="action-cost">{{ option.cost }}</small>
            <template v-if="option.action.kind === 'passGate'">
              <template v-if="confirmingGate">
                <button :disabled="busy" @click="confirmingGate = false">再想一想</button>
                <button :disabled="busy || !!option.error" @click="confirmingGate = false; act(option.action)">确认{{ option.label }}</button>
              </template>
              <button v-else :disabled="busy || !!option.error" @click="confirmingGate = true">{{ option.label }}</button>
            </template>
            <button v-else
              :disabled="busy || !!option.error"
              @click="act(option.action)"
            >
              {{ option.label }}</button
            >
              <small v-if="option.error" class="action-risk">{{ option.error }}</small>
              <details v-if="option.action.kind === 'battle'" class="action-details">
                <summary>收益与协作说明</summary>
                <p v-if="option.reward">{{ option.reward }}</p>
                <p v-if="!foundationBattleReadiness(game, option.action.battle).cooperation">{{ foundationBattleReadiness(game, option.action.battle).cooperationNote }}</p>
              </details>
          </article>
          <button v-if="cliffSite === 'early' && !q.cliff?.token && (active === 'encounter' || active === 'well-entry')" :disabled="busy" @click="cliffOpen=true">把手递给苏婉宁</button>
          <button v-if="mode==='journey' && game.realm===1 && q.location==='home' && active==='encounter' && eligible(game) && game.social.bonded && q.bond!=='covenant' && !unbound(game)" :disabled="busy" @click="lettersOpen=true">两封旧信 · 商量往后的路</button>
          <button v-if="moonSite && active === 'encounter'" :disabled="busy" @click="moonOpen=true">{{ moonLabel }}</button>
          <button v-if="atWellEntrance && active === 'encounter'" data-descend-well :disabled="busy" @click="selectObject('well-entry', true)">去沉井石阶</button>
        </div>
        <ProofChoice v-if="mode === 'journey' && q.location === 'home' && active === 'encounter'" :game="game" :busy="busy" context="home" @act="emit('act',$event)" />
        <button v-if="active === 'encounter' && closureWithHost && closure" :disabled="busy" @click="selectObject('closure', true)">查看{{ closure.title }}</button>
        <button v-if="active==='closure' && onShift && worker" :disabled="busy" @click="selectObject('estate-worker')">
          看看{{ worker.speaker }}在拣什么药
        </button>
        <SideClosure v-if="active==='closure' && closure?.side === 'estate'" :closure="closure" :receipt="closureReceipt" />
        <details v-if="atEstate && (active === 'closure' || (active === 'estate-worker' && q.sides.estate.step >= 2)
          || (active === 'estate-channel' && q.sides.estate.step === 1))">
          <summary>重看遗嘱与育苗簿留底</summary>
          <EstateOldAccounts :game="game" />
        </details>
        <FerryPassageRecord v-if="mode === 'journey' && active === 'encounter' && (inWellRoom || atFerry && q.ferry === 4)"
          :game="game" :show-passage="!inWellRoom" />
        <SnowSupplyPanel v-if="atDeerChallenge" :game="game" :busy="busy" @act="emit('act', $event)" @estate="openTravel('estate')"/>
        <JourneyResult v-if="ferrySide && !reunionReceipt && encounterReceipt" :text="encounterReceipt" />
        <p v-else-if="!ferrySide && encounterReceipt && !presentation.speech" class="scene-recent" role="status">{{ readingLead(encounterReceipt, 72, 1).lead }}</p>
      </template>
      <template v-if="active === 'prepare' && mode !== 'journey' && !q.duel"
        ><button :disabled="busy" @click="emit('equipment')">
          查看功法装配
        </button></template
      >
    </NarrativeStage>
    </div>
    </template>
  </section>
</template>
<style scoped>
@media (prefers-reduced-motion: no-preference) {
  .foundation-panel :deep(:is(.field-reading, .quiet-observation, .journey-result > p,
    .journey-result details[open] > p, .bench, .bench .choices, .performance-caption,
    .scene-recent, .cliff-scene .speech [role="status"], .moon-scene .words p)) {
    animation: journey-note 240ms ease-out backwards;
  }
  @keyframes journey-note { from { opacity: 0; } }
}
.foundation-panel :deep(:is(.quiet-observation, .journey-result p,
  .cliff-scene .speech p, .moon-scene .words p)) {
  line-height: 1.75;
  text-wrap: pretty;
}
.infirmary-sign { position:relative; display:block; width:clamp(48px,6vw,70px); }
.infirmary-sign img { display:block; width:100%; }
.infirmary-sign b { position:absolute; inset:9% 0 auto; text-align:center; color:#f3e1b5; font:600 12px/1.3 serif; }
@media(max-width:700px) {
  .ferry-shore-field :deep(.foundation-world) { --field-actor-height: 125px; }
  .ferry-shore-field :deep(.scene-actor) { height:135px; width:94px; }
}
.well-entry-stage { --story-inspector-max-height: max(290px, calc(100dvh - 214px)); }
.foundation-panel :deep(.narrative-stage:has(.frontier-reading)) {
  --story-inspector-max-height: max(280px, calc(100dvh - 256px));
}
.foundation-panel :deep(.frontier-reading + .foundation-options) { gap: 6px; }
.well-entry-stage :deep(.narrative-inspector[aria-label="现场操作"]) {
  display:flex; flex-direction:column; overflow:hidden; padding-bottom:18px;
}
.well-entry-stage :deep(.narrative-inspector-heading) { flex:none; }
.well-entry-stage :deep(.scene-observation) { min-height:0; overflow-y:auto; scrollbar-width:thin; scroll-padding-block:6px; }
.well-entry-stage :deep(.inspector-status:has(> :only-child:empty)) { display:none; }
.well-entry-choices { display:grid; grid-template-columns:minmax(0,1fr); gap:6px; padding:0 2px 3px; }
.well-entry-choices button { display:grid; grid-template-columns:minmax(0,.85fr) minmax(0,1.35fr); gap:8px; align-items:center; min-width:0; margin:0; }
.well-entry-choices button small { margin:0; }
.well-entry-choices button .action-risk { grid-column:1/-1; }
@media (max-width:700px) {
  .well-entry-stage :deep(.scene-observation) { overflow:visible; }
}
.first-journey-actions { display: flex; flex-wrap: wrap; gap: 6px 10px; padding-block: 6px 1px; }
.first-journey-actions button { min-height: 34px; padding: 4px 10px; }

.foundation-panel :deep([data-hotspot="flight-lesson"]) { z-index: 2; }
.arrival-windline { position: absolute; left: 16%; top: 69%; width: 11%; height: 4%; pointer-events: none; }
.arrival-windline i { display: block; height: 75%; border-bottom: 2px solid #7a5a35; border-radius: 0 0 55% 42%; transform: rotate(-12deg); }
.arrival-windline i + i { margin-top: -25%; transform: rotate(-27deg); }
.arrival-windline[data-pulled="lee"] i:first-child, .arrival-windline[data-pulled="pass"] i:last-child { border-radius: 0; border-color: #af8b52; }
:global(.scene-combat .ferry-settlement-stage .narrative-overview) {
  padding-block-start: 58px;
}
.chapter-ending {
  padding: 22px;
  border: 1px solid #d8b96b;
  border-radius: 12px;
  background: #20382e;
}
.return-recollections { border-block-start: 1px solid #84795688; padding: .55em 0; }
.return-recollections summary { color: #e8d4a7; cursor: pointer; }
.inn-people-note { padding-inline-start: 10px; border-inline-start: 2px solid #b8a777; }
.chapter-ending > summary {
  color: #ffe5a5;
  cursor: pointer;
}
.foundation-preparation {
  padding: 12px;
  border: 1px solid #788676;
  border-radius: 8px;
}
.foundation-preparation button {
  margin: 4px;
}
.foundation-preparation--middle :deep(.cultivation-outlook) {
  margin: 0;
  padding: 0;
  border: 0;
}

.foundation-panel {
  display: grid;
  gap: 14px;
  min-width: 0;
  padding: 0;
  border: 0;
  background: transparent;
  color: #f1e5c9;
}
.foundation-panel p {
  line-height: 1.7;
  margin: 0.3em 0;
}
.foundation-panel .next-goal {
  background: #e8eadc;
  color: #203b31;
}
.foundation-panel small {
  display: block;
  color: #d6d2bb;
  line-height: 1.6;
}
.zhou-retry { display: flex; flex-wrap: wrap; gap: 6px; margin: 6px 0; }
.foundation-panel button {
  white-space: normal;
  height: auto;
  min-height: 44px;
  line-height: 1.6;
}
.foundation-options {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 240px), 1fr));
  gap: 12px;
}
.action-cost { color: #f2dfac; }
.action-risk { color: #ffd0a2; }
.action-details { font-size: 13px; }
.action-details summary { cursor: pointer; }
.foundation-options article {
  display: grid;
  gap: 4px;
}
/* Keep both ways through the gate visible before the full combat forecast. */
.foundation-panel :deep(.narrative-stage:has(.gate-plan)) {
  --story-inspector-max-height: max(290px, calc(100dvh - 310px));
}
.gate-plan + article > p { order: 1; margin: 0; }
.foundation-options.snow-decisions { gap: 5px; }
.snow-decisions article button { min-height: 36px; padding: 5px 7px; }
.inline-preparation-help { display: contents; }
.foundation-result {
  padding: 14px;
  background: #283d37;
  border-left: 3px solid #d8b96b;
  border-radius: 4px;
}
.foundation-ranks {
  padding-left: 24px;
  display: grid;
  gap: 12px;
}
.foundation-ranks li {
  padding: 12px;
  border: 1px solid #536460;
  border-radius: 8px;
}
.foundation-ranks .current {
  border-color: #ddbe75;
  background: #253b35;
}
.foundation-ranks .won {
  background: #24322c;
}
.foundation-duel {
  display: grid;
  grid-template-columns: minmax(90px, 30%) minmax(0, 1fr);
  align-items: center;
  gap: 18px;
}
.foundation-duel img {
  width: 100%;
  max-height: 280px;
  object-fit: contain;
}
.combat-figures :deep(.character-sprite) {
  height: 160px;
}
@media (max-width: 550px) {
  .foundation-duel {
    grid-template-columns: 100px 1fr;
    gap: 10px;
  }
  .foundation-panel {
    padding: 12px;
  }
  .foundation-duel h3 {
    font-size: 1rem;
  }
}
</style>
<style scoped>
.chapter-ending {
  padding: 22px;
  border: 1px solid #d8b96b;
  border-radius: 12px;
  background: #20382e;
}
.foundation-preparation {
  padding: 12px;
  border: 1px solid #788676;
  border-radius: 8px;
}
.foundation-preparation button {
  margin: 4px;
}

.foundation-panel button {
  background: #e8eadc;
  color: #203b31;
  border: 1px solid #a7b4a6;
  border-radius: 6px;
  padding: 8px 12px;
}
.foundation-panel .local-story {
  display: grid;
  gap: 12px;
}
.foundation-panel button small {
  color: inherit;
  line-height: 1.7;
}
</style>

<style scoped>
.scene-player {
  position: absolute;
  left: 14%;
  bottom: 12%;
  width: 20%;
  height: 48%;
  filter: drop-shadow(0 14px 12px #0009);
}
.encounter-portrait {
  float: left;
  width: 110px;
  max-height: 180px;
  object-fit: contain;
  margin: 0 14px 8px 0;
}
.inn-badger {position:absolute;left:68%;bottom:8%;width:clamp(80px,13%,135px);height:auto;pointer-events:none;transform:translateX(-50%) scaleX(-1);filter:drop-shadow(0 3px 2px #27211466);}
.inn-waypost {
  position:absolute;
  left:77%;
  bottom:21%;
  height:36%;
  width:auto;
  transform:translateX(-50%);
  pointer-events:none;
  filter:brightness(.8) saturate(.72) drop-shadow(2px 3px 2px #18201864);
}
.foundation-panel nav.destination-list {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  height: auto;
  gap: 10px;
  border: 0;
  margin: 0;
}
.foundation-panel nav.destination-list button small {
  display: block;
  color: #e2d6bc;
  font-size: .86em;
}
.foundation-panel nav.destination-list button {
  min-width: 0;
  padding: 7px 12px;
  line-height: 1.5;
  text-align: left;
}
.foundation-panel :deep(.narrative-stage) {
  min-width: 0;
}
/* The desk stands in front of the rotating workers, including the transparent edges of their sprites. */
.foundation-panel :deep(.narrative-hotspot[data-hotspot="estate-life"]) { z-index: 2; }
.foundation-panel :deep(.narrative-world:has([data-hotspot="smith"]) > .world-figures) {
  isolation: isolate;
}
</style>

<style scoped>
.scene-recent {
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  overflow: hidden;
  margin-top: 8px;
  color: #dfd4b9;
  font-size: 12px;
  line-height: 1.6;
}
</style>

<style scoped>
.foundation-panel :deep(.scene-actor:has(img[src*="/art/reunions/"])) {
  grid-template:100% / 100%; height:var(--snow-figure-height,43%); width:min(17%,220px);
}
.foundation-panel :deep(.scene-actor img[src*="/art/reunions/"]) {width:100%}
.foundation-panel :deep([data-hotspot="closure"] img[src*="/ji-"]),
.foundation-panel :deep([data-hotspot="snow-wenheng"] img:is([src$="-inspect.webp"],[src$="/wenheng.webp"])),
.foundation-panel :deep([data-hotspot="closure"] img[src$="-loop.webp"]),
.foundation-panel :deep(.scene-actor > .hotspot-actor[alt="闻岑"]),
.foundation-panel :deep(.scene-actor > .hotspot-actor[alt="岑霁"]) {transform:scaleX(-1);}
@media (min-width: 1400px) {
  .estate-yard :deep(.scene-actor) { height:clamp(270px,33vh,370px); width:min(18%,245px); }
}
.foundation-panel :deep(.narrative-world:has(.estate-pulse-contact) [data-hotspot="encounter"]:not(:focus-visible)) {opacity:0;}
@media (max-width: 700px) {
  :global(.later-story .story-location .foundation-panel .narrative-stage.journey-object-open.inspecting:not(.in-combat)) {
    grid-template-rows: clamp(215px, 31dvh, 270px) repeat(3, auto);
  }
  :global(.later-story .story-location .foundation-panel .narrative-stage.journey-object-open.inspecting:not(.in-combat) > .narrative-inspector) { grid-row: 2; }
  :global(.later-story .story-location .foundation-panel .narrative-stage.journey-object-open.inspecting:not(.in-combat) > .narrative-overview) { grid-row: 3; }
}
.field-battle :deep(.battle-inspector) {display:none;}
.field-battle-details {position:absolute;left:4%;top:20%;width:min(350px,40%);z-index:7;pointer-events:auto;color:#f4e7ca;background:#0c241eef;border:1px solid #b9a16d88;padding:8px 12px;}
.field-battle-details summary {cursor:pointer;}
.field-battle-details[open] {max-height:32%;overflow:auto;}
.field-battle-details p {font-size:13px;line-height:1.5;}
</style>

<style scoped>
@media (min-width: 901px) {
  .estate-order-open {
    --story-aside-width: clamp(415px, 35%, 500px);
    --story-inspector-max-height: calc(100dvh - 155px);
  }
  .low-field :deep(.combat-player), .low-field :deep(.combat-enemy) {
    height: 37%;
    bottom: 44%;
  }
  .low-field :deep(.combat-name) { bottom: -24px; }
  .low-field[data-stage*=":culmination:"] :deep(.combat-player) { left: 27%; bottom: 37%; }
  .well-fight :deep(.combat-player) { left: 17%; bottom: 41%; }
  .well-fight :deep(.combat-enemy::before) {
    content: "";
    position: absolute;
    bottom: -1%;
    height: 10%;
    width: 80%;
    border-radius: 50%;
    background: radial-gradient(ellipse,#0d2227bc 24%,#68bbae42 53%,#c2f6ee88 57%,transparent 65%);
  }
  .well-fight :deep(.combat-enemy::after) {
    content: "";
    position: absolute;
    bottom: 1%;
    height: 6%;
    width: 77%;
    border-radius: 50%;
    border-bottom: 2px solid #beede48c;
  }
  @media (prefers-reduced-motion:no-preference) {
    .well-fight :deep(.combat-field[data-phase="impact"] .combat-enemy::after) {
      animation: well-surge var(--impact-time) ease-out both;
    }
    @keyframes well-surge { to { scale:1.5 2; opacity:0; } }
  }
  .low-field :deep(.combat-bar) {
    max-height: calc(42% - 30px);
    padding-block: 9px;
    scrollbar-width: thin;
  }
  .low-field:not(.trial-board) :deep(.combat-commands:not(.art-commands):has(> button:nth-child(4):last-child)) {
    grid-template-columns: repeat(3, minmax(0,1fr)) minmax(132px,.65fr);
  }
  .low-field :deep(.combat-commands:not(.art-commands):has(> button:nth-child(4):last-child) .combat-retreat) {
    grid-column: auto;
    justify-self: stretch;
    align-content: center;
    white-space: normal;
  }
  .low-field :deep(.combat-tell), .low-field :deep(.combat-tabs) { margin: 3px 0; }
  .low-field :deep(.combat-vitals) { margin-bottom: 3px; }
  .low-field :deep(.combat-help) { margin: 2px 0; }
  .low-field .field-battle-details { width: 18%; top: 22%; left: 2%; box-sizing: border-box; }
  /* On the mountain gate painting the walkable snow begins below the walls. */
  [data-battle-site="snow"] :deep(.combat-player) {
    left: 23%;
    bottom: 27%;
    height: 36%;
  }
  [data-battle-site="snow"] :deep(.combat-player .combat-name),
  [data-battle-site="exit"] :deep(.combat-name) { bottom: 100%; }
  [data-battle-site="snow"] :deep(.combat-bar),
  [data-battle-site="exit"] :deep(.combat-bar) { max-height: 25%; }
  [data-battle-site="estate"] :deep(.combat-player) { left: 17%; bottom: 35%; }
  [data-battle-site="estate"] :deep(.combat-enemy) { bottom: 38%; }
  .low-field :deep(.battle-array) { top: 31%; }
  .low-field :deep(.longwind) { top: 25%; }
  .low-field :deep(.combat-art) { inset: 16% 27% 40%; }
}
/* Keep feet inside the painted circle and reserve the stairs for controls. */
@media (min-width: 1200px) {
  .foundation-panel :deep([data-stage^="journey:snow:"]) { --snow-figure-height: clamp(260px, 32vh, 380px); }
}
.frontier-bank, .inn-gate { --landscape-position:center bottom; }
@media (min-width: 901px) and (max-width: 1199px) {
  .foundation-panel :deep([data-stage^="journey:snow:"]) { --snow-figure-height: 205px; }
  .foundation-panel :deep([data-stage^="journey:snow:"] .foundation-world) {
    --field-actor-height: var(--snow-figure-height);
  }
}
.trial-board:not(.in-combat) :deep(.foundation-player) {left:34% !important;top:68% !important;height:40%}
.stone-ring :deep(.combat-field){inset:0;--combat-reach:38px}
.stone-ring :deep(.combat-player),.stone-ring :deep(.combat-enemy){bottom:34%;height:40%;width:23%}
.stone-ring :deep(.combat-player){left:24%}
.stone-ring :deep(.combat-enemy){right:24%}
.stone-ring :deep(.combat-bar){left:10%;right:10%;bottom:2.5%;padding:10px 18px;max-height:30%}
.stone-ring :deep(.combat-tell){margin:0 0 6px}
.stone-ring :deep(.combat-commands){grid-template-columns:repeat(4,minmax(0,1fr))}
.stone-ring :deep(.combat-commands .combat-retreat){grid-column:auto}
.stone-ring :deep(.combat-skip){left:82%}
@media(max-width:800px){
  .stone-ring :deep(.combat-bar){left:2%;right:2%;bottom:1%;padding:6px 10px}
  .stone-ring :deep(.combat-commands){grid-template-columns:repeat(2,minmax(0,1fr))}
}
.side-duel :deep(.combat-field:has([data-current="lift"]) .combat-enemy img){
  translate: 5% -2%;
  rotate: 8deg;
}
.side-duel :deep(.combat-field:has([data-current="fold"]) .combat-enemy img){
  transform-origin: 50% 97%;
  scale: 1.03 .94;
}
.flow-duel :deep(.combat-enemy::before) {
  content: ""; position: absolute; width: 84%; height: 23%; bottom: 15%;
  border-radius: 50%; border: 2px solid #d0e4c1ba;
  background: repeating-radial-gradient(ellipse at center, transparent 0 19%, #c3e6c397 21%, transparent 25%);
  box-shadow: 0 0 18px #bae3c384, inset 0 0 14px #a5c9be8c;
  transform: rotate(-12deg);
}
.flow-duel :deep(.combat-enemy .combat-name) { bottom: 43%; }
.well-trial :deep(.combat-enemy .combat-name) { bottom: 32%; }
.well-trial :deep(.combat-enemy .combat-loss) { top: 32%; right: 12%; }
.well-trial :deep(.combat-enemy .exchange-contact) { display: none; }
@media (min-width: 1100px) {
  .side-duel :deep(.combat-bar) {
    left: 56%; right: 2%; bottom: 6%; max-height: 70%; overflow-y: auto;
  }
  .side-duel :deep(.duel-plan:not(.running)) {
    left: 56%; right: 2%; width: auto; transform: none; bottom: 6%; max-height: 76%;
  }
  .side-duel :deep(.dual-mode .combat-commands:not(.art-commands)) {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .side-duel :deep(.combat-commands:has(> button:nth-child(3):last-child)) {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .side-duel :deep(.combat-skip) { left:84%; }
  .side-duel :deep(.combat-field) { right: 45%; --combat-reach: 34px; }
  .side-duel :deep(.combat-player), .side-duel :deep(.combat-enemy) {
    bottom: 13%; height: 43%; width: 37%;
  }
  .side-duel :deep(.combat-player) { left: 20%; }
  .side-duel :deep(.combat-enemy) { right: 3%; }
  .side-duel:not(.trial-board) :deep(.combat-player .combat-name),
  .side-duel:not(.trial-board,.flow-duel) :deep(.combat-enemy .combat-name) { bottom: -28px; }
  .side-duel[data-battle-site="deer"] :deep(.combat-player),
  .side-duel[data-battle-site="deer"] :deep(.combat-enemy) { bottom: 17%; }
  .side-duel[data-battle-site="moon"] :deep(.combat-enemy) { bottom: 19%; }
  .side-duel[data-battle-site="moon"] :deep(.combat-enemy img) {
    mask-image: linear-gradient(black 79%, #000b 90%, transparent 100%);
  }
  .side-duel[data-battle-site="moon"] :deep(.combat-enemy::before) {
    content: "";
    position: absolute;
    bottom: 5%;
    width: 94%;
    height: 10%;
    border-radius: 50%;
    border: 1px solid #bcedfecc;
    box-shadow: 0 0 12px #98d9f499, inset 0 0 7px #bbf5ff99;
  }
  .flow-duel :deep(.combat-enemy) { bottom: 34%; }
  .breathing-duel :deep(.combat-player) { left: 52%; bottom: 38%; height: 34%; }
  .breathing-duel :deep(.combat-enemy) { right: -3%; bottom: 21%; }
  .side-duel :deep(.battle-speech) { right: 3%; top: 24%; width: 45%; }
  /* The centre of the painted training ring is below the rear row of flags. */
  .trial-board.in-combat :deep(.combat-field) { left:8%;right:26%; }
  .trial-board.in-combat :deep(.combat-player),.trial-board.in-combat :deep(.combat-enemy) {bottom:38%;height:40%;width:24%}
  .trial-board.in-combat :deep(.combat-player) {left:19%}
  .trial-board.in-combat :deep(.combat-enemy) {right:19%}
  .trial-board.in-combat :deep(.combat-name) {bottom:-10%}
  .trial-board.in-combat :deep(.combat-bar) {left:65%;right:2%;bottom:4%;max-height:81%}
  .trial-board.in-combat :deep(.combat-bar .combat-commands:not(.art-commands)) {grid-template-columns:repeat(2,minmax(0,1fr))}
  .trial-board.in-combat :deep(.combat-skip) {left:50%}
  .trial-board.in-combat :deep(.battle-speech) {top:2%;right:22%;padding-block:6px}
  .trial-board.in-combat .field-battle-details {width:15%;left:1%;top:21%}
  .well-trial :deep(.combat-bar) { left: 4%; right: auto; width: 33%; bottom: 6%; max-height: 64%; }
  .well-trial :deep(.combat-commands) { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .well-trial :deep(.combat-player) { left: 39%; bottom: 20%; height: 40%; width: 18%; }
  .well-trial :deep(.combat-player .combat-name) { bottom: -28px; }
  .well-trial :deep(.combat-enemy) { right: 21%; bottom: 26%; height: 22%; width: 18%; }
  .well-trial :deep(.combat-skip) { left: 82%; }
}
</style>

<style>
@media (min-width: 601px) {
  body:has(.foundation-panel .frontier-inscription) .receipt-dock { left: 20px; right: auto; bottom: 70px; width: min(340px, 40vw); }
}
</style>

<style scoped>
.foundation-panel button.scout-basket {position:absolute;left:calc(70% - 62px);top:89%;width:72px;transform:translate(-50%,-100%);padding:0;min-width:0;border:0;background:none;z-index:3;pointer-events:auto;filter:drop-shadow(0 6px 5px #0009)}
.foundation-panel button.scout-basket:disabled {opacity:1;cursor:default;background:transparent;border:none}
.scout-basket:enabled:is(:hover,:focus-visible) {filter:drop-shadow(0 0 6px #ffda82)}
.scout-basket img {display:block;width:100%}
.scout-basket img+img {position:absolute;left:0;top:5%;width:55%;rotate:-15deg}
.scout-return {display:grid;gap:6px}
.scout-return p {margin:0;line-height:1.5}
.foundation-panel .scout-return button {min-height:36px;padding:4px 8px}
.foundation-panel :deep(.hotspot-actor[src*="stay-apprentice-"]) {transform:scaleX(-1)}
.board-gift-marker { position:absolute; left:27.5%; top:53%; width:3%; min-width:20px; height:21%; display:grid; place-items:center; color:#44371f; border-block:3px solid #776447; background:linear-gradient(95deg,#ab946e,#e5d3a4 20%,#d6bf8c 88%,#8d7954); box-shadow:2px 3px 4px #28261b88; transform:rotate(-3deg); pointer-events:none; }
.board-gift-marker span { writing-mode:vertical-rl; font:600 clamp(10px,1vw,16px)/1.05 serif; letter-spacing:.18em; }
</style>
