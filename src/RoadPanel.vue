<script setup lang="ts">
import FieldSign from "./field-signs/FieldSign.vue";
import WoodenArrow from "./presentation/WoodenArrow.vue";
import { canCompleteMedicine, canSupplyMedicine, medicineRequest, passWindReading, roadClueText, springMedicineHerbs } from "./road";
import DepartureTraining from "./scene2d/DepartureTraining.vue";
import { openingMarketStop } from "./opening-guide";
import { formatStones } from "./economy";
import { herbBundle } from "./economy/prices";
import { herbsForPair, springEscortStock } from "./scene2d/practice-pair";
import { ferryPouchArt } from "./initiation/arrival-presentation";
import { dialogueLead } from "./reading";
import AuctionScene from "./auction/AuctionScene.vue";
import { auctionLocationError } from "./auction";
const auctionOpen = ref(false);
import CharacterSprite from "./presentation/CharacterSprite.vue";
import {campMapPosition,campPouchPosition,marketPositions,passPositions,roadHomePositions,roadSpeakerFoot} from "./scene2d/actor-anchors";
import { treasureQuote } from "./treasures/rules";
import { senseLimit } from "./spirit";
import "./scene2d/road-home.css";
import { pavilionKeeperLine } from "./road-ledger";
import PavilionLedger from "./scene2d/PavilionLedger.vue";
import RoadHomeMap from "./scene2d/RoadHomeMap.vue";
import RoadHomeField from "./scene2d/RoadHomeField.vue";
import { roadGuide, guideActor } from "./expedition/road-guide";
import { teacherAt } from "./initiation/teacher";
import { packetWays } from "./field-signs/wet-medicine";
import { swordOverArray } from "./expedition/array-current";
import WetMedicine from "./field-signs/WetMedicine.vue";
import MarketMapFolio from "./scene2d/MarketMapFolio.vue";
import { pavilionRoad } from "./scene2d/pavilion-road";
import ArrayField from "./expedition/ArrayField.vue";
import RoadWorld from "./scene2d/RoadWorld.vue";
import OriginNotes from "./OriginNotes.vue";
import { pausedDeparture } from "./expedition/content";
import { expeditionGoal, expeditionIntermission } from "./expedition/progression";
import { awaitingArrayOpening } from "./expedition/presentation";
import { computed, ref, watch, nextTick, onMounted } from "vue";
import { roadsideCargo } from "./expedition/cargo";
import ExpeditionPanel from "./expedition/ExpeditionPanel.vue";
import { useBattleSettlement } from './scene2d/combat/battle-settlement';
import RoadEpilogue from "./RoadEpilogue.vue";
import NarrativeStage from "./scene2d/NarrativeStage.vue";
import SceneResponse from "./SceneResponse.vue";
import ShortLoopBoard from "./short-loop/ShortLoopBoard.vue";
import { firstBend } from "./short-loop/cart-bend";
import { useActorPlayback } from "./presentation/actor-action/use-actor-playback";
import MarketCartCall from "./short-loop/MarketCartCall.vue";
import { shortLoopQuote } from "./short-loop/rules";
import CartRoadField from "./short-loop/CartRoadField.vue";
import { acceptsMarketJobs, loopDef } from "./short-loop/content";
import { returnFromRidgeLabel } from "./foundation-journey/first-journey";
import type { ActionReceipt } from "./action-feedback";
import {
  roadScenes,
  passSolutions,
  passEcho,
  type PassSolution,
  roadGoal,
  roadDetails,
  roadError,
  roadClues,
  hasShelteredRoute,
  forgeError,
  actionError,
  preparationError,
  breakthroughDetails,
  type RoadAction,
  type RoadClue,
  type State,
  type Intent,
} from "./core";
const props = defineProps<{
  game: State;
  busy: boolean;
  receipt?: ActionReceipt | null;
}>();
watch(() => props.game.treasures.auction?.venue === 'market' && props.game.treasures.auction.entered && !props.game.treasures.auction.closed, entered => { if(entered)auctionOpen.value=true; }, {immediate:true});
const emit = defineEmits<{
  act: [intent: Intent];
  cultivate: [];
  equipment: [];
  forge: [];
  foundation: [];
  map: [];
  breakthrough: [];
  mist: [];
  finishing: [active: boolean];
}>();
const panel = ref<HTMLElement>();
const reveal = async () => {
  await nextTick();
  const stage = panel.value?.closest<HTMLElement>(".game-layout");
  if (stage) stage.scrollTop = 0;
  else panel.value?.scrollIntoView({ block: "start", behavior: "instant" });
};
onMounted(reveal);
watch(() => props.game.adventure.road.stage, reveal);
// Keep the same inspector through the last exchange, including after loading mid-battle.
import { duanAtPass } from "./qi-journey/duan-return";
const meetDuan = computed(() => duanAtPass(props.game));
const active = ref(props.game.expedition.duel ? "prepare" : "");
watch(meetDuan, present => { if(!present && active.value === "duan") active.value = ""; });
const justJoinedMap = ref(false);
const expeditionFinishing = ref(false);
const { result: expeditionSettlement } = useBattleSettlement('expedition');
const personResult = ref("");
const marketReply = ref("");
watch(() => props.game.adventure.road, (now, before) => {
  if (now.stage !== "market" || before.stage !== "market") {
    marketReply.value = "";
  } else if (now.met !== before.met || now.commission !== before.commission ||
             now.map !== before.map || now.ally !== before.ally) {
    marketReply.value = dialogueLead(now.result, roadGuide(props.game));
  }
});
watch(active, () => { personResult.value = ""; });
watch(() => props.game.adventure.road.result, result => {
  if (active.value === "person") personResult.value = result;
});
const spokenReply = computed(() =>
  active.value === "person"
    ? dialogueLead(personResult.value, person.value.name)
    : "",
);
const world = ref<InstanceType<typeof RoadWorld>>();
watch(() => props.receipt, receipt => {
  if (receipt?.scene?.effect === "windTrace") world.value?.showWindTrace();
}, { flush: "post" });
function selectObject(id:string){
  if(locked.value)return;
  if (id === "work" && cartStep.value !== undefined) return;
  if (id === "work" && road.value.stage === "market" && props.game.shortLoops.work) {
    openMarketJobs(props.game.shortLoops.work.def);
    return;
  }
  marketJobsOpen.value = false;
  if(id==='duan'){world.value?.cancel();active.value=id;return;}
  if(id==='auction'){auctionOpen.value=true;return;}
  if ((road.value.stage === 'market' && ['work','objects'].includes(id)) || road.value.stage === 'home' || (id === 'person' && person.value.name !== '郁青留下的话') ||
      (id === 'objects' && (atPass.value || ['camp','beyond'].includes(road.value.stage))) || (id === 'prepare' && road.value.stage === 'camp') ||
      (cartOnSite.value && ['prepare','driver'].includes(id))) {
    active.value = id;
    world.value?.approach(id);
    return;
  }
  active.value='';world.value?.approach(id,()=>{if(!locked.value)active.value=id;});
}
const marketJobsOpen = ref(false);
const preferredJob = ref<string>();
function openMarketJobs(job?: string) {
  if (locked.value) return;
  preferredJob.value = job;
  marketJobsOpen.value = true;
  active.value = "work";
  world.value?.approach("work");
}
function openObjective() {
  if (road.value.stage === "home" && !road.value.thanked) return selectObject("person");
  const stop = openingMarketStop(props.game);
  if (stop?.point === "work") openMarketJobs(props.game.shortLoops.work?.def ?? "sort");
  else if (stop) selectObject(stop.point);
  else if (["pass", "camp"].includes(road.value.stage) && road.value.map && !road.value.passed)
    selectObject(waitingCart.value ? "driver" : "prepare");
}
defineExpose({ openObjective });
function closeInspector() {
  if (active.value === "work" && marketJobsOpen.value) {
    void pauseMarketWork();
    return;
  }
  active.value = "";
  world.value?.cancel();
}
async function pauseMarketWork() {
  active.value = "";
  world.value?.cancel();
  await nextTick();
  panel.value?.querySelector<HTMLButtonElement>('[data-hotspot="work"]')?.focus({ preventScroll: true });
}
const marketWorkTitle = computed(() => loopDef(props.game.shortLoops.work?.def ?? "")?.title);
const sortingReward = loopDef("sort")!.reward;
const cartAction = ref("");
const departure = useActorPlayback<boolean>();
function marketAction(intent: Intent) {
  departure.stop();
  cartAction.value = intent.type === "shortLoop" && intent.action.startsWith("step:cart:")
    ? intent.action.slice("step:cart:".length) : "";
  emit("act", intent);
}
watch(() => props.game.shortLoops.completed.cart, (count, previous) => {
  if (cartAction.value && count && count > (previous ?? 0))
    departure.play([{value:true, durationMs:1550}]);
});
watch(active, () => { departure.stop(); cartAction.value = ""; });
const cartStep = computed(() => {
  const work = props.game.shortLoops.work;
  if (active.value !== "work" || !marketJobsOpen.value) return;
  return work?.def === "cart" ? work.step : departure.frame.value ? 2 : undefined;
});
function invoke(action:RoadAction){
  if(locked.value || roadError(props.game,action))return;
  const commit=()=>{if(!locked.value && !roadError(props.game,action))emit('act',{type:'road',action});};
  if(action==='holdWindTrace'){
    world.value?.approach('windShelf',commit);
  }else if(['market','pass','scoutPass','camp','lookout','back'].includes(action)){
    active.value='';world.value?.approach(['market','camp','back'].includes(action)?'back':'forward',commit);
  }else{world.value?.cancel();world.value?.skip();commit();}
}
function continueMist(){
  if(locked.value)return;
  active.value='';world.value?.approach('forward',()=>{if(!locked.value)emit('mist');});
}
const atPass = computed(() => road.value.stage === "pass" && !road.value.passed);
const cartMarks = computed(() => atPass.value && road.value.obstacle !== "none" && !!props.game.shortLoops.completed.cart);
const cartCrossing = computed(() => active.value === "objects" && cartMarks.value && hasShelteredRoute(props.game));
const cartCrossingError = computed(() => cartCrossing.value ? roadError(props.game, "shelteredChallenge") : "");
const atGuardArray = computed(() => awaitingArrayOpening(props.game));
const atSealedArray = computed(() => atGuardArray.value && props.game.expedition.effect === "win");
const windReading = computed(() => passWindReading(props.game));
const takingLeave = computed(() => road.value.stage === "beyond" && ["person", "road"].includes(active.value));
const talkingAtPass = computed(() => atPass.value && active.value === "person");
const inspectingMarketMap = computed(() => road.value.stage === "market" && active.value === "objects");
const inPavilion = computed(() => road.value.stage === "lookout");
const keeper = computed(() => teacherAt(props.game, "dan"));
const guide = computed(() => roadGuide(props.game));
const homePoints = computed(() => {
  const { thanked, result } = road.value;
  const reply = thanked && !keeper.value.successor && dialogueLead(result, "药工");
  const workerLine = keeper.value.successor
    ? thanked ? "您把图带去山下坊市，图摊的人认得药队的旧印。" : "您就是当年救过药工的那位？旧簿里还夹着那张图呢。劳您按一下篓底，我这就腾手去取。"
    : thanked ? `山下坊市里，你找${guide.value}。把图展开给他看，他认得我的印。` : "这篓底裂了三次，每次都是她替我补的。来，帮我按一下，我自个儿把最后一扣系上。";
  return [
    { id:"healer", actorControl:true, kind:"person" as const, label:keeper.value.speaker, x:roadHomePositions.healer.x, y:60,
      speech:keeper.value.successor ? thanked ? "您带上这张油纸。老图经不起雨了。" : "药队的旧簿在补篓的药工手边。您瞧，那页露出来的就是。"
        : thanked ? "把图沿着旧折痕叠好，路上别叫雨打湿了。" : "瞧，他把竹篾都劈好了，就差篓底这一扣。" },
    { id:"person", actorControl:true, kind:"person" as const, label:"药工", x:roadSpeakerFoot("home").x, y:62, speechTurns:reply ? reply.split("\n") : [workerLine] },
    { id:"basket", actorControl:true, label:"药工手里的药篓", x:roadHomePositions.worker.x, y:64 },
    { id:"objects", actorControl:true, label:"缺角航图", ...roadHomePositions.chart },
    { id:"road", label:"前路与归途", x:79, y:57 },
  ];
});
const showMarketJobs = computed(() => !!props.game.shortLoops.work || acceptsMarketJobs(props.game));
const marketPoints = computed(() => [
  ...(!auctionLocationError(props.game,"market") ? [{id:"auction",label:"坊市拍卖行",x:51,y:36}] : []),
  { id:"person", kind:"person" as const, label:person.value.name, speech:marketSpeech.value, ...marketPositions.yuqing },
  { id:"objects", label:road.value.map ? "青嶂关行路图" : "摊上的残图", ...marketPositions.chart },
  ...(showMarketJobs.value ? [{ id:"work", kind:marketJobsOpen.value && active.value === "work" ? undefined : "person" as const,
    speaker:"坊市掌柜", label:marketWorkTitle.value ? `续办${marketWorkTitle.value}` : "坊市里的活计",
    speech:marketWorkTitle.value ? "上回那桩活还给你留着，账上记着做到哪一步了。" : "药单在这边，潮药还等着拣。你想接哪桩，先看看工钱。", ...marketPositions.steward }] : []),
  { id:"prepare", label:"随身行装", x:18, y:83 },
  { id:"road", label:road.value.map && !road.value.passed ? "往青嶂关的街口" : "前路与归途", x:88, y:60 },
]);
const roadObjects = computed(() => {
  const r = road.value;
  if (r.stage === "camp") return r.map ? [{ id: "objects", label: "青嶂关行路图", ...campMapPosition }] : [];
  if (r.stage === "beyond") {
    const mark = pavilionRoad(r.solution).mark;
    return r.passed && mark ? [{ id: "objects", label: mark.label, x: mark.x, y: mark.y, hitArea: mark }] : [];
  }
  return [{ id: "objects", label: atSealedArray.value ? "封住的阵口" : atGuardArray.value ? "守阵石口" : props.game.expedition.cleared === 1 ? "药签下的旧阵" : cartMarks.value ? "石阶上的三道短线" : "山口与阵纹", ...passPositions.inscription }];
});
const hotspots = computed(() => cartStep.value !== undefined ? [
  { id:"work", actorControl:cartStep.value === 2, label:cartStep.value === 2 ? "药车过弯" : cartStep.value === 0 ? "打滑的药车" : "石上的三道短线", x:cartStep.value === 0 ? 47 : 58, y:cartStep.value === 0 ? 75 : 66 },
] : road.value.stage === "home" ? homePoints.value : road.value.stage === "market" ? marketPoints.value : inPavilion.value ? [
  { id:"person", hitArea: {x:roadSpeakerFoot("lookout").x,y:61,width:10,height:38}, kind:"person" as const, label:"守簿人", speech:pavilionKeeperLine(road.value), x:roadSpeakerFoot("lookout").x, y:62 },
  { id:"objects", hitArea:{x:30.5,y:45.5,width:9,height:8}, label:"灯下的路簿", x:28.5, y:46 },
  { id:"road", label:"前路与归途", x:79, y:55 },
] : [
  road.value.stage === "pass" ? {
    id:"person", kind:"person" as const, label:person.value.name,
    speech:spokenReply.value || person.value.line, ...passPositions.qingzhang,
  } : { id: "person", labelOnly: person.value.name === "郁青留下的话", hitArea: person.value.name === "郁青留下的话" ? undefined : {x:roadSpeakerFoot(road.value.stage).x,y:roadSpeakerFoot(road.value.stage).y-20,width:11,height:37}, kind: person.value.name === "郁青留下的话" ? undefined : "person" as const, label: person.value.name, speech: person.value.name === "郁青留下的话" ? undefined : road.value.stage === "beyond" ? person.value.line : spokenReply.value || person.value.line, x: roadSpeakerFoot(road.value.stage).x, y: road.value.stage === "beyond" ? 62 : 52 },
  ...roadObjects.value,
  ...(meetDuan.value ? [{id:"duan", actor:"/art/characters/raider.webp", kind:"person" as const, label:"段厉", x:69,y:60,foot:{x:69,y:89},nearbySpeech:true,speechAnchor:{x:69,y:47},speech:"前辈……当年石涧那本札记还在。我这就放下刀。"}] : []),
  ...(cartOnSite.value ? [{ id:"driver", kind:"person" as const, label:"车把式", speech:cartReading.value.speech, ...passPositions.cartGrip }] : []),
  ...(road.value.stage === "beyond" ? [] : [{ id: "prepare", label: cartOnSite.value ? "药车与行装" : road.value.stage === "camp" ? "行营药囊" : "药队与行装",
    ...(cartOnSite.value ? passPositions.cartGrip : road.value.stage === "camp" ? campPouchPosition : {x:22,y:76}) }]),
  { id: "road", label: "前路与归途", x: road.value.stage === "pass" ? 90 : 79, y: road.value.stage === "pass" ? 63 : 57 },
]);
watch(() => props.game.adventure.road.stage, () => {
  active.value = "";
  justJoinedMap.value = false;
});
watch(() => !!props.game.expedition.duel, inBattle => {
  // Keep the existing expedition inspector mounted for the outcome after the seal has opened.
  if (inBattle && ["objects","driver"].includes(active.value)) active.value = "prepare";
});
watch(() => props.game.adventure.road.map, async (joined, previous) => {
  justJoinedMap.value = joined && !previous && road.value.stage === "market";
  if (justJoinedMap.value && ["person","objects"].includes(active.value)) {
    await nextTick();
    const departure = panel.value?.querySelector(".market-departure");
    const scroller = departure?.closest<HTMLElement>(".scene-observation");
    if (scroller) scroller.scrollTop = 0;
    panel.value?.querySelector<HTMLButtonElement>(`[data-hotspot="${active.value}"]`)?.focus({ preventScroll:true });
  }
});
const choiceGroup = (action: RoadAction) =>
  ["thanks", "talk", "accept", "deliver", "verify", "preserveMedicine", "invite"].includes(action) ? "person" :
  ["inspect", "holdWindTrace", "challenge", "shelteredChallenge"].includes(action) ? "objects" :
  ["art", "relic", "friend"].includes(action) ? (road.value.stage === "camp" && road.value.map ? "objects" : "prepare") : "road";
const showLegacy = ref(false);
const pavilionFoundation = computed(() => returnFromRidgeLabel(props.game));
const epilogueDismissed = ref(false);
const showEpilogue = computed(
  () =>
    road.value.surveyed &&
    road.value.stage === "lookout" &&
    !epilogueDismissed.value,
);
function keyboard(event: KeyboardEvent) {
  const target = event.target as HTMLElement;
  if (
    event.repeat ||
    props.game.expedition.duel || expeditionFinishing.value ||
    event.altKey ||
    event.ctrlKey ||
    event.metaKey ||
    event.shiftKey ||
    target.closest("input, textarea, select, [contenteditable], [inert]")
  )
    return;
  if (event.key === "Escape") {
    active.value = "";
    world.value?.cancel();
    showLegacy.value = false;
    panel.value
      ?.querySelectorAll("details[open]")
      .forEach((node) => node.removeAttribute("open"));
    return;
  }
  if (
    locked.value ||
    active.value !== "objects" ||
    road.value.stage !== "pass" ||
    road.value.obstacle === "none" ||
    road.value.passed
  )
    return;
  const key = solutionKeys[Number(event.key) - 1];
  if (!/^[123]$/.test(event.key) || !key || road.value.prepared === key) return;
  const action = passSolutions[key].prepare;
  if (!roadError(props.game, action)) {
    event.preventDefault();
    invoke(action);
  }
}
const solutionKeys = Object.keys(passSolutions) as PassSolution[];
const echo = computed(() => passEcho(props.game));
const road = computed(() => props.game.adventure.road);
const scout = computed(() => !roadError(props.game, "scoutPass"));
const atCampMap = computed(() => road.value.stage === "camp" && active.value === "objects");
const campTraining = computed(() => atCampMap.value || (road.value.stage === "camp" && !road.value.map && active.value === "prepare"));
watch(() => road.value.thanked, async (thanked, before) => {
  if (!thanked || before || road.value.stage !== "home" || !["healer","person","basket"].includes(active.value)) return;
  active.value = "person";
  await nextTick();
  panel.value?.querySelector<HTMLButtonElement>('[data-hotspot="person"]')?.focus({ preventScroll:true });
});
const waitingCart = computed(() => road.value.stage === "pass" && !road.value.passed &&
  props.game.expedition.cleared === 0 && !props.game.expedition.duel);
const cartOnSite = computed(() => atPass.value && props.game.expedition.cleared <= 1 &&
  !props.game.expedition.duel && !expeditionFinishing.value && !expeditionSettlement.value);
const cartReading = computed(() => roadsideCargo(props.game.expedition));
const inspectingEscort = computed(() => cartOnSite.value && ["driver","prepare"].includes(active.value));
watch(() => props.game.expedition.accepted, async (accepted, previous) => {
  if (!accepted || previous || !inspectingEscort.value) return;
  const target = active.value;
  await nextTick();
  panel.value?.querySelector<HTMLButtonElement>(`[data-hotspot="${target}"]`)?.focus({ preventScroll:true });
});
const inscription = computed(() => {
  const r = road.value;
  if (atSealedArray.value) return "药签上的旧印正合阵口的石纹。";
  if (atGuardArray.value) return "石纹还在微颤，阵核仍守在旧阵里面。";
  if (props.game.expedition.cleared === 1) return "药签压着半道石纹，签上的旧印与石缝相合。";
  if (r.discoveries.includes("marks")) return "三道短线斜穿石纹，都指向石阶的内弯。";
  if (r.obstacle === "mist") return "雾影漫过裂口，石纹时隐时现。";
  if (r.obstacle === "gale") return "外阶的砂子擦过石纹，裂口里还积着薄土。";
  return "石纹沿裂口折向两侧，外阶的草梢贴着石面。";
});
const sceneGoal = computed(() => {
  if (active.value === "work" || inspectingMarketMap.value || takingLeave.value ||
    (active.value && (inPavilion.value || atPass.value || road.value.stage === "home")))
    return "";
  if (atSealedArray.value) return swordOverArray(props.game)
    ? "两道石影压在阵口。升到刻痕上方，便能看清哪一道踩实了。"
    : "青嶂去守退路，等你叫他开阵。阵核由你来对付。";
  if (resumeEscort.value && !active.value) return "药车还在等你。上回只用了筹备的一月，补给灵石还在囊中。";
  if (scout.value && road.value.stage === "camp" && !active.value)
    return road.value.ally ? `山下的扁担吱呀作响。${guide.value}仰头望了望崖顶，把手里的绳子递给脚夫。`
      : "药队停在山腰的窄道上。队尾的脚夫单手托着药担，另一只手攀住了石壁。";
  if (road.value.stage === "camp" && road.value.map)
    return active.value ? "" : "布药囊搁在脚边，青嶂关的航图摊在另一头的石面上。";
  if (road.value.stage === "beyond") return active.value ? "" : pavilionRoad(road.value.solution).verse;
  if (waitingCart.value && props.game.expedition.accepted)
    return props.game.expedition.effect === "loss" ? "车轮已经垫稳，车把式在车旁等你歇过脚。" : "药篓已经系牢，车把式扶着车辕等你动身。";
  if (waitingCart.value && road.value.obstacle !== "none")
    return "车把式把断绳绕回掌心，身旁的药车还等着人护送。";
  const escort = expeditionGoal(props.game);
  if (escort) return escort;
  if (waitingCart.value) return "药车在裂石旁候着。车把式朝你招手，正缺人护车。";
  if (road.value.stage === "home" && !road.value.thanked)
    return "药工正在补篓，手边的矮凳上摊着一张缺角的航图。";
  if (road.value.stage === "market" && !road.value.met)
    return "石阶尽头就是坊市。茶棚边有人摊开了一张图。";
  if (road.value.stage === "market" && !road.value.passed)
    return road.value.map ? "摊上的航图已合，墨线从街口通往青嶂关。" : road.value.commission ? `图角压在药秤边，${guide.value}等着这包伤药。` : `秤边露着半角旧纸，${guide.value}就在图摊旁。`;
  if (inPavilion.value && !road.value.surveyed) return "灯下的路簿摊着，刚过的那段山路还空着一笔。";
  return roadGoal(props.game);
});
const scene = computed(() => {
  const r = road.value,
    base = roadScenes[r.stage];
  if (r.stage === "market" && guideActor(props.game) && !r.map)
    return { ...base, body: "街口茶棚下，渡尺传人从尺匣里取出半张旧图。纸角的印记与药队旧簿上一模一样。" };
  if (r.stage === "home" && keeper.value.successor)
    return { ...base, body: "掌药人拨了拨炉灰。药工低头补着一只旧篓，矮凳上的护路簿翻开了一角。" };
  if (atSealedArray.value)
    return { ...base, body: "药签上的旧印与石阶阵纹相合。转运册还压在阵里。" };
  const intermission = expeditionIntermission(props.game);
  if (intermission && ["pass", "camp", "market"].includes(r.stage))
    return { ...base, body: intermission };
  if (echo.value) return { ...base, body: echo.value.body };
  if (r.stage === "beyond" && r.surveyed)
    return {
      ...base,
      body: "再次越过山口，云海依旧辽阔。你认得那段背风的石阶，也看见旅人沿着你标出的方向前行。远处旅亭的灯，已经不再陌生。",
    };
  if (r.stage === "market" && r.map)
    return {
      ...base,
      body: r.surveyed
        ? `药队顺着你画下的归路回来了。${guide.value}在茶摊替你留了位子，摊上的航图多出一段熟悉的线。茶碗底下压着药队捎回来的字条。`
        : `送往山口的伤药已经装车。${guide.value}收好图夹，在茶摊替你留着热茶。你手中的航图不再残缺，青嶂关的道路就在眼前。`,
    };
  if (r.stage === "lookout" && r.surveyed)
    return {
      ...base,
      body: "有人沿着你留下的字迹读了一遍，又回头看了看山口。守簿人把这一页留在案头，等下一拨人来看。",
    };
  return base;
});
const locked = computed(
  () =>
    props.busy ||
    !!props.game.expedition.duel ||
    props.game.status !== "alive" ||
    !!props.game.pending ||
    !!props.game.social.scene ||
    !!props.game.social.arena.duel,
);
watch(locked,value=>{if(value){world.value?.cancel();world.value?.skip();}});
const observations = computed(() =>
  (Object.keys(roadClues) as RoadClue[])
    .filter((key) => roadClues[key].stage === road.value.stage)
    .map((key) => ({ key, ...roadClues[key] })),
);
const choices = computed<{ action: RoadAction; label: string }[]>(
  () =>
    ({
      home: [
        { action: "thanks", label: "替药工按住篓底，问问山下的路" },
        { action: "market", label: "带上缺角航图，前往坊市" },
      ],
      market: [
        { action: "talk", label: `把旧图摊给${guide.value}看` },
        { action: "accept", label: "替脚夫备一包伤药" },
        { action: "preserveMedicine", label: `用长春诀续养湿药，拼合航图 · 补灵草 ${springMedicineHerbs}` },
        { action: "verify", label: "帮忙辨药，拼合航图 · 神识 6 / 心得 2" },
        { action: "deliver", label: "交付灵草 4，换取图角并拼合航图" },
        { action: "invite", label: `邀请${guide.value}一起探路` },
        {
          action: "pass",
          label: road.value.passed ? "重访云外长路 · 免费" : road.value.ally ? `与${guide.value}循图前往青嶂关` : "收起航图，独自前往青嶂关",
        },
      ],
      pass: [
        { action: "inspect", label: "随青嶂看一阵山风" },
        { action: "holdWindTrace", label: "以灵元牵住阵痕，踏上外阶" },
        {
          action: "challenge",
          label: road.value.passed
            ? "已经过关"
            : `正面过关 · 把握 ${roadDetails(props.game).chance}% · 灵石 4 / 失败伤势 +1`,
        },
        {
          action: "shelteredChallenge",
          label: `循避风路过关 · 把握 ${roadDetails(props.game, "sheltered").chance}% · 灵石 6 / 失败安全撤回`,
        },
        { action: "camp", label: "退回行营，制定准备计划" },
        { action: "market", label: `回坊市找${guide.value}` },
      ],
      camp: [
        { action: "art", label: "以功法稳住护体" },
        { action: "relic", label: "用灵器抵御山风" },
        { action: "friend", label: "与熟悉路况的人同行" },
        {
          action: "pass",
          label: road.value.passed
            ? "重走已打通的路 · 免费"
            : scout.value ? "随药队步行到关前" : "按计划准备后，再赴青嶂关",
        },
        { action: "market", label: "返回坊市" },
      ],
      beyond: [{ action: "lookout", label: "辞别青嶂，沿石道去云栈旅亭" }],
      lookout: [
        { action: "market", label: `回坊市告诉${guide.value}旅亭的消息` },
        { action: "back", label: "沿归路返回行营" },
      ],
    })[road.value.stage] as { action: RoadAction; label: string }[],
);
const growth = computed(() => [
  {
    label: "凝神辨雾 · 最多三月",
    hint: `神识 ${props.game.sense}/${senseLimit(props.game.realm, props.game.spirit)}；迷雾中达到 8 更有利`,
    intent: { type: "advance", activity: "meditate", months: 3 } as Intent,
    error:
      props.game.sense >= senseLimit(props.game.realm, props.game.spirit) ? "神识已满" : actionError(props.game, "meditate"),
  },
  {
    label: "研读航图 · 最多两月",
    hint: `心得 ${props.game.study}/4；辨药委托需要 2`,
    intent: { type: "advance", activity: "study", months: 2 } as Intent,
    error:
      props.game.study >= 4 ? "心得已满" : actionError(props.game, "study"),
  },
  {
    label: "筹措盘缠 · 最多三月",
    hint: "劳作每月收入；用于灵草、功法与灵器",
    intent: { type: "advance", activity: "work", months: 3 } as Intent,
    error: actionError(props.game, "work"),
  },
  {
    label: "闭关固本 · 六月",
    hint: `根基 ${props.game.foundation}/24；消耗灵石 8，增加根基 6`,
    intent: { type: "prepare", kind: "retreat" } as Intent,
    error: preparationError(props.game, "retreat"),
  },
  {
    label: "修炼至下一段进展 · 最多十二月",
    hint: `修为 ${props.game.qi}/360；遇要事即出关，等你亲自答复`,
    intent: { type: "advance", activity: "cultivate", months: 12 } as Intent,
    error: actionError(props.game, "cultivate"),
  },
  {
    label: "养伤休整 · 最多三月",
    hint: `当前伤势 ${props.game.injury}；伤势会降低过关把握`,
    intent: { type: "advance", activity: "rest", months: 3 } as Intent,
    error: actionError(props.game, "rest"),
  },
]);
const visibleGrowth = computed(() => growth.value.filter(({ intent }) => {
  const activity = intent.type === "advance" ? intent.activity : "";
  if (road.value.stage !== "camp") return ["study", "meditate", "work"].includes(activity);
  if (!road.value.map) return true;
  return campTraining.value ? activity !== "rest" : activity === "rest";
}));
const visibleChoices = computed(() =>
  choices.value.filter(({ action }) => {
    const r = road.value;
    if (
      ["challenge", "shelteredChallenge", "art", "relic", "friend"].includes(
        action,
      ) &&
      (!showLegacy.value || r.passed)
    )
      return false;
    if (action === "thanks") return !r.thanked;
    if (action === "talk") return !r.met;
    if (action === "accept") return r.met && !r.commission;
    if (action === "preserveMedicine")
      return r.commission && !r.map && props.game.realm === 0 && props.game.journey.known.includes("spring");
    if (action === "deliver" || action === "verify")
      return r.commission && !r.map;
    if (action === "invite") return r.map && !r.ally && !marketDeparture.value;
    if (action === "inspect") return r.obstacle === "none";
    if (action === "holdWindTrace") return !r.passed;
    if (action === "shelteredChallenge") return r.obstacle !== "none" && !cartCrossing.value;
    return true;
  }),
);
const activeChoices = computed(() => {
  const list = visibleChoices.value
    .filter(({ action }) => choiceGroup(action) === active.value ||
      (inspectingMarketMap.value && ["deliver","verify","preserveMedicine"].includes(action)) ||
      (action === "thanks" && ["healer","basket"].includes(active.value)) ||
      (active.value === "person" && action === "lookout"))
    .map(choice => ({ ...choice, error: roadError(props.game, choice.action), hint: medicineHint(choice.action) }));
  if (road.value.stage === "market" && road.value.commission && !road.value.map)
    list.sort((a, b) => Number(!!a.error) - Number(!!b.error));
  return list;
});
function medicineHint(action: RoadAction) {
  const s = props.game;
  if (action === "verify") return s.sense >= 6 && s.study >= 2 ? "挑出毒叶，不耗灵草。" : "";
  if (s.realm || s.journey.main !== "spring") return "";
  if (action === "preserveMedicine") return "护住白须。" + springEscortStock(s.herbs - springMedicineHerbs);
  if (action === "deliver") return "换掉整包湿药。" + springEscortStock(s.herbs - 4);
  return "";
}
const homeDeparture = computed(() => road.value.stage === "home" && road.value.thanked && ["healer", "person", "objects"].includes(active.value));
const marketDeparture = computed(() => road.value.stage === "market" && road.value.map && !road.value.passed &&
  (active.value === "objects" || (active.value === "person" && justJoinedMap.value)));
const resumeEscort = computed(() => {
  const q = props.game.expedition;
  return road.value.stage === "camp" && q.accepted && !q.duel && !q.cleared && pausedDeparture(q.last);
});
const campDelivery = computed(() => road.value.stage === "camp" && !road.value.passed && props.game.expedition.cleared === 1);
const arrayField = computed(() => !expeditionOnStage.value && !props.game.realm &&
  (active.value === "prepare" || (active.value === "objects" && atPass.value)) &&
  ((props.game.expedition.cleared === 1 && (props.game.journey.learning.relic || active.value === "objects")) ||
    props.game.expedition.cleared === 2));
const atFirstArray = computed(() => atPass.value && props.game.expedition.cleared === 1);
const atSearchedArray = computed(() => atPass.value && props.game.realm === 0 && props.game.expedition.cleared === 2);
const atArray = computed(() => atFirstArray.value || atSearchedArray.value || atGuardArray.value);
const expeditionOnStage = computed(() => !!props.game.expedition.duel || expeditionFinishing.value || !!expeditionSettlement.value);
const showRoadControls = computed(() => {
  if (expeditionOnStage.value) return true;
  if (active.value === "person")
    return activeChoices.value.length > 0 || homeDeparture.value || marketDeparture.value || talkingAtPass.value || inPavilion.value;
  return !!active.value && active.value !== "work" && !(active.value === "road" && showEpilogue.value);
});
const showRoadContext = computed(() => !expeditionOnStage.value && !resumeEscort.value && !arrayField.value &&
  active.value !== "work" && road.value.stage !== "home" && !inPavilion.value &&
  !talkingAtPass.value && !takingLeave.value && !inspectingMarketMap.value && !inspectingEscort.value &&
  !(atPass.value && atArray.value && (active.value === "objects" || active.value === "prepare")),
);
const showingPassPlans = computed(() =>
  active.value === "objects" && atPass.value && road.value.obstacle !== "none",
);
const repeatsPassFinding = computed(() => {
  const { prepared, result } = road.value;
  return showingPassPlans.value && prepared !== "none" && result.startsWith(passSolutions[prepared].finding);
});
const marketConversation = computed(() => road.value.stage === "market" && active.value === "person");
const marketSpeech = computed(() => {
  if (road.value.commission && !road.value.map) return medicineRequest(props.game).speech;
  return spokenReply.value || marketReply.value || person.value.line;
});
const repeatsCommission = computed(() => marketConversation.value && road.value.commission && !road.value.map &&
  !!spokenReply.value && !props.receipt?.changes.length && !props.receipt?.scene?.unlocks.length);
const reserveForEscort = computed(() => !props.game.realm && props.game.journey.main === "spring" &&
  props.game.herbs >= springMedicineHerbs && props.game.herbs < springMedicineHerbs + herbsForPair &&
  !!roadError(props.game, "verify"));
const salvage = computed(() => packetWays(props.game));
const needsHerbs = computed(() => (marketConversation.value || inspectingMarketMap.value) && road.value.commission && !road.value.map &&
  (!props.game.shortLoops.work || props.game.shortLoops.work.def === "sort") &&
  (!canSupplyMedicine(props.game) || reserveForEscort.value));
const jobReturn = computed(() => {
  if (road.value.stage !== "market" || road.value.passed || props.game.shortLoops.work) return;
  if (road.value.map) return { point: "objects", label: "回航图旁 · 整备或前往青嶂关" };
  if (road.value.commission && canCompleteMedicine(props.game))
    return { point: "person", label: `回${guide.value}的图摊 · 选交药方式` };
});
const bend = computed(() => firstBend(props.game));
const cartFromCommission = computed(() => marketConversation.value && road.value.commission && !road.value.map &&
  !props.game.shortLoops.completed.cart && (!props.game.shortLoops.work || props.game.shortLoops.work.def === "cart"));
const passingCart = computed(() => road.value.stage === "market" && !props.game.realm &&
  !active.value && road.value.commission && !road.value.map &&
  !props.game.shortLoops.completed.cart && !props.game.shortLoops.work &&
  !shortLoopQuote(props.game, "accept:cart").error);
const showResources = computed(() => showRoadContext.value && (road.value.stage !== "market" || !!active.value) &&
  !(atPass.value && !active.value && (waitingCart.value || road.value.obstacle === "none")) &&
  (!marketConversation.value || (road.value.commission && !road.value.map)),
);
const person = computed(() =>
  road.value.stage === "beyond" && (!road.value.surveyed || !echo.value)
    ? { name: "青嶂", image: "/characters/qingzhang.jpg", line: pavilionRoad(road.value.solution).farewell }
    : echo.value
    ? { name: echo.value.name, image: echo.value.image, line: echo.value.quote }
    : road.value.stage === "pass"
        ? {
            name: "青嶂",
            image: "/characters/qingzhang.jpg",
            line:
              props.game.expedition.cleared === 2
                ? props.game.realm === 0
                  ? "阵口由我守着。先回山下安顿药队，待你筑基，我们再取阵核中的证据。"
                  : atSealedArray.value
                    ? "我守退路。你准备好了就叫我开阵，阵核交给你。"
                    : "阵核还在。再理一遍行装，准备好了就进去。"
                : road.value.discoveries.includes("marks")
                  ? "那道刻痕通到背风处。脚踩石阶，别碰旁边的草根。"
                  : (road.value.obstacle !== "none" && dialogueLead(road.value.result,"青嶂")) ||
                    (road.value.obstacle === "mist" ? "眼熟的路最容易认错。你数数外阶有几级，等雾动一下，再数一遍。"
                  : road.value.obstacle === "gale" ? "石缝里那层土还在。站到内弯去，看看同一阵风在那里是什么分量。"
                  : "脚往里收半步。你听，风还在关楼外头，这里的砂子已经响了。"),
          }
        : {
            name:
              road.value.stage === "market" ||
              (road.value.stage === "camp" && road.value.ally)
                ? guide.value
                : "郁青留下的话",
            image: guideActor(props.game) ?? "/characters/yuqing.jpg",
            line:
              road.value.stage === "market" && !road.value.met
                ? guideActor(props.game) ? "前辈，请慢些收图。郁师傅传下这把渡尺时，尺匣里也夹着半张。您看，是不是正好合得上？"
                  : "慢些收图。你纸上这道墨痕，我在药工的案头见过。"
                : road.value.discoveries.includes("names") &&
              road.value.stage === "market"
                ? "原来这些年，是他替我们守着回来的路。"
                : road.value.surveyed && road.value.stage === "market"
                  ? "你留下的路，已经有人在走。"
                  : ["beyond", "lookout"].includes(road.value.stage)
                    ? "旅亭看见的，也替我记下来。"
                    : road.value.ally
                      ? "你护住气息，我替你辨路。遇到险处，先喊我。"
                      : "这张图沾过水，东边那条线花了。你若走到旅亭，替我核一核。",
          },
);
</script>
<template>
  <section
    ref="panel"
    tabindex="0"
    class="adventure-panel road-panel world-story-panel"
    :data-weather="scene.mood"
    @keydown="keyboard"
    aria-label="走出听松山主线"
  >
      <AuctionScene v-if="auctionOpen" :game="game" :busy="busy" venue="market" @act="emit('act',$event)" @close="auctionOpen=false" />
      <NarrativeStage v-else :image="arrayField ? '/art/scene2d/qingzhang-pass-v1.webp' : cartStep === undefined ? scene.image : '/scenes/mist-path.jpg'" :title="arrayField ? '青嶂旧阵' : cartStep === undefined ? scene.name : '渡口药道'" :goal="sceneGoal" :compact-inspector="active === 'work' && marketJobsOpen" :class="{ 'pavilion-field': inPavilion && cartStep === undefined, 'market-work': active === 'work' && marketJobsOpen, 'cart-work': cartStep !== undefined, 'market-person': marketConversation, 'market-map': inspectingMarketMap, 'cart-talk': inspectingEscort && active === 'driver', 'pass-cart': inspectingEscort && active === 'prepare', 'pass-mark': atPass && active === 'objects' && !game.expedition.duel && !expeditionFinishing && !expeditionSettlement, 'pass-talk': talkingAtPass || (takingLeave && active === 'person'), 'pavilion-desk': inPavilion && ['objects','person'].includes(active) }" :body="cartStep === undefined ? scene.body : undefined"
        :stage-key="`road-${road.stage}`" :hotspots="arrayField || game.expedition.duel || expeditionFinishing || expeditionSettlement ? [] : hotspots" :active="active" :battle="!!game.expedition.duel || expeditionFinishing || !!expeditionSettlement"
        before-choice @select="selectObject" @close="closeInspector">
      <template v-if="cartOnSite" #prop-driver><span class="prop-art escort-driver" aria-hidden="true"></span></template>
      <template v-if="cartOnSite" #prop-prepare><span class="prop-art escort-cart">
        <img src="/art/escort/cart.webp" alt="" />
        <img v-if="game.expedition.accepted && game.expedition.cleared === 0" class="cart-load" src="/art/items/herbs.webp" alt="" />
      </span></template>
      <template v-else-if="road.stage === 'camp'" #prop-prepare><img class="prop-art camp-pouch" :src="ferryPouchArt" alt="" /></template>
      <template v-if="road.stage === 'pass'" #prop-person><CharacterSprite class="prop-art pass-keeper" character="qingzhang" :label="person.name" /></template>
      <template v-else-if="road.stage === 'market' && cartStep === undefined" #prop-person>
        <img v-if="guideActor(game)" :src="guideActor(game)" :alt="person.name" class="prop-art" />
        <CharacterSprite v-else class="prop-art" character="yuqing" :label="person.name" />
      </template>
      <template v-if="road.stage === 'market' && cartStep === undefined && showMarketJobs" #prop-work><img class="prop-art market-steward" src="/art/characters/market-steward.webp" alt="坊市掌柜" /></template>
      <template v-if="atPass" #prop-objects><img class="prop-art pass-stone" src="/art/conclave/spirit-array-stone-v1.webp" alt="" /></template>
      <template v-else-if="road.stage === 'camp' && road.map" #prop-objects><MarketMapFolio :guide="guide" class="prop-art camp-map" display="stall" :joined="road.map" :met="road.met" /></template>
      <template v-else-if="road.stage === 'market' && cartStep === undefined" #prop-objects><MarketMapFolio :guide="guide" class="prop-art" display="stall" :joined="road.map" :met="road.met" /></template>
      <template v-if="['home', 'market', 'pass'].includes(road.stage)" #prop-road><WoodenArrow signpost class="prop-art" /></template>
      <template #foreground>
        <FieldSign v-if="!active && !expeditionFinishing && !expeditionSettlement" scene="road" :game="game" :busy="locked" @act="emit('act',$event)" />
      </template>
      <template #world="{ choose }">
        <MarketCartCall v-if="passingCart" :busy="locked" @inspect="openMarketJobs('cart')" />
        <CartRoadField v-if="cartStep !== undefined" :step="cartStep" :action="cartAction" :gender="game.social.gender" :age="game.age" :realm="game.realm" />
        <ArrayField v-else-if="arrayField" :game="game" />
        <RoadWorld v-else v-show="!game.expedition.duel" ref="world" :game="game" @performed="!marketDeparture && (active = '')" />
        <RoadHomeField v-if="road.stage === 'home' && !game.expedition.duel && !expeditionFinishing && !expeditionSettlement" :active="active" :keeper="keeper" @select="choose" />
      </template>
        <template #heading-actions="{ choose }">
          <button v-if="waitingCart && cartOnSite && !active" :disabled="locked" @click="choose('driver')">
            找车把式{{ game.expedition.accepted ? '准备动身' : '接护送' }}<WoodenArrow />
          </button>
          <button v-else-if="resumeEscort && !active" :disabled="locked" @click="choose('prepare')">回药队查看出发准备<WoodenArrow /></button>
          <button v-else-if="scout && !active && road.stage === 'camp'" :disabled="locked" @click="choose('road')">到风口看药队<WoodenArrow /></button>
          <button v-else-if="campDelivery && !active && !expeditionFinishing && !expeditionSettlement" :disabled="locked" @click="selectObject('prepare')">{{ game.journey.learning.relic ? '沿药签查看旧阵' : '取护送谢礼 · 查看旧阵' }}<WoodenArrow /></button>
          <button v-else-if="(atFirstArray || atSearchedArray || atSealedArray) && !active && !expeditionFinishing && !expeditionSettlement"
            :disabled="locked" @click="choose('objects')">{{ atSealedArray ? '查看开阵准备' : atSearchedArray ? '查看取出药签的阵眼' : '沿药签查看旧阵' }}<WoodenArrow /></button>
          <button v-else-if="inPavilion && !active && pavilionFoundation" :disabled="locked" @click="emit('foundation')">{{ pavilionFoundation }}<WoodenArrow /></button>
        </template>
        <template v-if="showResources" #status><span>灵石 {{ formatStones(game.stones) }} · 灵草 {{ game.herbs }}</span></template>
        <template #notes>
          <p v-if="road.stage === 'camp' || road.stage === 'beyond'">{{ expeditionGoal(game) || roadGoal(game) }}</p>
          <details v-if="road.result"><summary>回看上次行路的经过</summary><p>{{ road.result }}</p></details>
          <OriginNotes :game="game" :busy="busy" @act="emit('act', $event)" />
        </template>
        <template v-if="active === 'duan' && meetDuan">
          <p>他握着刀柄的手紧了紧。怀里露出一角油纸，还是当年的折痕。</p>
          <button :disabled="locked" @click="invoke('reclaimNotes')">一招卸刀，取回札记 · 研读重门阵</button>
          <button :disabled="locked" @click="invoke('returnNotes')">将札记还给卢雁回 · 换听风落钉图</button>
        </template>
        <RoadEpilogue v-if="active === 'road' && showEpilogue" :game="game" :locked="locked" @return="epilogueDismissed = true" @continue="continueMist">
          <template v-if="pavilionFoundation" #foundation-action>
            <button class="primary" :disabled="locked" @click="emit('foundation')">{{ pavilionFoundation }}<WoodenArrow /></button>
          </template>
        </RoadEpilogue>

        <button v-if="active === 'work' && !marketJobsOpen" @click="openMarketJobs()">{{ marketWorkTitle ? '续办' + marketWorkTitle : '看看坊市里的活计' }}<WoodenArrow /></button>
        <ShortLoopBoard v-if="active === 'work' && marketJobsOpen" :preferred-job="preferredJob" :game="game" :busy="busy" :receipt="receipt" @act="marketAction" @pause="pauseMarketWork">
          <template #onward>
            <button v-if="jobReturn" class="job-return" :disabled="locked" @click="selectObject(jobReturn.point)">{{ jobReturn.label }}<WoodenArrow /></button>
          </template>
          <template #settled>
            <button v-if="game.realm === 0 && game.journey.main === 'blade' && !game.journey.relics.sword"
              :disabled="locked" @click="emit('forge')">去炉房看听松灵剑</button>
          </template>
        </ShortLoopBoard>
        <button v-if="scout && (active === 'road' || atCampMap || marketDeparture)" :disabled="locked" @click="invoke('scoutPass')">
          御剑探路，给药队引路到关前<small>近郊不耗年月 · 俯察刻痕，守阵时可凌空截击</small>
        </button>
        <SceneResponse v-if="!(scout && active === 'road') && showRoadContext && !marketDeparture && road.result && !repeatsCommission && !repeatsPassFinding && (active !== 'person' || personResult) && (road.stage !== 'market' || marketConversation)" label="刚才的经过" :text="road.result" :receipt="receipt?.scene?.chapter === 'road' ? receipt : null" />
        <WetMedicine v-if="(marketConversation || inspectingMarketMap) && salvage.length"
          :ways="salvage" :cart-open="!shortLoopQuote(game, 'accept:cart').error" :busy="locked" @apply="invoke" />
        <div v-if="needsHerbs" class="medicine-sources">
          <button :disabled="locked" @click="openMarketJobs('sort')">
            {{ reserveForEscort ? '留草护车，先去分拣' : '去药铺看分拣' }}<small>验收后得灵草 {{ sortingReward.herbs }}、灵石 {{ sortingReward.stones }}</small>
          </button>
          <button v-if="!game.shortLoops.work" :disabled="locked || game.stones < herbBundle.cost.stones"
            @click="emit('act', {type:'supplies'})">
            就地购灵草 {{ herbBundle.reward.herbs }}<small>灵石 −{{ herbBundle.cost.stones }} · {{ game.stones < herbBundle.cost.stones ? '还差 ' + (herbBundle.cost.stones - game.stones) + ' 枚' : '不耗月份' }}</small>
          </button>
        </div>
      <section v-if="showRoadControls" class="scene-controls" aria-label="行路与准备操作区">
        <template v-if="!expeditionOnStage">
          <p v-if="inspectingEscort && active === 'prepare'" class="cart-observation">{{ cartReading.observation }}</p>
          <p v-if="!arrayField && road.stage === 'camp' && active === 'prepare'">铺石上搁着一只布囊，红绳绕了两匝，打着活结。</p>
          <MarketMapFolio :guide="guide" v-if="atCampMap" display="detail" :joined="road.map" :met="road.met" />
          <button v-if="!arrayField && road.stage === 'camp' && road.map && active === 'prepare'" @click="selectObject('objects')">到图边安排修行<WoodenArrow /></button>
          <p v-if="road.stage === 'beyond' && active === 'objects'">{{ pavilionRoad(road.solution).verse }}</p>
          <button v-if="inspectingEscort && active === 'driver' && game.expedition.cleared === 1" @click="selectObject('prepare')">到车边看看<WoodenArrow /></button>
          <p v-if="atPass && active === 'objects' && !game.expedition.duel && !expeditionFinishing && !expeditionSettlement" class="pass-inscription">{{ inscription }}</p>
          <div v-if="marketDeparture" class="market-departure">
            <span v-if="!game.realm && !game.expedition.accepted" class="escort-invite">航图已合。到青嶂关找车把式接护送。<template v-if="game.journey.main === 'spring'">{{ springEscortStock(game.herbs) }}</template></span>
            <span v-else>航图已合，能沿关前药道前行。</span>
            <div class="chart-travel">
              <button :disabled="locked || !!roadError(game, 'pass')" @click="invoke('pass')">{{ road.ally ? '与' + guide + '循图前往青嶂关' : '循图走上青嶂药道' }}<WoodenArrow /></button>
              <button v-if="!road.ally" :disabled="locked || !!roadError(game, 'invite')" @click="invoke('invite')">邀请{{ guide }}一起探路</button>
            </div>
            <DepartureTraining :game="game" :busy="locked" @work="openMarketJobs" @act="emit('act', $event)" />
            <details v-if="marketConversation && personResult">
              <summary>回看刚才的经过</summary>
              <SceneResponse label="刚才的经过" :text="road.result" :receipt="receipt?.scene?.chapter === 'road' ? receipt : null" />
            </details>
          </div>
          <MarketMapFolio :guide="guide" v-if="active === 'objects' && road.stage === 'market'" display="detail" :joined="road.map" :met="road.met" />
        </template>
        <ExpeditionPanel
          v-if="
            (active === 'prepare' || (active === 'driver' && game.expedition.cleared === 0) || (active === 'objects' && atArray) || expeditionOnStage) && ['pass', 'camp'].includes(road.stage) &&
            road.map &&
            (!road.passed || game.expedition.accepted)
          "
          :game="game"
          :busy="busy"
          :cart-inspection="inspectingEscort && game.expedition.cleared === 0"
          :array-inspection="active === 'objects' && atFirstArray"
          @act="emit('act', $event)"
          @cultivate="emit('cultivate')"
          @route="selectObject('objects')"
          @finishing="expeditionFinishing = $event; emit('finishing', $event)"
        />
        <template v-if="!expeditionOnStage">
        <button v-if="inPavilion && active === 'person'" :disabled="locked" @click="selectObject('objects')">到灯下翻开路簿<WoodenArrow /></button>
        <PavilionLedger v-if="inPavilion && active === 'objects'" :road="road" :name="game.name" :busy="locked"
          @write="invoke('survey')" @read-names="invoke('examineNames')" @finish="epilogueDismissed = false; selectObject('road')" />
        <button v-if="inPavilion && pavilionFoundation && (active === 'objects' || active === 'road')"
          :disabled="locked" @click="emit('foundation')">{{ pavilionFoundation }}<WoodenArrow /></button>
        <button v-if="waitingCart && cartOnSite && (talkingAtPass || active === 'objects')" :disabled="locked" @click="selectObject('driver')">
          找车把式{{ game.expedition.accepted ? '准备动身' : '接护送' }}<WoodenArrow />
        </button>
        <template v-if="talkingAtPass">
          <button v-if="atSealedArray" :disabled="locked" @click="selectObject('objects')">到阵口查看开阵准备<WoodenArrow /></button>
          <p v-if="windReading && !atSealedArray" class="pass-reading"><strong>{{ windReading.name }}</strong> · {{ windReading.skill }} {{ windReading.value }} / {{ windReading.threshold }}<br />
            {{ windReading.bonus ? '已计入旧路过关把握 +5。' : '达到此值，旧路过关把握加算 5 点。' }}
            <span v-if="game.realm === 0">风壁要等筑基后才能穿过。</span>
          </p>
          <button v-if="road.obstacle === 'none'" :disabled="locked || !!roadError(game,'inspect')" @click="invoke('inspect')">随青嶂看一阵山风<WoodenArrow /></button>
          <button v-else-if="!atSealedArray" :disabled="locked" @click="selectObject('objects')">走到裂石旁，看石阶上的痕迹<WoodenArrow /></button>
        </template>
        <button v-if="active === 'objects' && atPass && game.injury >= 3 && road.attempts && road.roll > road.chance" :disabled="locked || !!roadError(game,'camp')" @click="invoke('camp')">回行营养伤<WoodenArrow /></button>
        <RoadHomeMap :guide="guide" v-if="road.stage === 'home' && active === 'objects'" :thanked="road.thanked" />
        <p v-if="road.stage === 'home' && active === 'basket'">{{ road.thanked ? '篓底的竹篾已扣紧，余下的篾头也压进了缝里。' : '篓底横着两道旧裂，药工的拇指抵着新穿的竹篾，最后一扣还松着。' }}</p>
        <div v-if="cartCrossing && !(atGuardArray && cartCrossingError)" class="road-plan">
          <p>外侧草梢伏低，内弯的砂砾纹丝不动。和渡口药道的风势一样。</p>
          <button class="primary" :disabled="locked || !!cartCrossingError" @click="invoke('shelteredChallenge')"
            >循三道刻线走背风路 · {{ roadDetails(game, "sheltered").chance }}%
            <small>{{ cartCrossingError || "补给灵石 6 · 失手可无伤撤回" }}</small>
            <WoodenArrow />
          </button>
          <button v-if="!game.realm || road.route === 'none'" :disabled="locked || !!roadError(game, 'camp')" @click="invoke('camp')">
            回行营准备<WoodenArrow />
          </button>
        </div>
        <details
          v-if="showingPassPlans"
          :open="!atGuardArray && (game.realm > 0 || road.prepared !== 'none')"
          aria-label="选择留给后来人的归路"
        >
          <summary>{{ game.realm ? '你要留下怎样的归路？' : '先看山口的三条归路 · 筑基后可建成' }}</summary>
          <div class="pass-solutions">
          <p>可先逐处察看。筑基后可建成归路，落定后不能改选。</p>
          <article
            v-for="key in solutionKeys"
            :key="key"
            class="road-plan"
            :class="{ 'chosen-solution': road.prepared === key }"
          >
            <h4>{{ passSolutions[key].name }}</h4>
            <p v-if="road.prepared === key">{{ passSolutions[key].consequence }}</p>
            <p v-if="road.prepared === key" class="fineprint">
              {{ passSolutions[key].requirement }}伤势须低于 3。实施不耗月份。
            </p>
            <button
              v-if="road.prepared !== key"
              :disabled="
                locked || !!roadError(game, passSolutions[key].prepare)
              "
              @click="
                invoke(passSolutions[key].prepare)
              "
            >
              观察：{{ passSolutions[key].observe }}
              <small>{{
                roadError(game, passSolutions[key].prepare) ||
                "只观察，暂不实施"
              }}</small>
            </button>
            <template v-else>
              <p>{{ passSolutions[key].finding }}</p>
              <button
                class="primary"
                :disabled="
                  locked || !!roadError(game, passSolutions[key].finish)
                "
                @click="
                  invoke(passSolutions[key].finish)
                "
              >
                {{ passSolutions[key].commit }}
                <small>{{
                  roadError(game, passSolutions[key].finish) ||
                  "按上述代价实施 · 这段旅程无法改选"
                }}</small>
              </button>
            </template>
          </article>
          </div>
        </details>
        <div v-if="homeDeparture || activeChoices.length" class="adventure-actions" :class="{ 'chart-choices': marketConversation && road.commission && !road.map }">
          <button v-if="homeDeparture" :disabled="locked || !!roadError(game, 'market')" @click="invoke('market')">带上缺角航图，前往坊市<WoodenArrow /></button>
          <button v-if="cartFromCommission" class="chart-cart" :disabled="locked" @click="openMarketJobs('cart')">
            <span>去看下坡的药车<small>拼图前可接 · {{ bend?.clue ?? "车把式知道背风路" }}</small></span><WoodenArrow />
          </button>
          <button
            v-for="choice in activeChoices"
            :key="choice.action"
            :disabled="locked || !!choice.error"
            @click="invoke(choice.action)"
          >
            <span
              >{{ choice.action === "verify" && choice.error ? "帮忙辨药，拼合航图" : choice.label
              }}<small v-if="choice.error">{{ choice.error }}</small><small v-else-if="choice.hint">{{ choice.hint }}</small></span
            ><WoodenArrow />
          </button>
        </div>
        <button
          v-if="active === 'road' && road.surveyed && road.stage === 'lookout'"
          class="full"
          @click="epilogueDismissed = false"
        >
          回看青嶂关篇章结语
        </button>
        <section v-if="active === 'road' && road.surveyed" class="mist-invitation">
          <span class="eyebrow">筑基见闻 · 雾海来信</span>
          <h3>
            {{
              game.adventure.mist.stage === "dormant"
                ? "失踪者寄来的新信"
                : "那封信的故事，还在这里"
            }}
          </h3>
          <p>
            {{
              game.adventure.mist.stage === "dormant"
                ? "归路重开后，旅亭收到陈渡的旧信。陆迟认出信上的护路印，与父亲的旧物有关。你想先找人问，还是先查信阵？"
                : "返回本章保留的地点、线索与同行约定。"
            }}
          </p>
          <button class="primary full" :disabled="locked" @click="continueMist">
            {{
              game.adventure.mist.stage === "dormant"
                ? "拆开来信 · 前往雾海"
                : "继续雾海来信"
            }}
            <WoodenArrow />
          </button>
        </section>
        <details
          v-if="active === 'objects' && !inPavilion && observations.length"
          :open="atPass && road.obstacle !== 'none' && !road.discoveries.includes('marks')"
          class="scene-investigation"
          aria-label="环顾四周调查区"
        >
          <summary>{{ road.stage === 'pass' && game.shortLoops.completed.cart ? '山口石阶 · 寻找车把式说过的刻线' : atPass ? '俯身看石阶' : '环顾四周 · 可选调查' }}</summary>
          <p v-if="!atPass">
            可选调查，不推进月份。发现会留在手记里，也可能改变你过关的办法。
          </p>
          <button
            v-for="object in observations"
            :key="object.key"
            :disabled="locked || !!roadError(game, object.action)"
            @click="invoke(object.action)"
          >
            <span class="clue-symbol" aria-hidden="true">{{
              road.discoveries.includes(object.key) ? "✓" : "◇"
            }}</span>
            <span
              ><strong>{{ object.name }}</strong
              ><small>{{
                roadError(game, object.action) || object.hint
              }}</small></span
            ><WoodenArrow />
          </button>
        </details>
        <details v-if="(active === 'objects' || (active === 'road' && road.stage === 'beyond' && !pavilionRoad(road.solution).mark)) && !inPavilion && road.discoveries.length" class="road-journal">
          <summary>
            行路手记 · {{ road.discoveries.length }} 处发现{{
              hasShelteredRoute(game) ? " · 已找到避风路" : ""
            }}
          </summary>
          <article v-for="clue in road.discoveries" :key="clue">
            <h4>{{ roadClues[clue].name }}</h4>
            <p>{{ roadClueText(game, clue) }}</p>
          </article>
        </details>
        <aside
          v-if="active === 'objects' && echo && road.solution !== 'none' && road.solution !== 'legacy'"
          class="road-plan"
          aria-label="这段旅程归路"
        >
          <h3>{{ passSolutions[road.solution].name }} · 这段旅程归路</h3>
          <p>{{ passSolutions[road.solution].consequence }}</p>
        </aside>
        <button
          v-if="(campTraining || (road.stage === 'pass' && ['prepare', 'objects'].includes(active))) && !road.passed"
          class="quiet"
          :aria-expanded="showLegacy"
          @click="showLegacy = !showLegacy"
        >
          {{ showLegacy ? "收起" : "展开" }}沿旧路自行过关 ·
          {{ hasShelteredRoute(game) ? "可循背风石阶" : "只求通行，不改变山口" }}
        </button>
        <div
          v-if="
            (campTraining || (road.stage === 'pass' && ['prepare', 'objects'].includes(active))) && showLegacy &&
            road.obstacle !== 'none' &&
            !road.passed
          "
          class="road-plan"
        >
          <h3>
            {{
              road.obstacle === "mist"
                ? "已知危险：迷雾误导感知"
                : "已知危险：罡风连续冲击"
            }}
          </h3>
          <p>
            当前准备方向：{{
              {
                none: "尚未选择",
                art: "功法护体",
                relic: "灵器御风",
                friend: "同行辨路",
              }[road.route]
            }}
            · {{ road.ally ? guide + "已应约" : "尚未邀请同行" }}
          </p>
          <p>
            {{ game.realm ? "当前过关把握" : "筑基后按当前准备估计" }}：<strong
              >{{ roadDetails(game).chance }}%</strong
            >；充分准备可达 100%。正面过关失败增加 1
            伤势；两种过关方式都保留航图、装备与同行约定。
          </p>
          <p v-if="hasShelteredRoute(game)" class="sheltered-hint">
            你已串起两处线索：避风路把握
            {{ roadDetails(game, "sheltered").chance }}%，多用灵石
            2，失败不新增伤势。仍需筑基与实际准备。
          </p>
          <details>
            <summary>查看把握来自哪里</summary>
            <p v-for="term in roadDetails(game).terms" :key="term.name">
              {{ term.name }}：{{ term.value >= 0 ? "+" : "" }}{{ term.value }}
            </p>
            <p>
              每次有效挑战，天机会在 1–100 间掷定一数；不高于把握即成。再入此局，也不会另换结果。
            </p>
          </details>
        </div>

        <section
          v-if="atCampMap || (!arrayField && active === 'prepare' && (road.stage === 'market' || road.stage === 'camp'))"
          class="road-plan"
          aria-label="在场景中准备"
        >
          <h3>
            {{
              road.stage === "market"
                ? "坊市补给与修行"
                : campTraining ? "行前修行" : "补给与歇脚"
            }}
          </h3>
          <p v-if="campTraining && !road.passed" class="camp-guidance">
            {{
              game.realm === 1
                ? "你已经筑基。返回青嶂关观察一种解法，再按它的条件准备；不必练满神识、剑意或炼制全部灵器。"
                : game.qi < 360
                  ? "先安心修行、积累修为；遇上陆迟的故事自会停下。修为达到 360 后可查看突破；还须备好筑基丹、固本至根基12并养好伤势。"
                  : "修为已足，可以查看突破风险。先从遗府取得筑基丹，再按伤势与根基准备；突破成功后返回山口选择解法。"
            }}
          </p>
          <div class="road-preparations">
            <button v-if="road.stage === 'market'" :disabled="locked" @click="emit('equipment')">
              查看丹药与法器
            </button>
            <button
              v-if="campTraining && game.realm === 0"
              :disabled="locked || !!preparationError(game, 'refine')"
              @click="emit('act', { type: 'prepare', kind: 'refine' })"
            >
              炼制筑基丹 · 六月温养后掌火
              <small>{{
                preparationError(game, "refine") ||
                "每次突破必需一枚，成败均会消耗；不足时须采得玉髓芝主药，再备辅药开炉"
              }}</small>
            </button>
            <button
              v-if="!atCampMap" :disabled="locked || game.stones < herbBundle.cost.stones"
              @click="emit('act', { type: 'supplies' })"
            >
              购灵草 {{ herbBundle.reward.herbs }} · 灵石 −{{ herbBundle.cost.stones }}<small>用于交药、炼丹或炼器</small>
            </button>
            <template v-if="campTraining && road.route === 'art'"
              ><button
                :disabled="
                  locked ||
                  game.journey.known.includes('guard') ||
                  game.study < 2 ||
                  game.stones < 20
                "
                @click="emit('act', { type: 'learn', technique: 'guard' })"
              >
                学习护身诀 · 心得 2 / 灵石 20<small
                  >心得不扣除；已有任意功法，也可于功法中装配</small
                ></button
              ><button
                :disabled="
                  locked ||
                  !game.journey.known.includes('guard') ||
                  game.journey.support === 'guard'
                "
                @click="emit('act', { type: 'equip', technique: 'guard' })"
              >
                装配护身诀
              </button></template
            >
            <template v-if="campTraining && road.route === 'relic'"
              ><button
                :disabled="locked || !!forgeError(game, 'vial')"
                @click="emit('act', { type: 'forge', relic: 'vial' })"
              >
                {{
                  game.journey.relics.vial ? "精炼" : "炼制"
                }}归元灵瓶<small>{{
                  forgeError(game, "vial") || "心得 2 / 灵石 −24 / 灵草 −4"
                }}</small></button
              ><button
                :disabled="
                  locked ||
                  !!treasureQuote(game, {kind: 'deploy', item: 'vial'}).error
                "
                @click="emit('act', { type: 'equipRelic', relic: 'vial' })"
              >
                装配归元灵瓶<small>{{ treasureQuote(game, {kind: 'deploy', item: 'vial'}).error }}</small>
              </button></template
            >
            <button
              v-if="campTraining && road.route === 'friend'"
              :disabled="locked || !!roadError(game, 'invite')"
              @click="invoke('invite')"
            >
              请{{ guide }}同行<small>{{
                roadError(game, "invite") || "朋友辨路，你仍需自己筑基"
              }}</small>
            </button>
            <template v-if="campTraining && !road.passed">
              <button
                :disabled="
                  locked ||
                  game.journey.known.includes('herb') ||
                  game.study < 2 ||
                  game.stones < 20
                "
                @click="emit('act', { type: 'learn', technique: 'herb' })"
              >
                求教辨草录 · 灵石 20 / 心得 2<small
                  >学会长春诀或辨草录，即可使用药理解法</small
                >
              </button>
              <button
                :disabled="locked || !!actionError(game, 'train')"
                @click="
                  emit('act', { type: 'advance', activity: 'train', months: 3 })
                "
              >
                历练剑意 · 最多三月<small
                  >剑意 {{ game.mastery }}；剑道解法需要剑意 4 或装配灵剑，根基
                  12</small
                >
              </button>
            </template>
            <button
              v-for="item in visibleGrowth"
              :key="item.label"
              :disabled="locked || !!item.error"
              @click="emit('act', item.intent)"
            >
              {{ item.label }}<small>{{ item.error || item.hint }}</small>
            </button>
          </div>
          <button
            v-if="campTraining && !road.passed"
            class="primary full"
            :disabled="locked || game.realm === 1 || game.qi < 360"
            @click="emit('breakthrough')"
          >
            {{
              game.realm === 1
                ? "筑基已成 · 可返回山口"
                : "准备突破筑基 · 查看丹药与把握"
            }}<small v-if="game.realm === 1"
              >三种解法不必都备齐，择一条路补足条件即可。</small
            ><small v-else-if="game.qi < 360"
              >修为 {{ game.qi }}/360；先修炼至 360，若有要事，先出关照应。</small
            ><small v-else
              >备齐必需筑基丹后的把握
              {{
                breakthroughDetails(game, true).chance
              }}%；先确认风险再尝试</small
            >
          </button>
        </section>
        <div v-if="active === 'road' || (active === 'prepare' && !(inspectingEscort && game.expedition.cleared === 0 && game.expedition.accepted))" class="adventure-actions">
          <button v-if="!arrayField && (road.surveyed || active !== 'prepare' || !(atSearchedArray || atFirstArray))" @click="road.surveyed ? emit('map') : emit('cultivate')">
            {{
              road.surveyed
                ? "查看山河见闻"
                : "回洞府修行"
            }}
            <WoodenArrow />
          </button>
        </div>
        </template>
      </section>
      </NarrativeStage>
  </section>
</template>

<style scoped>
.road-panel :deep(:is([data-stage="road-market"],[data-stage="road-pass"]) > .narrative-world) { container-type:inline-size; }
.road-panel :deep(:is([data-stage="road-market"],[data-stage="road-pass"]).inspecting .prop-point:has(> .prop-art)) { opacity:1; }
.road-panel :deep([data-stage="road-market"] .prop-point:is([data-hotspot="person"],[data-hotspot="work"])) {
  height:min(24%,23cqw); width:auto; aspect-ratio:2/3; transform:translate(-50%,-100%);
}
.road-panel :deep([data-stage="road-market"] .prop-point[data-hotspot="work"]) { height:min(21%,22cqw); }
.road-panel :deep([data-stage="road-pass"] .scene-actor[data-hotspot="duan"]) {
  height:min(31%,23cqw); width:auto; aspect-ratio:2/3; grid-template-rows:100%;
}
.road-panel :deep([data-stage="road-pass"] .prop-point[data-hotspot="person"]) { width:auto; height:min(30%,24cqw); aspect-ratio:2/3; transform:translate(-50%,-100%); }
.pass-keeper { transform:scaleX(-1); }
.road-panel :deep([data-stage="road-pass"] .prop-point[data-hotspot="objects"]) { width:clamp(54px,7cqw,98px); }
.pass-stone { display:block; width:100%; }
.road-panel :deep([data-stage="road-pass"] > .narrative-world) { --escort-cart-width:clamp(86px,18cqw,240px); }
/* Both buttons use the same world point: the driver's fist meets the near shaft here. */
.road-panel :deep([data-stage="road-pass"] .prop-point[data-hotspot="driver"]) {
  width:calc(var(--escort-cart-width) * .74); height:auto; aspect-ratio:1; transform:translate(-65%,-60%);
}
.escort-driver { width:100%; height:100%; background:url("/art/escort/snow-porter.webp") left bottom / 200% 100% no-repeat; transform:scaleX(-1); }
.road-panel :deep([data-stage="road-pass"] .prop-point[data-hotspot="prepare"]:has(> .escort-cart)) {
  width:var(--escort-cart-width); height:auto; min-height:0; aspect-ratio:2; transform:translate(-9%,-64%);
}
.escort-cart { position:relative; display:block; width:100%; transform-origin:9% 64%; transform:rotate(10deg); }
.escort-cart img { display:block; width:100%; }
.camp-pouch { display:block; width:clamp(54px,6vw,92px); }
.road-panel :deep([data-stage="road-camp"] [data-hotspot="objects"]) { width:clamp(56px,7vw,100px) }
.road-panel :deep([data-stage="road-camp"].inspecting .prop-point) { opacity:1; }
.road-panel :deep([data-stage="road-beyond"] [data-hotspot="objects"]:focus-visible) {outline:0}
.road-panel :deep([data-stage="road-beyond"] [data-hotspot="objects"]:focus-visible strong) {text-decoration:underline}
.road-panel :deep(.narrative-world:has([data-hotspot="objects"]:focus-visible) .pass-aftermath[data-location="beyond"] :is(.root-path img,.open-pass .cart,.timetable)) {filter:drop-shadow(0 0 3px #f5dfaa)}
.escort-cart .cart-load { position:absolute; right:8%; top:4%; width:25%; }
.market-steward { width:100%; height:100%; object-fit:contain; object-position:center bottom; transform:scaleX(-1); }
.road-panel :deep([data-stage="road-market"] .prop-point[data-hotspot="objects"]) { width:clamp(48px,7cqw,104px); }
@media (max-width:900px) {
  .road-panel.world-story-panel .narrative-stage:is(.market-map,.pass-mark,.pass-cart) { --map-field-height:clamp(300px,44dvh,420px); height:auto; min-height:0; padding:var(--map-field-height) 12px 12px; }
  .road-panel :is(.market-map,.pass-mark,.pass-cart) :deep(.narrative-world) { height:var(--map-field-height); bottom:auto; }
  .road-panel.world-story-panel :is(.market-map,.pass-mark,.pass-cart).inspecting :deep(.narrative-inspector:not(.conversation-dock)) { position:relative; inset:auto; width:100%; max-height:none; box-sizing:border-box; }
}
.market-departure { display:grid; gap:6px; color:#ead6ab; padding:6px 0; }
.chart-travel { display:grid; gap:6px; grid-template-columns:repeat(auto-fit,minmax(min(100%,220px),1fr)); }
.medicine-sources { display:flex; flex-wrap:wrap; gap:8px; }
.medicine-sources button { flex:1 1 150px; }
.medicine-sources small { display:block; }
.market-departure button { width:100%; text-align:left; }
.market-departure:has(.first-training[open], [role="status"]) .escort-invite { display:none; }
.field-traveler { position: absolute; left: 34%; bottom: 10%; width: 190px; height: 250px; filter: drop-shadow(0 10px 8px #0009); }
.road-person img { float: left; width: 90px; height: 110px; object-fit: cover; margin: 0 14px 8px 0; }
.scene-controls { padding: 0; background: transparent; border: 0; }
.road-panel { padding: 0; max-width: none; border: 0; background: transparent; }
.road-panel .scene-controls .adventure-actions {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 8px;
  padding: 0;
}
.pass-solutions > .road-plan {
  margin: 0;
}
.pass-solutions {
  display: grid;
  gap: 12px;
}
.pass-solutions > p, .pass-solutions > h3 { margin: 0; }
.pass-solutions h4 {
  margin: 0;
  font-size: 1.1rem;
}
.pass-solutions button {
  width: 100%;
  min-height: 48px;
  white-space: normal;
  text-align: left;
}
.pass-solutions small {
  display: block;
  margin-top: 6px;
}
.chosen-solution {
  border-left: 3px solid #617c57;
}
</style>

<style scoped>
@media (min-width: 901px) {
  .market-work :deep(.narrative-inspector:not(.conversation-dock)) { width: clamp(360px, 32vw, 490px); }
  .road-panel.world-story-panel .narrative-stage.cart-work.compact-inspector.inspecting :deep(.narrative-inspector:not(.conversation-dock)) {
    max-height: min(71dvh, 600px);
    width: clamp(378px, 36vw, 520px);
  }
  .market-person :deep(.narrative-inspector.conversation-actions) { width: min(540px, 46%); }
}
@media (min-width: 1100px) {
  .road-panel .market-person :deep(.narrative-inspector.conversation-dock:has(.chart-choices)) {
    width: min(1020px, 94%);
    max-height: 50%;
  }
  .road-panel .market-person .scene-controls .chart-choices {
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 278px), 1fr));
  }
  .market-person :deep(.conversation-dock .inspector-actions:has(.medicine-sources)) {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 7px;
  }
  .market-person :deep(.conversation-dock .inspector-actions:has(.medicine-sources) > :not(.medicine-sources,.scene-controls)) {
    grid-column: 1 / -1;
  }
  .market-person .medicine-sources,
  .market-person .medicine-sources + .scene-controls,
  .market-person .medicine-sources + .scene-controls .adventure-actions {
    display: contents;
  }
  .road-panel .market-person :is(.medicine-sources, .medicine-sources + .scene-controls .adventure-actions, .medicine-sources + .scene-controls) > button {
    display: block;
    padding: 6px 10px;
    text-align: left;
    margin: 0;
    line-height: 1.45;
    min-width: 0;
    opacity: 1;
    text-wrap: pretty;
  }
  .market-person :is(.medicine-sources, .medicine-sources + .scene-controls) small {
    display: block;
    margin: 3px 0 0;
    line-height: 1.4;
  }
  .market-person .medicine-sources + .scene-controls :deep(.wooden-arrow) { display: none; }
}
</style>
