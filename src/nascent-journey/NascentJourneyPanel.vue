<script setup lang="ts">
import { chronicleActionError, pearRecord } from "../proof-chronicle/rules";
import { firstAnswer } from "../qi-journey/first-answer";
import { homeYears } from "../proof-chronicle/home-years";
import { cartMark } from "./cart-legacy";
import { mayEndow, gateChances } from "./gate-witness";
import { suAttire } from "../presentation/su-attire";
import SeasonAir from "../world-revisits/SeasonAir.vue";
import { estateBackdrop } from "../world-revisits/estate-work";
import { estateGeneration } from "../world-revisits/seasons";
import { useSnowPassCast } from "./use-snow-pass-cast";
import { snowPassTracks } from "./pilgrimage";
import { oldSiteRecord } from "./old-site-record";
import OldSiteField from "./OldSiteField.vue";
import { lessons } from "./field-lessons";
import { tideSource } from "./tide-inheritance";
import { pupilAt } from "./pupils";
import { farewellLead, lessonLead, nightWatchLead, returnTrails } from "./lesson-lead";
import { siteHere, oldPoints } from "./old-site-points";
import type { OldSite } from "./old-sites";
import HearingScene from "./hearing/HearingScene.vue";
import { mayAttend } from "./hearing/rules";
import { owes } from "./hearing/record";
import WarScene from "./war/WarScene.vue";
import {pennant} from "./war/omens";
import {tower} from "./war/rules";
import {councilTitle} from "./war/story";
import FourthScene from "./fourth/FourthScene.vue";
import {available as fourthAvailable,isTurn,exchanges} from "./fourth/record";
import {heRound} from "./fourth/bout";
import RuanScene from "./ruan/RuanScene.vue";
import {available as ruanAvailable,isExchange,turns} from "./ruan/record";
import {ruanRound} from "./ruan/bout";
import YoungSwordBout from "./YoungSwordBout.vue";
import { peoplePoints } from "./people-points";
import SkyRoad from "./SkyRoad.vue";
import {nextSky,secretAt} from "./sky-road";
import {nascentJourneyQuote} from "./rules";
import { computed, nextTick, onBeforeUnmount, ref, shallowRef, watch } from "vue";
import type { State } from "../world";
import NarrativeStage from "../scene2d/NarrativeStage.vue";
import { useSceneApproach } from "../scene2d/use-scene-approach";
import { useActorPlayback } from "../presentation/actor-action/use-actor-playback";
import { provideBattleTempo } from "../scene2d/combat/battle-tempo";
import type { BattleState, Move } from "../combat";
import ValleyCurrent from "./ValleyCurrent.vue";
import { isValleyArt, type ValleyArt } from "./valley-mastery";
import { isWitnessRead, queRemaining, youngSwordMoves, youngSwordRound, type PeopleMove } from "./old-acquaintances";
import { starExchange, type StarAction, type StarFight } from "./star-recovery";
import { journeyBattleReceipt } from './battle-aftermath';
import { nascentLandmark } from "./landmark";
import { nascentCap } from "./growth";
import { boatLetter, type NascentJourneyAction, type NascentJourneyMove } from "./rules";
import { forgePoints, orchardBankArt, quayPoints, placeArt, placePoints, starts, terraceArt, withJourneyActor, type JourneyPoint } from "./scene-points";
import { ferryDispatch, nascentJourneyView } from "./view";
import { nascentEvidenceCount } from "./growth";
import { voyageDescription } from "./voyage-view";
import { furnaceOutcome } from "./furnace";
import { worksGoal } from "./works-view";
import { ridgeSkiffRecord, ridgeSkiffTell } from "./gate";
import { gateRoad } from "./gate-ui";
import { atSuWater, innerMouth, isSuMove, stationGreeting, suReading, suReturnReading, suStationReading, suWatchReading } from "./su-return";
import { trialReadings } from "./tide-readings";
import StarBridge from "./StarBridge.vue";
import RidgeFord from "./RidgeFord.vue";
import WorksChooser from "./WorksChooser.vue";
import { afterPage, afterReading } from "./su-afterword";
import { beaconWorksReading, lockConvoyReading } from "./fullworks-view";
import SuReturnBoat from "./SuReturnBoat.vue";
import EndingStage from "./EndingStage.vue";
import JourneyWorld from "./JourneyWorld.vue";
import WitnessField from "./WitnessField.vue";

const props = withDefaults(defineProps<{ game: State; busy?: boolean }>(), { busy: false });
const skyRoad = ref<InstanceType<typeof SkyRoad>>();
const emit = defineEmits<{ act: [intent: {type:"nascentJourney"; action:NascentJourneyAction}]; record: [intent: {type:"proofChronicle"; action:{kind:"pear"; choice:"pearKnot"|"pearBook"}}]; cultivate: []; sea: []; outcomeHold: [active: boolean] }>();
const j = computed(() => props.game.nascentJourney);
const view = computed(() => nascentJourneyView(props.game));
const location = computed(() => j.value.location);
const selected = ref("");
const pear = computed(() => pearRecord(props.game));
const canMeasure = computed(() => location.value === "orchard" && !chronicleActionError(props.game, {kind:"pear",choice:"pearBook"}));
const thread = ref<"loose" | "wrapped" | "tight">("loose");
watch([selected, location], () => { thread.value = "loose"; });
const field=ref<OldSite>();
const endingOpen = ref(false);
const atSnowPass = ref(false);
const journeyStage = ref<InstanceType<typeof NarrativeStage>>();
async function refocusLandmark(id: "old-landmark" | "ending-desk") {
  await nextTick();
  const scene = journeyStage.value?.$el as HTMLElement | undefined;
  scene?.querySelector<HTMLButtonElement>(`[data-hotspot="${id}"]`)?.focus({ preventScroll: true });
}
function leaveOldSite() {
  field.value = undefined;
  void refocusLandmark("old-landmark");
}
function leaveEndingDesk() {
  endingOpen.value = false;
  void refocusLandmark("ending-desk");
}
async function returnToSnowPass() {
  atSnowPass.value = true;
  await nextTick();
  const scene = journeyStage.value?.$el as HTMLElement | undefined;
  const ruler = scene?.querySelector<HTMLButtonElement>('[data-hotspot="yu-scale"]');
  (ruler ?? scene?.querySelector<HTMLButtonElement>('[data-hotspot="ridge-ford"]'))?.focus({ preventScroll: true });
}
type ClosingExchange =
  | { kind: "star"; fight: StarFight; art?: StarAction["art"]; move?: Move; target?: StarAction["target"] }
  | { kind: "sword"; fourth?:boolean; ruan?:boolean; battle: BattleState; move?: Move };
const closing = useActorPlayback<boolean>();
// The chapter holds the last frame while the child command bar unmounts.
const battleTempo = provideBattleTempo();
function holdExchange(ms: number) {
  const speed = battleTempo.rate.value;
  if (speed) closing.play([{ value: true, durationMs: ms / speed }]);
}
const aftermath = shallowRef<{ exchange: ClosingExchange; receipt: ReturnType<typeof journeyBattleReceipt> }>();
const gateHold = ref(false);
watch(() => !!aftermath.value || gateHold.value, active => emit('outcomeHold', active), { flush: 'sync' });
onBeforeUnmount(() => emit('outcomeHold', false));
const closingStar = computed(() => aftermath.value?.exchange.kind === "star" ? aftermath.value.exchange : undefined);
const closingSword = computed(() => aftermath.value?.exchange.kind === "sword" ? aftermath.value.exchange : undefined);
const visibleOutcome = computed(() => closing.frame.value ? undefined : aftermath.value?.receipt);
const liveFight = (game: State) => !!(game.nascentJourney.starRecovery?.fight || game.nascentJourney.people?.duel || game.nascentJourney.ruan?.duel || game.nascentJourney.fourth?.duel);
let start = props.game;
let resumed = liveFight(start);
function continueFromBattle() {
  aftermath.value = undefined;
}
const valleyCast = useActorPlayback<ValleyArt>();
let submitted: { game: State; action: NascentJourneyAction } | undefined;
function fightAction(intent: { type: "nascentJourney"; action: NascentJourneyAction }) {
  submitted = { game: props.game, action: intent.action };
  emit("act", intent);
}
watch(() => props.busy, busy => { if (!busy) submitted = undefined; }, { flush: 'post' });
watch(() => props.game, (next, previous) => {
  const action = submitted?.game === previous ? submitted.action : undefined;
  submitted = undefined;
  closing.stop();
  aftermath.value = undefined;
  if (!liveFight(previous)) {
    start = previous;
    resumed = false;
  }
  valleyCast.stop();
  if (!action) return;
  if (isValleyArt(action.kind) && !previous.nascentJourney.valley.lured && next.nascentJourney.valley.lured) {
    valleyCast.play([{value:action.kind,durationMs:2100}]);
    return;
  }
  if (isWitnessRead(action.kind)) {
    witnessReadout.value = next.nascentJourney.note;
    response.value = "";
    return;
  }
  const star = previous.nascentJourney.starRecovery?.fight;
  if (star && !next.nascentJourney.starRecovery?.fight) {
    if (action.kind === 'leaveStar') {
      aftermath.value = { exchange: { kind: 'star', fight: star }, receipt: journeyBattleReceipt(start, next, resumed, star.mode, 'neutral') };
    } else if (action.kind === 'starTurn' && action.move) {
      const round = starExchange(previous, star, action);
      const failed = star.mode === 'spar' ? round.afterHit + round.guardHeal <= 0 : /返标熄灭|标绳松脱/.test(next.nascentJourney.note);
      aftermath.value = {
        exchange: { kind: 'star', fight: star, move: action.move, art: action.art, target: action.target },
        receipt: journeyBattleReceipt(start, next, resumed, star.mode, failed ? 'warning' : 'success'),
      };
      holdExchange(560);
    }
  }
  const he=previous.nascentJourney.fourth?.duel;
  if(he&&!next.nascentJourney.fourth?.duel){
    const move=isTurn(action.kind)?exchanges[action.kind]:undefined;
    const round=move&&heRound(previous,move,action.art);
    aftermath.value={exchange:{kind:"sword",fourth:true,battle:round?.battle??he,move},
      receipt:journeyBattleReceipt(start,next,resumed,"fourth",!move?"neutral":round?.outcome==="win"?"success":"warning")};
    if(move)holdExchange(960);
    return;
  }
  const ruan = previous.nascentJourney.ruan?.duel;
  if(ruan&&!next.nascentJourney.ruan?.duel){
    const move=isExchange(action.kind)?turns[action.kind]:undefined;
    const round=move&&ruanRound(previous,move,action.art);
    aftermath.value={exchange:{kind:"sword",ruan:true,battle:round?.battle??ruan,move},
      receipt:journeyBattleReceipt(start,next,resumed,"ruan",!move?"neutral":round?.outcome==="win"?"success":"warning")};
    if(move)holdExchange(960);
    return;
  }
  const sword = previous.nascentJourney.people?.duel;
  if (sword && !next.nascentJourney.people?.duel) {
    if (action.kind === 'endYoungBout') {
      aftermath.value = { exchange: { kind: 'sword', battle: sword }, receipt: journeyBattleReceipt(start, next, resumed, 'sword', 'neutral') };
    } else {
      const move = youngSwordMoves[action.kind as PeopleMove];
      const final = move && youngSwordRound(previous, move, action.art);
      if (final && final.outcome !== 'ongoing') {
        aftermath.value = {
          exchange: { kind: 'sword', battle: final.battle, move },
          receipt: journeyBattleReceipt(start, next, resumed, 'sword', final.outcome === 'win' ? 'success' : 'warning'),
        };
        holdExchange(960);
      }
    }
  }
});
const hearingOpen = ref(false);
const flag=computed(()=>pennant(props.game));
const warOpen=ref(!!props.game.nascentJourney.war?.fight);
const fourthOpen=ref(!!props.game.nascentJourney.fourth?.duel);
const ruanOpen=ref(!!props.game.nascentJourney.ruan?.duel);
const mustFinishEnding = computed(()=>!!j.value.ending.snapshot || ["teach","ascend"].includes(j.value.ending.outcome));
const hasDesk = computed(()=>j.value.pilgrimage.monument && ["home","gate"].includes(location.value));
const endingDesk = computed<JourneyPoint>(()=>({id:"ending-desk",label:j.value.ending.outcome === "stay" ? "此生归卷" : location.value === "home" ? "归卷书案" : "门前勘尺",
  x:location.value==="home"?58:70,y:location.value==="home"?69:52,foot:{x:55,y:83},actions:[]}));
const nearForge = ref(location.value === "furnace" && (j.value.furnace.fixed || j.value.furnace.reading));
const atQuay = ref(location.value === "ferry" && j.value.voyage.pair !== "none");
const trialOpen = computed(() => j.value.growth.cultivation >= 600 && nascentEvidenceCount(j.value) >= 2);
const tidalScene = computed(() => (location.value === "ferry" && atQuay.value) || location.value === "trialBank");
const readings = computed(() => trialReadings(j.value));
const remote = computed(() => props.game.outerSea.location !== "ferry");
const away = computed(() => remote.value ? nascentLandmark(props.game) : undefined);
const description = computed(() => {
  if (remote.value) return j.value.boat.landed ? "旧缆还在，一摸便有盐霜落下。循熟悉的海路可以回古渡。" : ferryDispatch(j.value);
  if (studentHere.value) return studentHere.value.text;
  if (location.value === "home" && lead.value && j.value.growth.cultivation === lead.value.expiry) {
    const cap = lead.value.site === "ruler";
    return cap ? "两岸已稳。归一收念前，江中还有一声晚钟。循倒影仍可悟招，婴元已满。" :
      "婴元已满。蒲团上可合脉收功。" + lead.value.sign + "还在案边，此时赶去还来得及传艺。";
  }
  if (location.value === "pass" && j.value.people?.luReply && !j.value.people.tide &&
      tideSource(props.game) && j.value.boat.landed && !j.value.ending.snapshot)
    return "掌尺棚里，歪篓旁空着一块。古渡拓来的旧样，长短恰好。";
  return atQuay.value && location.value === "ferry" && !j.value.gate.opened ? voyageDescription(j.value) : view.value.description;
});
const image = computed(() => {
  if (away.value) return away.value.image;
  if (location.value === "estate") return estateBackdrop(estateGeneration(props.game)) ?? placeArt.estate;
  if (atQuay.value && location.value === "ferry") return "/art/nascent-journey/trial-quay.webp";
  if (location.value === "trialBank" && j.value.voyage.bank === "orchard") return orchardBankArt;
  if (nearForge.value && location.value === "furnace") return terraceArt;
  return placeArt[location.value];
});
const response = ref("");
const witnessReadout = ref("");
const actor = useSceneApproach({ animated: () => true, initial: starts[location.value] });
const { position, moving, frame, facing } = actor;
const openedPass = computed(() => !remote.value && location.value === "pass" && j.value.pilgrimage.monument
  ? j.value.pilgrimage.pass : undefined);
const { casting, airborne } = useSnowPassCast(openedPass, moving);

const trail: JourneyPoint = { id:"trail", label:"未竟的行程", x:52,y:57,foot:{x:46,y:78},actions:["continueTravel"] };
function returnPoint(point: JourneyPoint): JourneyPoint {
  if (point.id !== "su-after" || j.value.ending.outcome !== "stay") return point;
  const page = afterPage(j.value);
  if (!page) return point;
  const { suAfter, chart } = j.value.ending.legacy;
  const bank = { ...point, label: page.focus, foot: { x: 59, y: 93 } };
  if (suAfter === "moored") return {
    ...bank, x: 58, y: 91, label: chart?.handoff === "ready" ? "远测私图" : "药驿公图",
    reading: afterReading(props.game), landmark: true,
  };
  if (suAfter && atSuWater(props.game)) return { ...bank, reading: afterReading(props.game), landmark: true };
  return bank;
}

function surveyMouths(points:JourneyPoint[]):JourneyPoint[] {
  const chart = j.value.ending.legacy.chart;
  if (!chart && view.value.actions.some(a => a.kind === "inspectSuStation")) {
    return points.map(p => p.id === "su-station"
      ? withJourneyActor({ ...p, speech: stationGreeting(props.game) },
        "苏婉宁", suAttire.tide, atQuay.value ? 58 : 62, atQuay.value ? 90 : 50)
      : p);
  }
  const record = suStationReading(props.game);
  if (record) {
    const copied = chart?.station === "copied" || chart?.station === "salvaged";
    const chartPoint = atQuay.value ? { x: 67, y: 90, foot: { x: 61, y: 95 } } : { x: 56, y: 49 };
    return points.map(p => p.id === "su-station"
      ? { ...p, reading: record, landmark: true, ...(copied ? { ...chartPoint, label: "沉驿逆尺拓片" } : {}) }
      : p);
  }
  if (!chart || chart.station !== "sounding" || chart.grounded || !view.value.actions.some(a => a.kind === "suPostInner")) return points;
  return points.flatMap(p => p.id !== "su-station" ? [p] : [
    {...p, id:"su-inner",label:"旧驿 · 内眼",x:50,y:57,foot:{x:49,y:79},actions:["suPostInner"]},
    {...p, id:"su-outer",label:"旧驿 · 外口",x:73,y:45,foot:{x:67,y:76},actions:["suPostOuter"]},
  ]);
}
const queAtForge = computed(() => !j.value.furnace.recalled && queRemaining(props.game) > 0);
function trialGauge(point: JourneyPoint): JourneyPoint {
  if (j.value.gate.opened || !["gauge", "far-gauge"].includes(point.id)) return point;
  const far = point.id === "far-gauge";
  const reading = far ? readings.value.farText : readings.value.nearText;
  const orchard = j.value.voyage.bank === "orchard";
  return { ...point, x: far ? (orchard ? 67 : 73) : 14, y: far ? (orchard ? 52 : 54) : 62,
    ...(reading ? { reading: [readings.value.nearText, readings.value.farText].filter(Boolean).join(" "), landmark: true } : {}) };
}
const nightWatch = computed(() => nightWatchLead(props.game));
const lead = computed(() => lessonLead(props.game));
const returns = computed(() => returnTrails(props.game));
const pupilRoad = computed(() => returns.value.find(r => r.site));
const luRoad = computed(() => returns.value.find(r => !r.site));
const localTrail = computed(() => pupilRoad.value?.site ?? lead.value?.trail);
const passbound = computed(() => luRoad.value?.kind === "visitPass");
const letterSign = computed(() => {
  const sign = lead.value?.sign;
  if (lead.value?.kind !== "visitFerry") return sign;
  const other = pupilRoad.value?.kind === "visitFerry" ? pupilRoad.value : !passbound.value && luRoad.value;
  return other ? sign + " · " + other.sign : sign;
});
const leadSlot = computed(() => lead.value?.kind === "visitSwordyard" ? "prop-swordyard-road" : "prop-dispatch");
const studentHere = computed(() => {
  const pupil = pupilAt(props.game);
  return pupil?.canLearn && lessons[pupil.form].site === siteHere(j.value) ? pupil : undefined;
});
const lessonHere = computed(() => {
  const site = siteHere(j.value);
  const hint = lead.value;
  if (studentHere.value) return site;
  return hint?.ready && (hint.site === site || hint.missing === site) ? site : undefined;
});
const landmarks = computed(() => {
  const hint = lead.value;
  const chances = gateChances(props.game);
  const dispatchPoint = (point: JourneyPoint) => ({ ...point,
    label: j.value.boat.landed ? "古渡旧缆" : point.label,
    reading: ferryDispatch(j.value),
  });
  if (remote.value) return [dispatchPoint(placePoints.home.find(p=>p.id==="dispatch")!)];
  if (j.value.travel) return [trail];
  if (atQuay.value && location.value === "ferry") {
    const road = gateRoad(j.value);
    return surveyMouths([...quayPoints,...oldPoints(j.value, studentHere.value?.sign),...peoplePoints(props.game)]).map(p => {
      if (p.id === "quay-return" && localTrail.value === "shed")
        return { ...p, label: "沿岸回归舟 · 断潮山水痕" };
      if (localTrail.value === "pear" && p.id === "works-road" && road?.moves.includes("visitOrchard"))
        return { ...p, label: pupilRoad.value?.sign ?? road.label+" · 早梨", labelOnly:true, actions: road.moves, reading: pupilRoad.value?.reading ?? "梨枝从工地上游捎来，石墙外的泥还带着热气。" };
      if (localTrail.value === "pear" && p.id === "quay-return" && !road?.moves.includes("visitOrchard"))
        return { ...p, label: j.value.boat.letter || j.value.boat.tree ? "沿岸回归舟 · 旧梨园" : "沿岸回归舟 · 船尾家书" };
      if (p.id === "quay-return" && passbound.value)
        return {...p, label:"沿岸回归舟 · 静室转青嶂"};
      if (p.id === "quay-return" && !j.value.boat.tree) {
        const clue = j.value.boat.letter ? "循信访梨园" : "船尾露出一角封纸";
        return { ...p, label: p.label + " · " + clue };
      }
      if (p.id === "works-road" && road) return {...p, label:road.label, actions:road.moves};
      if (p.id === "su-helm" && j.value.ending.legacy.chart && j.value.ending.legacy.pilot === "none" && atSuWater(props.game)) {
        const speech = "这回我试着让神识穿过水门。那头的归标，你替我看一眼。";
        if (j.value.fullWorks.phase >= 3) return withJourneyActor({ ...p, speech }, "苏婉宁", suAttire.tide, 58, 90);
        return { ...p, speech, label: "苏婉宁 · 测舟", speaker: "苏婉宁", kind: "person" as const, hitArea: { x: 58, y: 76.5, width: 9, height: 27 } };
      }
      return p;
    }).map(trialGauge).map(returnPoint)
      .filter(p => p.reading || p.id === "old-landmark" || p.id === "quay-return" || p.id === "works-plan" && j.value.gate.solved && !j.value.works.complete || view.value.actions.some(a => p.actions.includes(a.kind)));
  }
  const points = nearForge.value && location.value === "furnace" ? forgePoints : placePoints[location.value];
  const f = j.value.furnace;
  const situated = surveyMouths(points).map(trialGauge).map(returnPoint).filter(p => p.id !== "que-forge" || f.turned).map(p => {
    if (p.id === "root" && (canMeasure.value || pear.value)) return {
      ...p, foot:{x:54,y:83}, label: !pear.value ? "老梨树 · 取青线量树"
        : pear.value.fact === "pearBook" ? "老梨树 · 谱上墨迹" : "老梨树 · 旧尺结",
      reading: pear.value ? "量树那年，离乡已有" + Math.floor(pear.value.month / 12) + "载。" : "老树靠水的一面，树皮被一代代攀树的孩子磨得发亮。",
    };
    if (location.value === "home") {
      if (p.id === "swordyard-road" && nightWatch.value)
        return { ...p, label:"值夜弟子的湿绳", reading:nightWatch.value };
      const leg = p.id === "ridge" ? "visitPass" : p.id === "swordyard-road" ? "visitSwordyard" : p.id === "dispatch" ? "visitFerry" : undefined;
      const messages = leg && returns.value.filter(r => r.kind === leg);
      if (messages?.length) {
        const common = hint && hint.kind === leg;
        const label = common ? letterSign.value ?? hint.sign : messages.map(r => r.sign).join(" · ");
        const reading = common ? hint.reading : messages.map(r => r.reading).join("");
        return { ...p, label, reading,
          ...(p.id === "dispatch" && hint?.kind !== "visitSwordyard" ? { x:61, y:42,foot:{x:52,y:76} } : {}) };
      }
    }
    if (hint && location.value === "home") {
      if ((hint.site === "lamp" ? "swordyard-road" : "dispatch") === p.id)
        return { ...p, x: 61, y: 42, foot: {x: 52, y: 76}, label: hint.sign, reading: hint.reading };
      if (hint.missing === "lamp" && p.id === "swordyard-road")
        return {...p, label:"剑院木料账 · 断桩", reading:"青岳宗寄来一截断桩。背后的纸灯只离剑痕半掌。"};
    }
    if (p.id === "dispatch") return dispatchPoint(p);
    if (p.id === "moor" && passbound.value && localTrail.value !== "pear")
      return {...p, label:"系舟石埠 · 静室转青嶂", labelOnly:true};
    if (localTrail.value === "shed" && p.id === "valley-flight")
      return { ...p, label: pupilRoad.value ? "断潮山 · 石生的石片" : "断潮山水痕 · 蛇蜕", labelOnly:true, reading: pupilRoad.value?.reading ?? "蛇蜕里裹着几粒白沙，和山阴泉口的一样。" };
    if (localTrail.value === "pear" && p.id === "moor" && p.actions.includes("visitOrchard"))
      return { ...p, label:"系舟石埠 · 旧梨园", labelOnly:true };
    if (p.id === "prow" && j.value.boat.blade && !j.value.boat.lifted)
      return { ...p, reading: "残刃嵌回船骨上的旧痕。近岸与对岸的渡灯都亮着，船工又撑起了篙。" };
    if (p.id === "names" && j.value.boat.inscription)
      return { ...p, reading: "擦去盐霜的地方露着十一枚签押。拓本末行写着「归者一人」，旁边那枚炉印指向回星墟。" };
    if (p.id === "cabin") {
      const boat = j.value.boat;
      if (boat.tree) return { ...p, reading: "舱底是收过旧信的木匣。信里问的那棵梨树，你已经见过，旧根上接了新枝。" };
      if (boat.letter) return { ...p, label: "船尾舱口 · 药乡水路", actions: ["visitOrchard"],
        reading: boatLetter };
      return { ...p, label: "船尾舱口 · 湿透的封纸",
        reading: "旧木匣的铜锁锈断了。一角封纸粘在匣沿，墨迹洇开，只剩一个「梨」字。" };
    }
    if (p.id === "beacon-traveler")
      return withJourneyActor({ ...p, speechTurns: ["我抄了半天，一阵风险些把纸刮走。", "道友，碑背那条细线是你刻的么？我想自己走走看。"] },
        "测路人", "/art/characters/hero-female.webp", 57, 81);
    const worksReading = lockConvoyReading(j.value, p.id) ?? beaconWorksReading(j.value, p.id);
    if (worksReading) return { ...p, reading: worksReading, landmark: true,
      labelOnly: p.id === "star-foil" || p.id === "back-chart" || p.labelOnly };
    if (p.id === "que-forge") {
      const reading = furnaceOutcome(f);
      if (!queAtForge.value) return { ...p, actions: [], label: "炉脚的返识绳", landmark: true, reading:
        "返识绳的绳头盘在炉脚，另一头垂向盘背。" + (reading || "半张旧炉图压在石上，图角的药瓶只剩封蜡。") };
      const speech = reading ? "火落定了。你先把神念收回来，绳还在脚边。" : "我守着另一盘，你看这一炉火怎么分？快拿个主意，火可不等人。";
      return withJourneyActor({ ...p, speech, ...(reading ? { reading } : {}) }, "阙行舟", "/art/nascent-journey/que-xingzhou.webp", 80, 85);
    }
    if (p.id === "rings" && f.outcome !== "none") return { ...p, reading: furnaceOutcome(f), landmark: true };
    if (p.id === "stone-back" && !j.value.steles.inside && j.value.steles.layers >= 2)
      return { ...p, reading: voyageDescription(j.value), landmark: true };
    if (p.id === "mouth" && queRemaining(props.game) <= 0) return { ...p, actions: [...p.actions, "shareFlame"] };
    if (p.id === "remedy-trader" && j.value.valley.lured && j.value.valley.outcome === "none" && queRemaining(props.game) > 0) {
      const speech = j.value.people?.trail === "tracks"
        ? "你倒追得快，我这瓶口还没封呢。帮我分稳了药性，我拿药引换。"
        : "道友，泉边那枚药熟透了吧？我出药引，分我半枚，成么？";
      return withJourneyActor({ ...p, speech }, "阙行舟", "/art/nascent-journey/que-xingzhou.webp", 42, 68);
    }
    if (p.id === "root-bed" && j.value.valley.outcome !== "none") return { ...p, reading: voyageDescription(j.value), landmark: true };
    if (p.id === "su-signal") {
      const reading = suReturnReading(props.game);
      if (reading && j.value.ending.legacy.pilot !== "returned") return { ...p, reading, landmark: true };
      if (reading) {
        const { chart, pact } = j.value.ending.legacy;
        const record = { ...p, reading, label: "归程图", x: 59, y: 82, foot: { x: 65, y: 91 } };
        if (!atSuWater(props.game) || j.value.voyage.domain || j.value.fullWorks.phase >= 3) return { ...record, landmark: true };
        const speech = pact === "none" && chart?.handoff === "ready"
          ? "钟一响我差点又去掐诀。手才抬起来，水门已经合上了。"
          : pact === "none" && chart?.handoff === "missed"
            ? "刚才那道逆潮我封住了。下月水门重开，让他再试一回。"
            : "来，替我按住图角。我给你指指回汊里最窄的一段。";
        return { ...record, speech, label: "苏婉宁 · 归程图", speaker: "苏婉宁", kind: "person" as const, hitArea: { x: 58, y: 67.5, width: 9, height: 27 } };
      }
    }
    if (p.id === "su-watch") {
      const handoff = j.value.ending.legacy.chart?.handoff;
      const reading = suWatchReading(props.game);
      if (handoff === "ready") return { ...p, reading, label: "水门阵图", x: 73, y: 85, foot: { x: 66, y: 92 }, labelOnly: true, landmark: true };
      const speech = handoff === "missed" ? "钟一响，我手都僵了。下回得看清阵眼再落诀。"
        : "师父让我自己合阵。前辈，哪一声钟响时落诀才好？";
      return withJourneyActor({ ...p, speech, ...(reading ? { reading } : {}) },
        "掌舟学徒", "/art/nascent-journey/stay-apprentice-wait.webp", 42, 83);
    }
    if (location.value === "trialBank" && p.id === "downstream" && j.value.voyage.pair === "forgeRoot") return {...p, x: j.value.voyage.bank === "orchard" ? 78 : 31, y:55, label:"水下根须"};
    if (location.value === "gate" && p.id === "gate-skiff" && j.value.gate.ridgeSkiff && j.value.gate.ridgeSkiff!=="drifting") {
      if (j.value.gate.ridgeSkiff==="dial") return {...p,label:"石阶上的铜流盘",x:37,y:62};
      if (j.value.gate.ridgeSkiff==="hull") return {...p,label:"卸盘的轻舟",x:40,y:59};
      const moored=j.value.gate.ridgeSkiff==="moored";
      return {...p,label:moored?"系回的测流艇":"闸脚碎艇",x:moored?40:73,y:moored?59:64};
    }
    if (p.id==="gate-winch" && mayEndow(props.game)) return {...p,label:"承闸铜盘 · 续守"};
    const chance = chances.find(a => a.point === p.id);
    if (chance && p.id === chance.point && p.id !== "gate-bank") return {...p,label:chance.target};
    if (location.value === "gate" && p.id === "gate-bank") return { ...p, x:j.value.voyage.bank === "ridge" ? 24 : 78, label:chance?.point===p.id ? chance.target : j.value.voyage.bank === "ridge" ? "古渡岸工" : "药乡岸工" };
    return p;
  });
  situated.push(...oldPoints(j.value, studentHere.value?.sign),...peoplePoints(props.game));
  if(location.value==="ferry" && ruanAvailable(props.game)&&!j.value.ruan?.end) situated.push(withJourneyActor({id:"ruan",label:"灯下问剑",reading:"她将一盏旧灯放在船侧。",actions:[],x:45,y:43,foot:{x:36,y:56}},"阮芷","/art/shadow-trail/ruan-zhi.webp",45,56));
  if(fourthAvailable(props.game)){
    const quay=location.value==="ferry";
    const x=quay?45:nearForge.value?19:72, y=quay?56:nearForge.value?68:62;
    if(!quay) situated.push({id:"fourth",label:"第四舟",reading:"船舷一角系着澄渊宗的绶带。",actions:[],landmark:true,x,y,foot:{x:x-7,y},hitArea:{x,y,width:15,height:12}});
    else situated.push(withJourneyActor({id:"fourth",label:"第四舟",reading:"同探帖角压着一枚长老印。",actions:[],x,y:y-12,foot:{x:x-7,y}},"贺崇","/art/secret-pact/he-chong-field-v1.webp",x,y));
  }
  if (mayAttend(props.game)) {
    const h = j.value.hearing;
    if (location.value==="ferry" && (!h?.decision || owes(h))) {
      situated.push({id:"hearing",label:owes(h)?"澄渊宗 · 交还船债":"两宗公议",reading:"案卷青封未拆。",actions:[],landmark:true,x:44,y:50,foot:{x:39,y:60},hitArea:{x:44,y:50,width:9,height:11}});
    } else if (location.value==="furnace" && h?.decision && !h.prize) {
      const x=nearForge.value?20:72, y=nearForge.value?63:48;
      situated.push({id:"hearing",label:"鸣潮密库",reading:"铜牌隐隐作响。",actions:[],landmark:true,x,y,foot:{x,y:78},hitArea:{x,y,width:9,height:11}});
    }
  }
  if(tower(props.game)){
    const x=location.value==="gate"?71:18,y=18;
    situated.push({id:"factions",label:councilTitle(props.game),reading:"三枚封印压在同一张地契上。",actions:[],landmark:true,x,y,foot:{x,y:65},hitArea:{x,y,width:12,height:12}});
  }
  const site = location.value==="home" && nextSky(j.value);
  if(site && !nascentJourneyQuote(props.game,site).error) situated.push({id:"sky-road",label:"元婴出窍 · "+secretAt(site).name,reading:"一缕清光从界外落来。",actions:[],landmark:true,x:24,y:37,foot:{x:31,y:59}});
  if (hasDesk.value) situated.push(endingDesk.value);
  return situated.filter(p => !casting.value || !["young-sword", "pass-stone", "ridge-ford"].includes(p.id))
    .filter(p => p.reading || p.id==="pass-stone" && j.value.pilgrimage.pass || p.id==="old-landmark" || p.id==="gate-skiff" && !!j.value.gate.ridgeSkiff || p.id==="ridge-ford" && !!j.value.voyage.ridgeSurvey || p.id === "ending-desk" || p.id === "approach" || p.id === "mat" || p.id === "bridge" || p.id === "quay-approach" && trialOpen.value
    || view.value.actions.some(a => p.actions.includes(a.kind)));
});
const farewell = computed(() => farewellLead(props.game));
const chosen = computed(() => landmarks.value.find(p => p.id === selected.value));
const witness = computed(() => landmarks.value.find(p => p.witness));
const rows = computed(() => {
  const actions = view.value.actions.filter(a => chosen.value?.actions.includes(a.kind));
  if (nightWatch.value && location.value === "home" && chosen.value?.id === "swordyard-road")
    return actions.map(a => a.kind === "visitSwordyard" ? { ...a, label:"赴青岳宗旧剑院，看值夜弟子", detail:"换灯簿上的脚位，弟子还没走稳。" } : a);
  const last = farewell.value;
  if (last && actions.some(a => a.kind === last.action && !a.error)) {
    const road = view.value.actions.find(a => a.kind === last.leg && !a.error);
    if (road) return [{...road, label:last.label, detail:last.detail}, ...actions];
  }
  if (last?.action === "gatherUnity" && actions.some(a => a.kind === last.leg))
    return actions.map(a => a.kind === last.leg ? {...a, label:last.label, detail:last.detail} : a);
  if (location.value === "ferry") return actions.map(a => {
    if (passbound.value && a.kind === "returnHome") return {...a, label:"回古渡静室，转青嶂山道"};
    if (pupilRoad.value?.site === "pear" && a.kind === "visitOrchard")
      return {...a, label:"到梨园看听霜签", detail:"白线系在石墙外的梨枝上。"};
    if (pupilRoad.value?.site === "shed" && a.kind === "flyValley")
      return {...a, label:"到断潮山寻凿痕", detail:"泉口的蛇衣旁，石壁还留着回声。"};
    return a;
  });
  if (location.value === "home" && returns.value.length) return actions.map(a => {
    const trails = returns.value.filter(r => r.kind === a.kind);
    if (!trails.length) return a.kind==="visitFerry" && lead.value?.ready && lead.value.site==="ruler" ?
      {...a, label:"到古渡循天门倒影",detail:"一声钟响，水里的鸟群惊飞了两回。"} : a;
    const water = a.kind === "visitFerry";
    const sign = lead.value?.kind === a.kind ? lead.value.sign : "";
    const label = water && (trails.length > 1 || sign)
      ? "到古渡 · " + [sign, ...trails.map(r => r.sign)].filter(Boolean).join("、") : trails[0].label;
    return { ...a, label, detail: water ? "石埠有掌簿人的驿桌，沿岸可回归舟。" : "" };
  });
  if (chosen.value?.id !== "dispatch" || !lead.value?.ready) return actions;
  const label = lead.value.site === "ruler" ? "到古渡循天门倒影" : "到古渡转往" + (lead.value.site === "pear" ? "药乡" : "断潮山");
  return actions.map(a => a.kind === "visitFerry" ? {...a, label} : a);
});
const chartReading = computed(() => {
  if (selected.value === "su-inner" || selected.value === "su-outer") {
    const inside = selected.value === "su-inner";
    return inside === innerMouth(j.value) ? "贴近水面，一丝黑油从石缝里翻上来。闻着像古渡旧驿的灯芯。" :
      inside ? "去年枯叶还贴在石眼上。水漫过叶尖，叶梗却没动过。" : "芦花只贴着水面往下游漂，没有浮沫从石口底下翻上来。";
  }
  for (const row of rows.value) {
    if (!isSuMove(row.kind)) continue;
    const reading = suReading(props.game, row.kind);
    if (reading) return reading;
  }
  return "";
});
const stageTitle = computed(() => away.value?.title ?? (atQuay.value && location.value === "ferry" ? "古渡 · 试航石埠" : nearForge.value && location.value === "furnace" ? "云外铸天炉 · 炉前承台" : view.value.title));

function choose(id:string) {
  const point = landmarks.value.find(p => p.id === id);
  if (!point) return;
  actor.cancel();
  response.value = "";
  witnessReadout.value = "";
  if(id==="sky-road"){selected.value="";skyRoad.value?.show();return;}
  if(id==="factions"){selected.value="";warOpen.value=true;return;}
  if (id==="fourth"){selected.value="";fourthOpen.value=true;return;}
  if (id==="hearing") { selected.value=""; hearingOpen.value=true; return; }
  if (id==="ruan"){selected.value="";ruanOpen.value=true;return;}
  if (id==="old-landmark") {field.value=siteHere(j.value);selected.value="";return;}
  if (id === "ridge-ford" && j.value.voyage.ridgeSurvey) {selected.value="";atSnowPass.value=false;return;}
  if (id === "ending-desk") {selected.value="";endingOpen.value=true;return;}
  if (id === "quay-approach" || id === "quay-return") {
    selected.value = "";
    actor.walkTo(point.foot, () => {
      atQuay.value = id === "quay-approach";
      actor.reset(starts.ferry);
    }, point.x);
    return;
  }
  if (id === "approach") {
    selected.value = "";
    actor.walkTo(point.foot, () => {
      nearForge.value = true;
      actor.reset({ x:35,y:80 });
    }, point.x);
    return;
  }
  selected.value = id;
  actor.walkTo(point.approach ?? point.foot, undefined, point.kind === "person" && point.actor ? point.foot.x : point.x);
}
function perform(kind:NascentJourneyMove) {
  if (props.busy || !rows.value.some(a => a.kind === kind && !a.error)) return;
  actor.skip();
  witnessReadout.value = "";
  if (isWitnessRead(kind) || isValleyArt(kind)) submitted = { game: props.game, action: { kind } };
  if (kind !== "readLetter" && !isWitnessRead(kind) && selected.value !== "wen-plate" && selected.value !== "shen-boat") selected.value = "";
  emit("act", { type:"nascentJourney", action:{kind} });
}
function closeInspector() {
  selected.value = "";
  witnessReadout.value = "";
  actor.cancel();
}
function overlook() {
  actor.cancel();
  nearForge.value = false;
  selected.value = "";
  actor.reset(starts.furnace);
}
watch(() => j.value.people?.duel, (now, previous) => {
  if (previous && !now) atSnowPass.value = true;
});
watch(location, place => {
  hearingOpen.value=false;
  warOpen.value=false;
  fourthOpen.value=false;
  ruanOpen.value=false;
  field.value=undefined;
  endingOpen.value=false;
  atSnowPass.value=false;
  nearForge.value = false;
  atQuay.value = place === "ferry" && j.value.voyage.launched;
  selected.value = "";
  actor.reset(starts[place]);
});
watch(() => j.value.note, note => {
  if (!witnessReadout.value) response.value = note;
});
</script>

<template>
  <SkyRoad v-if="location==='home'" ref="skyRoad" :game="game" :busy="busy" @act="emit('act',$event)" />
  <EndingStage v-if="endingOpen || mustFinishEnding" :game="game" :busy="busy" @act="emit('act',$event)" @close="leaveEndingDesk" @outcome-hold="gateHold = $event"/>
  <StarBridge v-else-if="j.starRecovery?.fight || closingStar" :game="game" :busy="busy" :finish="closingStar" :outcome="visibleOutcome" @act="fightAction" @continue="continueFromBattle"/>
  <YoungSwordBout v-else-if="j.people?.duel || j.ruan?.duel || j.fourth?.duel || closingSword" :fourth="!!(j.fourth?.duel||closingSword?.fourth)" :ruan="!!(j.ruan?.duel||closingSword?.ruan)" :game="game" :busy="busy" :finish="closingSword" :outcome="visibleOutcome" @act="fightAction" @skip="closing.stop" @continue="continueFromBattle"/>
  <WarScene v-else-if="warOpen || j.war?.fight" :game="game" :busy="busy" @act="fightAction" @outcome-hold="gateHold = $event" @close="warOpen=false;response=''" />
  <FourthScene v-else-if="fourthOpen" :game="game" :busy="busy" @act="fightAction" @close="fourthOpen=false;response=''" />
  <HearingScene v-else-if="hearingOpen && mayAttend(game)" :game="game" :busy="busy" @act="fightAction" @close="hearingOpen=false;response=''" />
  <RuanScene v-else-if="ruanOpen&&ruanAvailable(game)" :game="game" :busy="busy" @act="fightAction" @close="ruanOpen=false;response=''" />
  <OldSiteField v-else-if="field && !j.travel" :site="field" :game="game" :busy="busy" @act="emit('act',$event)" @exit="leaveOldSite"/>
  <RidgeFord v-else-if="!remote && location==='pass' && j.voyage.ridgeSurvey && !atSnowPass && !j.travel" :game="game" :busy="busy" @act="emit('act',$event)" @exit="returnToSnowPass"/>
  <NarrativeStage v-else ref="journeyStage" class="nascent-journey-stage" :class="{ 'forge-field': location === 'furnace', 'trial-quay':atQuay && location==='ferry' }"
    :stage-key="'nascent-journey-'+location" :image="image" :title="stageTitle" :body="description"
    :goal="response ? (flag && !casting ? response : '') : description" :hotspots="landmarks" :active="selected" compact-inspector
    @select="choose" @close="closeInspector">
    <template v-if="lead && location==='home'" #[leadSlot]>
      <span class="prop-art scene-clue"><img class="lesson-object" src="/art/items/family-letter.webp" alt="">{{letterSign}}</span>
    </template>
    <template v-if="lessonHere" #prop-old-landmark>
      <span class="prop-art scene-clue">
        <span v-if="lessonHere==='ruler'" class="water-rule" aria-hidden="true"></span>
        <img v-else class="lesson-object" :src="lessonHere==='lamp'?'/art/items/spirit-lantern.webp':lessonHere==='pear'?'/art/items/medicine-tag.webp':'/art/items/route-map.webp'" alt="">
        {{ studentHere ? studentHere.sign : lessonHere==='ruler'?'天门倒影':lessonHere==='lamp'?'歪桩后的灯':lessonHere==='pear'?'石墙外的早梨':'蜕皮泉' }}
      </span>
    </template>
    <template #prop-quay-return>
      <span v-if="localTrail==='shed' || localTrail==='pear' && !gateRoad(j)?.moves.includes('visitOrchard')" class="prop-art scene-clue">
        <img class="ferry-skiff" src="/art/nascent-journey/empty-skiff.webp" alt="">
        {{ localTrail==='shed' ? '归舟 · 断潮山水痕' : '归舟 · 药乡水路' }}
      </span>
      <span v-else-if="passbound" class="prop-art scene-clue">
        <img class="ferry-skiff" src="/art/nascent-journey/empty-skiff.webp" alt="">
        归舟 · 静室转青嶂
      </span>
      <img v-else class="prop-art ferry-skiff" src="/art/nascent-journey/empty-skiff.webp" alt="">
    </template>
    <template v-if="!j.boat.tree" #prop-cabin>
      <img v-if="!j.boat.letter" class="prop-art damp-letter" src="/art/items/family-letter.webp" alt="">
      <span v-else class="prop-art empty-box" aria-hidden="true"></span>
    </template>
    <template #prop-factions>
      <span v-if="flag" class="sect-flag" :class="{frost:flag.sect==='照霜门',tilt:flag.wounded,sealed:flag.sealed}" aria-hidden="true"><span>{{flag.sect.slice(0,2)}}</span></span>
      <img v-else class="court-token" src="/art/items/route-map.webp" alt="">
    </template>
    <template #prop-fourth><img class="court-token" src="/art/nascent-journey/empty-skiff.webp" alt=""></template>
    <template #prop-hearing><img class="court-token" :src="location==='ferry'?'/art/items/family-letter.webp':'/art/items/spirit-lantern.webp'" alt=""></template>
    <template #world>
      <SeasonAir v-if="!away && location === 'estate'" :month="game.month" />
      <JourneyWorld :measuring="selected==='root' && thread!=='loose' && !pear" :game="game" :casting="casting" :airborne="airborne" :near-forge="nearForge" :at-quay="atQuay" :position="position" :moving="moving" :frame="frame" :facing="facing">
        <WitnessField v-if="witness?.witness" :game="game" :kind="witness.witness" :foot="witness.foot" :attending="chosen === witness"/>
      </JourneyWorld>
      <svg v-if="selected==='root' && thread!=='loose' && !pear" viewBox="0 0 100 100" preserveAspectRatio="none" class="pear-thread" aria-hidden="true">
        <path :d="thread==='tight' ? 'M56 69 L56 55 Q61 57 64 62 L56 69' : 'M56 69 Q52 62 56 55 Q65 67 64 62 Q61 79 56 69'" />
      </svg>
      <ValleyCurrent v-if="valleyCast.frame.value && location==='valley'" :cast="valleyCast.frame.value"/>
      <div v-if="landmarks.some(p=>p.id==='su-inner')" class="station-mouths" aria-hidden="true">
        <i class="near-mouth" :class="{oily:innerMouth(j)}"/><i class="outer-mouth" :class="{oily:!innerMouth(j)}"/>
      </div>
      <SuReturnBoat v-if="location==='ferry' && j.ending.outcome==='stay' && j.ending.legacy.suAfter && atSuWater(game)" :journey="j"/>
    </template>
    <template #foreground>
      <button v-if="luRoad && witness && !selected && !busy && !casting &&
          (witness.witness==='post' && luRoad.kind==='visitFerry' || witness.witness==='ruler' && luRoad.kind==='visitPass')"
        class="heir-mark" :style="{left: (witness.foot.x + (witness.witness==='post'?7:-6.5))+'%',top:(witness.foot.y-13)+'%'}"
        @click.stop="choose(witness.id)">{{witness.witness==='post'?luRoad.sign:'歪篓旧尺'}}</button>
      <Transition name="receipt">
        <aside v-if="response && !selected && !casting && !flag" :key="response" class="journey-receipt" role="status">{{ response }}</aside>
      </Transition>
    </template>
    <template v-if="!queAtForge" #prop-que-forge><span class="forge-rope gate-rope prop-art" aria-hidden="true"></span></template>
    <template #prop-pass-stone><span class="pass-marker prop-art" aria-hidden="true">青嶂</span></template>
    <template v-if="!j.gate.opened" #prop-gauge><span class="trial-staff prop-art" aria-hidden="true"></span></template>
    <template v-if="!j.gate.opened" #prop-far-gauge><span class="trial-staff prop-art" aria-hidden="true"></span></template>
    <template #prop-works-yard><span class="quay-workbench prop-art" aria-hidden="true"></span></template>
    <template v-if="j.people?.que || queRemaining(game) <= 0" #prop-que-gate>
      <span v-if="j.people?.que?.result === 'opposed'" class="gate-blade-mark prop-art" aria-hidden="true"></span>
      <span v-else-if="j.people?.que?.result === 'bequest'" class="gate-rope prop-art" aria-hidden="true"></span>
      <img v-else class="gate-vial prop-art" src="/art/items/clarity-pill.webp" alt="旧炉绳上的药瓶">
    </template>
    <template #notes>
      <p v-if="oldSiteRecord(j)">{{oldSiteRecord(j)}}</p>
      <p v-if="tidalScene && readings.nearText && j.growth.cultivation < 1800">{{readings.nearText}} {{readings.farText}}</p>
      <p v-if="j.note">{{j.note}}</p>
      <p>元婴修为 {{j.growth.cultivation}} · 此段可积至 {{nascentCap(j.growth.cultivation)}}。</p>
    </template>
    <section v-if="chosen?.id==='root' && (canMeasure || pear)" class="pear-measure">
      <template v-if="pear">
        <template v-if="thread === 'tight'">
          <p>{{ pear.fact === 'pearKnot' ? '尺结穿过药囊上绣歪的「禾」字。' : '管谱人翻到阿禾那页，吹了吹新墨。' }}</p>
          <p>“阿禾，一丈二尺。两个人牵着手，才刚刚够。”</p>
        </template>
        <p v-else>{{ pear.fact === 'pearKnot' ? '指尖摸到「禾」字旁的尺结。那年量过，一丈二尺。' : '族谱翻到阿禾那一页。「一丈二尺」四个字，旁边还夹着一条白纸。' }}</p>
      </template>
      <template v-else>
        <p v-if="thread==='loose'">{{ game.qiJourney.narrative.motive === 'world' ? firstAnswer("world", "ferry") : "药囊的青线擦过树皮，恰好勾在当年攀树的凹处。" }}</p>
        <p v-if="thread==='loose'">{{ homeYears(game).now }}</p>
        <button v-if="thread==='loose'" :disabled="busy" @click="thread='wrapped'">解开药囊青线，绕过老树</button>
        <template v-else-if="thread==='wrapped'">
          <p>一头还垂在地上。指尖一松，青线便顺着树皮往下滑。</p>
          <button :disabled="busy" @click="thread='tight'">按住线头，收紧量尺</button>
        </template>
        <template v-else>
          <p>青线绷直。两端相合处，恰在一丈二尺。</p>
          <button v-for="choice in (['pearKnot','pearBook'] as const)" :key="choice" :disabled="busy"
            @click="emit('record',{type:'proofChronicle', action:{kind:'pear',choice}})">
            {{ choice === 'pearKnot' ? '打个尺结，缝回药囊' : '向管谱人借笔，写在阿禾名旁' }}
          </button>
        </template>
      </template>
    </section>
    <p v-if="chosen?.id === 'que-gate'  && chosen.kind === 'person'">{{ chosen.status }}</p>
    <p v-if="j.gate.opened && j.gate.response==='none' && chosen && ['gate-winch','gate-boat','gate-bank','old-evac','old-needle'].includes(chosen.id)" class="tide-reading">闸齿只悬一息。铜盘、探舟、岸灯只能先顾一处。可先看清各处，再出手。</p>
    <p v-if="chosen?.id==='gate-skiff'" class="tide-reading">{{j.gate.ridgeSkiff==='drifting' ? ridgeSkiffTell(j,cartMark(game)?.sign) : ridgeSkiffRecord(j)}}</p>
    <p v-if="chosen && ['gate-bank','gate-boat','old-evac','old-needle','old-controls','old-hull','old-drill'].includes(chosen.id) && oldSiteRecord(j)" class="tide-reading">{{oldSiteRecord(j)}}</p>
    <p v-if="chosen?.id==='pass-stone'" class="tide-reading">{{snowPassTracks(game.expedition)}}</p>
    <p v-if="chosen?.reading" class="tide-reading">{{chosen.reading}}</p>
    <p v-else-if="chartReading" class="tide-reading">{{chartReading}}</p>
    <p v-else-if="tidalScene && readings.nearText && chosen && !chosen.witness && !chosen.id.startsWith('su-') && chosen.id !== 'signal' && !j.gate.opened" class="tide-reading">{{readings.nearText}} {{readings.farText}}</p>
    <p v-if="chosen && ['lamp-valve','near-graft','far-graft','beacon-main','beacon-spare','lock-sluice'].includes(chosen.id)" class="tide-reading">{{worksGoal(j)}}</p>
    <p v-if="chosen?.id === 'full-plan' || chosen?.id === 'works-yard' && j.growth.cultivation >= 1800" class="tide-reading">{{view.description}}</p>
    <p v-if="j.works.plan === 'lamp' && j.fullWorks.phase < 3 && (chosen?.id === 'trunk' || chosen?.id === 'water-board')" class="tide-reading">{{view.description}}</p>
    <p v-if="nightWatch && (chosen?.id === 'gate-winch' || rows.some(r => r.kind === 'visitGate'))" class="tide-reading">{{nightWatch}} 从古渡静室可赴旧剑院。</p>
    <p v-if="chosen?.id === 'rings' && !j.furnace.turned" class="forge-reading">{{view.description}}</p>
    <template v-if="chosen?.id === 'mat'">
      <p>元婴修为 {{j.growth.cultivation}} / {{nascentCap(j.growth.cultivation)}}<span v-if="j.growth.insight"> · {{ j.growth.cultivation === 2400 ? "行录留存心得" : "待炼心得" }} {{j.growth.insight}}</span></p>
      <button v-if="j.growth.cultivation < nascentCap(j.growth.cultivation)" :disabled="busy" @click="emit('cultivate')">坐上蒲团修炼</button>
    </template>
    <button v-if="chosen?.id === 'bridge'" :disabled="busy" @click="overlook">退至断桥纵览云海</button>
    <WorksChooser v-if="chosen?.id==='works-plan'" :selected="j.works.plan" :paid="j.works.paid" :busy="busy" :stones="game.stones" :actions="rows" @select="perform"/>
    <p v-if="witnessReadout" class="witness-readout" role="status">{{ witnessReadout }}</p>
    <article v-for="row in (remote || chosen?.id==='works-plan' ? [] : rows)" :key="row.kind" class="journey-action">
      <button :disabled="busy || !!row.error" :data-journey-action="row.kind" @click="perform(row.kind)">
        {{row.label}}<small v-if="row.months">{{row.months}} 月</small>
      </button>
      <p v-if="row.detail">{{row.detail}}</p>
      <p v-if="row.error" class="action-error">{{row.error}}</p>
    </article>
    <template v-if="remote && chosen?.id === 'dispatch'">
      <button :disabled="busy" @click="emit('sea')">循外海旧航路</button>
    </template>
  </NarrativeStage>
</template>

<style scoped>
.pear-thread {position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
.pear-thread path {fill:none;stroke:#70ffdc;stroke-width:.54;filter:drop-shadow(0 1px 1px #091919);stroke-dasharray:48;animation:wrap-tree .72s both}
@keyframes wrap-tree {from {stroke-dashoffset:48}}
@media(prefers-reduced-motion:reduce){.pear-thread path{animation:none}}
.pear-measure {border-block:1px solid #c0ac745e;padding:.45em 0;margin-bottom:.8em}
.pear-measure p {line-height:1.55;color:#ebd7a0;margin:.35em 0}
.pear-measure button {margin:.22em 0}
.trial-staff {display:block;width:8px;height:36px;border:1px solid #493d2d;border-radius:2px;background:repeating-linear-gradient(to top,#74634b 0 2px,#cfb78a 2px 8px);box-shadow:1px 2px 2px #29332c85;transform:rotate(3deg)}
.heir-mark {position:absolute;transform:translate(-50%,-100%);z-index:4;pointer-events:auto;color:#ffe8b7;background:#222c23ed;border:1px solid #ac9059;padding:4px 10px;letter-spacing:.08em;box-shadow:0 2px 8px #10170d77}
.heir-mark:hover,.heir-mark:focus-visible {color:#fff;background:#384f3a;border-color:#ffe2a5}
.pass-marker {display:block;width:27px;height:42px;box-sizing:border-box;padding:4px 5px 2px;border:2px solid #707369;border-radius:35% 28% 6% 13%;background:linear-gradient(110deg,#c1bfab,#838b7c);box-shadow:2px 3px 3px #191d1b66;color:#474c42;font:13px/1.1 serif;writing-mode:vertical-rl}
.water-rule{display:block;width:14px;height:clamp(48px,8vh,84px);background:repeating-linear-gradient(0deg,#321913 0 2px,transparent 2px 8px) left/60% 100% no-repeat,linear-gradient(90deg,#977347,#efd395 76%,#5a391e 80%);box-shadow:2px 3px 4px #221913ab;transform:rotate(6deg)}
.scene-clue {display:grid;justify-items:center;color:#ffedbd;font-size:13px;white-space:nowrap;text-shadow:0 1px 3px #101c19,0 0 4px #101c19;background:linear-gradient(transparent 58%,#142722ec 79%);border-radius:4px;padding:0 7px 3px}
.nascent-journey-stage :deep(.prop-point:has(.scene-clue) .hotspot-label){display:none}
.lesson-object{display:block;width:clamp(42px,4vw,72px);filter:drop-shadow(1px 5px 4px #201300aa)}
.ferry-skiff {width:clamp(90px,10vw,165px);filter:drop-shadow(0 6px 4px #14252ac4)}
.damp-letter {width:clamp(36px,3.6vw,62px);transform:rotate(-14deg);filter:drop-shadow(2px 5px 3px #1a100a)}
.empty-box {display:block;width:42px;height:23px;background:#362a20;border:4px ridge #aa8654;transform:skew(-18deg,-9deg);box-shadow:0 7px #593822,1px 10px 4px #181210b5}
.quay-workbench {display:block;position:relative;width:48px;height:20px;border-top:6px solid #aa8155;border-radius:3px 2px;box-shadow:inset 0 3px #593e29;background:linear-gradient(82deg,transparent 12%,#73533d 13% 19%,transparent 20% 79%,#624632 80% 86%,transparent 87%);filter:drop-shadow(1px 2px 2px #271e15aa)}
.quay-workbench::before {content:"";position:absolute;top:-11px;left:9px;width:21px;height:5px;transform:rotate(-4deg);border-radius:2px;background:repeating-linear-gradient(90deg,#c9ac7e 0 4px,#966d47 5px 6px)}
.gate-vial {display:block;width:37px;height:43px;object-fit:contain}
.gate-rope {display:block;width:37px;height:18px;border:3px double #bd9766;border-radius:50%;box-shadow:0 3px 0 #584631,0 5px 0 #be9c70,0 7px 1px #594836;transform:rotate(-12deg)}
.gate-blade-mark {display:block;width:32px;height:26px;background:linear-gradient(131deg,transparent 39%,#302e2a 40% 44%,#c5bda5 45% 48%,transparent 50%) #777465;clip-path:polygon(9% 24%,41% 10%,86% 14%,100% 80%,58% 100%,0 79%)}
@media(min-width:901px) {
  .nascent-journey-stage:has([data-journey-action="rootCradle"], [data-journey-action="twinSounding"], [data-journey-action="shearCog"]) {
    --story-inspector-max-height: calc(100dvh - 224px);
  }
}
.nascent-journey-stage :deep(.narrative-inspector:not(.conversation-dock)) { padding:15px 18px; }
.nascent-journey-stage :deep(.prop-point:is([data-hotspot="factions"],[data-hotspot="hearing"],[data-hotspot="fourth"]) .hotspot-label){visibility:visible;opacity:1;top:95%;pointer-events:auto}
.sect-flag{display:inline-block;position:relative;width:5px;height:94%;border-radius:50% 50% 0 0;background:linear-gradient(90deg,#54361b,#ffdeb0,#6c4327);filter:drop-shadow(1px 2px 2px #101621);transform:rotate(-5deg)}
.sect-flag.tilt{transform:rotate(-26deg)}
.sect-flag span{position:absolute;left:4px;top:5%;height:78%;width:1.8em;display:grid;place-content:center;color:#f9ddaf;background:linear-gradient(90deg,#153540,#275863 48%,#152e40);border-block:2px solid #d8b27b;clip-path:polygon(0 0,100% 0,100% 100%,50% 85%,0 100%);writing-mode:vertical-rl;font:bold clamp(12px,1vw,17px)/1 serif;padding-bottom:.55em;box-sizing:border-box}
.sect-flag.frost span{color:#182a42;background:linear-gradient(90deg,#b2c1d5,#f9f4e6,#99b3c6)}
.sect-flag.sealed::before{content:"";position:absolute;background:#9a2f24;border:1px solid #edbc87;width:2.2em;height:.4em;left:0;top:41%;transform:rotate(-35deg);z-index:1}
.court-token {width:82%;height:82%;object-fit:contain;filter:drop-shadow(0 2px 5px #120e03) drop-shadow(0 0 6px #ffe59599);}
.nascent-journey-stage.trial-quay {--landscape-position:center bottom}
.nascent-journey-stage :deep(.scene-actor:has(.hotspot-actor)) { height: 25%; width: 12%; }
.nascent-journey-stage :deep(.scene-actor[data-hotspot="fourth"] .actor-name){visibility:visible}
.nascent-journey-stage :deep(.scene-actor:is([data-hotspot="fourth"],[data-hotspot="ruan"],[data-hotspot="que-gate"]):has(.hotspot-actor)) { height: 19%; width: 9%; }
.nascent-journey-stage :deep(.scene-actor[data-hotspot="remedy-trader"]) { height: 16%; width: 8%; }
.nascent-journey-stage :deep(.scene-actor[data-hotspot="beacon-traveler"]) { height: 20%; width: 9%; }
.nascent-journey-stage :deep(.narrative-goal) { width:clamp(230px,25%,330px); }
.tide-reading,.forge-reading { padding:6px 9px; border-left:2px solid #97c6ab; color:#edf4da; }
.journey-action { display:grid; gap:5px; }
.witness-readout { font-size: 14px; line-height: 1.55; margin: 0 0 6px; }
.nascent-journey-stage :deep(.conversation-actions:has([data-journey-action="readLuPost"])) { padding: 8px 14px; }
.nascent-journey-stage :deep(.inspector-actions:has([data-journey-action="answerLuPost"])) {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 6px;
}
.nascent-journey-stage :deep(.inspector-actions:has([data-journey-action="answerLuPost"]) > :is(.witness-readout, article:first-of-type)) { grid-column: 1 / -1; }
@media (prefers-reduced-motion: no-preference) {
  .nascent-journey-stage :deep(.scene-actor:is([data-hotspot="lu-post"], [data-hotspot="yu-scale"], [data-hotspot="wen-case"], [data-hotspot="ji-watch"])[aria-pressed="true"] img) {
    transform-origin: 50% 100%;
    animation: acknowledge .7s ease-in-out;
  }
  @keyframes acknowledge { 45% { transform: rotate(3deg) scaleY(.98); } }
}
.journey-action button { display:flex; align-items:center; justify-content:space-between; gap:8px; }
.journey-action button small { white-space:nowrap; margin:0; opacity:.9; }
.journey-action p { font-size:var(--scene-panel-detail, 14px); color:#d8d2bd; }
.journey-action .action-error { color:#f1c39b; }
.journey-receipt { position:absolute; z-index:2; pointer-events:none; left:2.6%; bottom:7.5%; max-width:min(42%,490px); padding:11px 16px; border-left:2px solid #ceb57d; background:linear-gradient(95deg,#112c28f2,#162b27e8); color:#f1e9d3; text-shadow:0 1px 3px #142823; font-size:clamp(13px,1vw,16px); line-height:1.7; }
.receipt-enter-active { transition:opacity .3s ease; }
.receipt-enter-from { opacity:0; }
@media(min-width:901px) {
 .nascent-journey-stage :deep(.narrative-inspector:not(.conversation-dock)) { left:2.6%; right:auto; top:auto !important; bottom:clamp(56px,9%,82px) !important; width:clamp(260px,29%,420px); max-height:49%; }
 .nascent-journey-stage.forge-field :deep(.narrative-goal) { left:2.6%; top:auto; bottom:7.5%; right:auto; }
 .nascent-journey-stage :deep(.narrative-inspector.narrative-notes) { bottom:8%; }
}
@media(max-width:900px) {
 .nascent-journey-stage :deep(.narrative-goal) { width:min(47%,260px); }
 .journey-receipt { bottom:7%; max-width:75%; }
}
@media(prefers-reduced-motion:reduce) { .receipt-enter-active {transition:none;} }
</style>

<style scoped>
.station-mouths {position:absolute;inset:0;pointer-events:none}
.station-mouths i {position:absolute;width:4%;height:1.4%;border-radius:50%;border-bottom:2px dashed #c5a362;box-shadow:inset 0 -2px 4px #3c655b88}
.near-mouth {left:48%;top:61%}.outer-mouth {left:71%;top:49%}
.station-mouths .oily {border:1px solid #6a8588;background:#15232ae0;box-shadow:0 2px 3px #c2b78588;animation:well-swell 3s infinite alternate}
@keyframes well-swell {to{transform:scaleX(.73);opacity:.75}}
@media(prefers-reduced-motion:reduce){.station-mouths .oily{animation:none}}
</style>
