<script setup lang="ts">
import { useBattlePreferences, useBattleReading } from "../presentation/battle-preferences";
import InsightBook from "../insights/InsightBook.vue";
import AuctionSlip from "../economy/AuctionSlip.vue";
import WardTargets from "../presentation/WardTargets.vue";
import BattleSign from "../puzzles/BattleSign.vue";
import VolumeLandscape from "../presentation/VolumeLandscape.vue";
import FriendPicture from "./FriendPicture.vue";
import VolumeHero from "../presentation/VolumeHero.vue";
import VolumeRival from "../presentation/VolumeRival.vue";
import VolumeCast from "../presentation/VolumeCast.vue";
import { volumeRivalSheet, volumeStroke } from "../presentation/volume-rival";
import BattleApproach from "../presentation/BattleApproach.vue";
import VolumePassage from "../wayfaring/VolumePassage.vue";
import VolumePractice from "../presentation/VolumePractice.vue";
import { vPanelChange } from "../presentation/panel-change";
import { useVolumePassage } from "../wayfaring/useVolumePassage";
import People from "../relationships/People.vue";
import MountainChart from "../wayfaring/MountainChart.vue";
import VolumePack from "../presentation/VolumePack.vue";
import VolumeResult from "../presentation/VolumeResult.vue";
import { heroPoseArt } from "../presentation/art";
import { useFieldControls } from "../presentation/field-controls";
import { readiness } from "../combat/game";
import { fieldPose, practiceChoice } from "./staging";
import PracticeDesk from "./PracticeDesk.vue";
import DuelStroke from "./DuelStroke.vue";
import InspectChoice from "./InspectChoice.vue";
import FerryRescue from "./FerryRescue.vue";
import SpringSigns from "./SpringSigns.vue";
import { springSigns } from "./spring-signs";
import { formReading } from "../field-signs/reading";
import FirstDescent from "./FirstDescent.vue";
import { useRoadSound } from "../second-volume/road-sound";
import SealRelease from "../puzzles/SealRelease.vue";
import PuzzleBoard from "../puzzles/PuzzleBoard.vue";
import { waterBoard } from "../puzzles/shallows";
import { computed, ref, watch, onBeforeUnmount, nextTick } from "vue";
import type { State, Intent } from "../world";
import { setting } from "./presentation";
import type { Scene } from "./state";
import { retreatPlan, retreatInterrupted, sittingGoal } from "./retreat";
import { offers } from "./rules";
import { opponent, rivals, sparringGoal } from "./encounters";
import ExchangeReview from "./ExchangeReview.vue";
import { opponentRealmName } from "../realm-pressure";
import { news } from "./ledger";
import { techniques } from "../techniques/catalog";
import { qiCap } from "../progression/caps";
import { cultivationStageIndex, realmStageLabel, formatLifeMonths } from "../progression/cultivation";
import MeridianFocus from "../ascension/MeridianFocus.vue";
import { schoolHint } from "../progression/school-response";
import { stageGain } from "../progression/combat-gains";
const props = defineProps<{
  game: State;
  busy: boolean;
  paused: boolean;
  act: (intent: Intent) => Promise<boolean>;
  audible: boolean;
}>();
const emit = defineEmits<{ panel: [name: string]; sound: [] }>();
const v = computed(() => props.game.qiJourney.volume!);
const puzzle = computed(() =>
  waterBoard(v.value, v.value.scene === "sluice" ? "sluice" : "spring",props.game),
);
// Keep the chosen close-up only for the live transition. Reloading at
// "land" resumes on the return ridge with the saved result, never a replay.
const descent = ref("");
const landing = computed(() => (v.value.scene === "land" ? descent.value : ""));
const arrived = ref(false);
const atPass = ref(false);
const sound = useRoadSound();
const from = ref<Scene>();
watch(() => props.game, (after, before) => {
  const old = before.qiJourney.volume, next = after.qiJourney.volume;
  if (old?.step === next?.step && after.life === before.life) return;
  from.value = old && next && before.life === after.life && old.step + 1 === next.step
    ? old.scene : undefined;
  arrived.value = false;
  atPass.value = false;
});
const frame = computed(() => {
  const source = arrived.value ? undefined : from.value;
  const visit = v.value.scene === "home" &&
    (source === "debts" || (source === "home" && descent.value === "pledge-keepWord"));
  return setting(props.game, visit ? descent.value : landing.value, !arrived.value, source, atPass.value);
});
const stopHere = computed(() => frame.value.stop);
const takingOff = computed(() => stopHere.value?.stage === "flight");
const firstFlight = computed(() => v.value.scene === "flight" && props.game.social.gender === "male");
const onRidge = computed(() => firstFlight.value && !takingOff.value && !atPass.value);
const heading = computed(() => {
  if (takingOff.value) return "初试御剑";
  if (onRidge.value) return "首飞 · 任选一处";
  if (v.value.scene === "land") return v.value.flags.revisit ? "旧约已了" : "听松山传来剑鸣";
  if (stopHere.value) return "下一步";
  if (firstStudy.value) return "初入洞府";
  if (duel.value) return "观势出招";
  return v.value.scene === "home" ? "山中岁月" : "此时此地";
});
const guardingLu = computed(() => v.value.book === "lu" && !stopHere.value &&
  (v.value.scene === "knife" || v.value.scene === "blade" || (v.value.scene === "duel" && v.value.foe === "duan")));
const inRavine = computed(() => ["cave", "rope", "notes", "sluice", "knife", "blade"].includes(stopHere.value?.stage ?? v.value.scene));
const responseText = computed(() => {
  if (stopHere.value && frame.value.speech === v.value.last) return "";
  return v.value.last.replace(/\n末招 · [^\n]*\n?/, " ") || (v.value.scene === "opening" ? props.game.qiJourney.narrative.initiation.last : "");
});
const firstStudy = computed(() => v.value.scene === "home" && !v.value.flags.trained);
const firstPractice = computed(() => v.value.scene === "home" && props.game.month < 3);
const quieter = computed(() => !!stopHere.value || firstStudy.value || firstPractice.value || firstFlight.value || v.value.scene === "land" ||
  ["cross", "promise", "letter", "tea", "visit", "wage"].includes(v.value.scene));
const thirdSwordSheet = computed(() => landing.value === "pei" &&
  frame.value.actor.startsWith("/art/duel-poses/"));
const atBend = computed(
  () => landing.value === "cart" || landing.value === "returnStone" || "bend" in frame.value,
);
const list = computed(() => offers(props.game));
const buttons = computed(() => {
  const choices = list.value.filter(a => !a.id.startsWith("observe-") &&
    !a.id.startsWith("consign-") && a.id !== "wardLeft" && a.id !== "wardRight");
  if (stopHere.value) return choices.filter(a => a.id === stopHere.value?.keep);
  if (firstFlight.value) {
    const routes = choices.filter(a => (a.id === "cart" || a.id === "returnStone") === atPass.value);
    const debts = routes.findIndex(a => a.id === "debts");
    if (debts >= 0) routes.push(...routes.splice(debts, 1));
    return routes;
  }
  // The next Enter after getting the book should not burn the only original.
  if (v.value.scene === "notes") {
    const burn = choices.findIndex(a => a.id === "burn");
    if (burn >= 0) choices.push(...choices.splice(burn, 1));
  }
  if (v.value.scene === "lamp") {
    const home = choices.findIndex(a => a.id === "settleIn");
    if (home >= 0) choices.push(...choices.splice(home, 1));
  }
  if (v.value.scene !== "home") return choices;
  // Keep promises beside the pill. Urgent journeys and healing stay ahead of both.
  const base = choices.findIndex(a => a.id === "base");
  const pill = choices.findIndex(a => a.id === "pill" && !a.blocked);
  if (base >= 0 && pill > base) {
    choices.splice(base, 0, ...choices.splice(pill, choices[pill + 1]?.id === "keepWord" ? 2 : 1));
  }
  return choices;
});
const samples = computed(() => {
  if (v.value.scene === "opening") return list.value.filter(a => ["blade", "spring", "breath"].includes(a.id));
  if (v.value.scene !== "gear") return [];
  return list.value.filter(a => ["sword", "vial", "castBell"].includes(a.id) ||
    (a.id === "gearbell" && !props.game.treasures.equipped.includes("bell")));
});
const signs = computed(() => springSigns(props.game));
const aboard = computed(() => ["river", "wave", "shore"].includes(v.value.scene));
const form = computed(() => formReading(props.game, props.game.journey.equipped ?? ""));
const prefs = useBattlePreferences();
const duel = computed(() => v.value.scene === "duel");
const fighter = ref<InstanceType<typeof VolumeHero>>();
const fieldRival = ref<InstanceType<typeof VolumeRival>>();
const fieldCast = ref<InstanceType<typeof VolumeCast>>();
const shape = computed(() => duel.value ? volumeStroke(rivals[v.value.foe][0]) : undefined);
const luAction=ref("");
const sheetRival = computed(() => duel.value &&
  !!volumeRivalSheet(rivals[v.value.foe][0], frame.value.actor, frame.value.stance));
const cache = computed(() => frame.value.image.endsWith("/sealed-cache.webp"));
const objective = computed(() => duel.value ? sparringGoal(v.value) : "");
const reading = useBattleReading(duel, () => v.value?.scene);
const retreat = ref<{ start: number; qi: number }>();
const pose = computed(() => stopHere.value ? "idle" : fieldPose(v.value, landing.value, !!retreat.value));
const hero = computed(() => heroPoseArt(props.game, pose.value));
const preview = ref("");
const rehearsal = computed(() => {
  const id = preview.value;
  if (v.value.scene !== "opening" || props.game.social.gender === "female") return "";
  return id === "blade" || id === "breath" || id === "spring" ? heroPoseArt(props.game, id) : "";
});
const practice = computed(() => !stopHere.value && v.value.scene === "home" && !frame.value.item && !retreat.value
  ? practiceChoice(list.value) : undefined);
const foe = computed(() => opponent(v.value, props.game.qiJourney.gates));
const capacity = computed(() => readiness(props.game, 1).hp);
// Only a newly resolved exchange has motion. Reloads and changing a ward target
// retain the stance without replaying the last blow.
const stroke = ref("");
watch(v, (now, old) => {
  stroke.value = now?.scene === "duel" && old?.scene === "duel" &&
    now.foe === old.foe && now.turn === old.turn + 1
    ? now.cue === "failure" ? now.hp < old.hp ? "recoil" : "miss" : now.prev
    : "";
});
const summary = ref<{ step: number; text: string }>();
// A birthday film can hold the outgoing view until after act() returns.
// Summarise the published step even if the film has stopped the next sitting.
let sitting: { initial: State; before: State } | undefined;
watch(() => props.game, (after, old) => {
  const batch = sitting;
  sitting = undefined;
  summary.value = undefined;
  if (!batch || batch.before !== old || old.life !== after.life || after.status !== "alive" ||
      after.month <= old.month || v.value.step !== old.qiJourney.volume!.step + 1) return;
  const { initial } = batch;
  const sense = after.sense - initial.sense;
  const study = after.study - initial.study;
  const progress = stageGain(initial, after) || sittingGoal(after);
  summary.value = {
    step: v.value.step,
    text: "此番闭关 " + (after.month - initial.month) + " 月 · 修为 +" + (after.qi - initial.qi) +
      (sense ? " · 神识 +" + sense : "") + (study ? " · 心得 +" + study : "") +
      (progress ? " · " + progress : ""),
  };
});
let session = 0;
const auto = ref(false),
  log = ref(false);
const dock = ref<HTMLElement>();
let timer: ReturnType<typeof setTimeout>;
const lock = ref(false);
function stop() {
  session++;
  retreat.value = undefined;
  auto.value = false;
  clearTimeout(timer);
}
const { approach, passage, act, landed, daily, receipt, balance, prepared, result, readResult, acknowledge } = useVolumePassage(props, () => frame.value.image, () => frame.value, dock, () => list.value);
const actionPage = computed(() => {
  if (daily.value) return "daily";
  if (duel.value) return "fight/" + v.value.foe;
  if (stopHere.value) return "stop/" + stopHere.value.stage;
  if (puzzle.value) return "puzzle/" + v.value.scene;
  return [v.value.scene, atPass.value, ...buttons.value.map(a => a.id)].join("/");
});
const plan = computed(() => stopHere.value ? undefined : retreatPlan(props.game));
async function meditate() {
  if (retreat.value) { stop(); return; }
  if (!plan.value || props.busy || props.paused || lock.value || log.value) return;
  stop();
  const token = session;
  const goal = plan.value.month;
  const initial = props.game;
  const start = { start: props.game.month, qi: props.game.qi };
  retreat.value = start;
  async function advance() {
    if (token !== session) return;
    const before = props.game;
    if (props.paused || props.busy || log.value || !plan.value ||
        before.month >= goal || !list.value.some(a => a.id === "sit" && !a.blocked && before.month + a.months <= goal)) {
      stop();
      return;
    }
    lock.value = true;
    let ok = false;
    sitting = { initial, before };
    try { ok = await act("sit", undefined, initial); }
    finally {
      lock.value = false;
      if (!ok) sitting = undefined;
      if (!ok && token === session) stop();
    }
    if (!ok || token !== session) return;
    const after = props.game;
    if (after.month >= goal || retreatInterrupted(before, after) || !plan.value) stop();
    else timer = setTimeout(() => void advance(), 430);
  }
  await advance();
}
async function depart() {
  if (props.busy || props.paused || lock.value || log.value || !stopHere.value) return;
  inspecting.value = undefined;
  const departure = frame.value.image;
  arrived.value = true;
  if (firstFlight.value && !window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
    passage.value = {
      fromName: "听松山", toName: "对面山脊", projection: false,
      scenery: {
        departure, destination: frame.value.image,
        mode: "flight", terrain: "mountain", panorama: "/art/realm-cinema/ridge.webp",
        duration: 5200, cruise: "初御剑", landing: { x: 29, y: 84 },
        departureNote: "脚下微微一沉。起！",
        verse: "山风灌满衣袖。再一提气，松梢已在脚下。",
      },
    };
    return;
  }
  if (firstFlight.value) sound("sword-passing", .38);
  await nextTick();
  dock.value?.scrollTo?.(0, 0);
  dock.value?.querySelector<HTMLButtonElement>("[data-step]:enabled")?.focus({ preventScroll: true });
}
async function scoutPass(visit: boolean) {
  if (props.busy || props.paused || lock.value || log.value || !firstFlight.value) return;
  atPass.value = visit;
  sound(visit ? "apothecary-bell" : "sword-passing", .32);
  await nextTick();
  dock.value?.scrollTo?.(0, 0);
  dock.value?.querySelector<HTMLButtonElement>(visit ? "[data-step]:enabled" : "[data-step=scout]")?.focus();
}
function backFromActions(event: KeyboardEvent) {
  if (!atPass.value) return returnToField(event);
  event.stopPropagation();
  void scoutPass(false);
}
async function take(action: string) {
  if (result.value || props.paused || props.busy || lock.value || log.value) return;
  if (action === "auto" && auto.value) {
    stop();
    return;
  }
  stop();
  lock.value = true;
  if (v.value.scene === "flight" && !action.startsWith("insight-"))
    descent.value = action === "debts" ? "" : action;
  if (v.value.scene === "reckon" || v.value.scene === "debts" || v.value.scene === "home")
    descent.value = action === "back" ? "" : "pledge-" + action;
  const before = v.value.foe;
  const state=props.game, token=session;
  const exchange = duel.value && list.value.find(a => a.id === action && !a.blocked);
  if (exchange && exchange.motion) {
    const quick = !!prefs?.swift.value && action === "auto";
    await Promise.all([fighter.value?.exchange(exchange, quick),
      fieldRival.value?.exchange(quick), fieldCast.value?.exchange(quick)]);
  } else if ((action==="ally" || (action==="show" && v.value.scene==="tea") || (action==="flyChi" && state.social.gender==="male")) && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    luAction.value=action;
    await nextTick();
    const anim=dock.value?.parentElement?.querySelector(".lu-moment")?.getAnimations()[0];
    await anim?.finished.catch(()=>{});
    luAction.value="";
  }
  if (state!==props.game || token!==session || props.paused || props.busy) {lock.value=false;return;}
  let ok=false;
  try{ok=await act(action)}finally{lock.value=false;}
  if (ok && (inRavine.value || (duel.value && !v.value.turn && v.value.foe === "duan")) &&
      !result.value && !passage.value && !puzzle.value) {
    await nextTick();
    dock.value?.querySelector<HTMLButtonElement>("[data-step]:enabled")?.focus({ preventScroll: true });
  }
  if (ok && (action === "wardLeft" || action === "wardRight" ||
      (action === "auto" && list.value.some(a => a.id === "auto" && a.blocked)))) {
    await nextTick();
    dock.value?.querySelector<HTMLButtonElement>("[data-step]:not([data-step=auto]):not(:disabled)")?.focus();
  }
  if (
    ok &&
    action === "auto" &&
    !log.value &&
    duel.value &&
    before === v.value.foe &&
    !list.value.some(a => a.pauseForAim) &&
    !props.paused
  ) {
    auto.value = true;
    timer = setTimeout(() => {
      auto.value = false;
      void take("auto");
    }, prefs?.swift.value ? 430 : 980);
  }
}
watch(
  () => props.paused,
  (x) => {
    if (x) stop();
  },
);
watch(
  () => v.value?.scene,
  async () => {
    inspecting.value = undefined;
    preview.value = "";
    await nextTick();
    dock.value?.scrollTo?.(0, 0);
  },
);
onBeforeUnmount(stop);
// These objects are being discussed or exchanged, never loose pickups on the road.
const heldItem = computed(() => ({
  appointment: "陆家残图", trial: "历练告示", friends: "故人旧帖", ridge: "玉髓芝",
  wage: "车行缚风索", cart: "缚风索", cordSale: "裂索", auction: "筑基丹", dose: "上品筑基丹",
  forge: "炉前灵剑", notes: "原札", work: frame.value.item.includes("cord") ? "裂索" : "工钱",
} as Partial<Record<Scene,string>>)[v.value.scene]);
const homePill = computed(() => v.value.scene === "home" && frame.value.item === "/art/items/foundation-pill.webp");
const { inspecting, returnToField, leaveActions, browseActions } = useFieldControls(dock);
function inspect(event: Event) {
  if (props.busy || lock.value || props.paused || log.value) return;
  stop();
  inspecting.value = event.currentTarget as HTMLElement;
  if (homePill.value) {
    const action = dock.value?.querySelector<HTMLButtonElement>('[data-step="pill"]:enabled, [data-step="keepWord"]:enabled') ??
      (dock.value?.querySelector('[data-step="pill"]:disabled') &&
        dock.value.querySelector<HTMLButtonElement>(v.value.flags.blood && !v.value.flags.atoned
          ? '[data-step="dose"]:enabled' : '[data-step="friends"]:enabled'));
    if (action) action.focus();
    else {
      inspecting.value = undefined;
      log.value = true;
    }
    return;
  }
  const action = dock.value?.querySelector<HTMLButtonElement>('[data-step]:enabled:not([data-step="auto"])');
  if (action) action.focus();
  else inspecting.value = undefined;
}
const bag = computed(() => {
  const f = v.value.flags;
  return (
    [
      f.hired ? (f.repair ? "缚风索" : "裂索") : f.borrow ? "借来的缚风索" : "",
      f.shed && "蟒蜕",
      f.core && (f.sharedCore ? "半枚阵枢" : "整副阵枢"),
      f.herb && "玉髓芝",

      f.learn && "护脉法",
      v.value.book === "me" && "原札",
      v.value.book === "lu" && "卢雁回持札",
      f.copied && "护脉抄本",
      f.potion && "护脉药",
      f.clear && "泉心",
      v.value.economy.poison && "解毒散一包",
      f.shield && "蟒蜕护腕",
    ].filter(Boolean).join("　") || "药乡来的旧药囊"
  );
});
const promises = computed(() => {
  const f = v.value.flags;
  return [
      f.invited && !f.met && "青石渡 · 第117至120月赴陆迟之约",
      f.offer &&
        !f.gift &&
        props.game.story.stage !== "resolved" &&
        "约定先赠丹",
      f.cut && "割断卢雁回的绳",
      f.escort && !f.due && "段厉答应断后一次",
      f.sworn && "与陆迟合封一丹 · 第" + v.value.deadline + "月开封",
      f.chiDebt && "欠陆迟一丹",
      f.blood && !f.atoned && "关口还有人证",
      f.gift && "赠丹陆迟",
      f.broken && "欠车行留索之约",
      f.betray && "欠裴逐风半式",
      v.value.book === "duan" && "段厉夺札",
      f.lied && "负守绳之约",
      f.help && !f.key && "严策欠一次救命之恩",
    ].filter(Boolean).join("　");
});
</script>
<template>
  <BattleApproach v-if="approach && !result && !paused" :scene="approach" @done="landed" />
  <VolumePassage v-else-if="passage && !result" :game="game" :route="passage" :audible="audible"
    @sound="emit('sound')" @done="landed" />
  <main v-else
    class="volume-view"
    :data-receipt="result?.destination && !daily ? true : undefined"
    :data-stage="stopHere?.stage ?? v.scene"
    :data-land="frame.image"
    :data-landing="landing || undefined"
    :data-flight="takingOff ? 'ledge' : onRidge ? 'ridge' : undefined"
    :class="{
      fighting: duel,
      cache,
      stove: frame.item.endsWith('/herbal-furnace-v1.webp'),
      youth: !game.realm && game.age < 216,
      terrace: frame.image.includes('moon-terrace'),
      market: frame.image.includes('mountain-market'),
      arena: frame.image.includes('sect-arena'),
      catching: thirdSwordSheet,
    }"
  >
    <VolumeLandscape :image="daily?.image ?? result?.image ?? frame.image" :seed="game.seed" :realm="game.realm" />
    <div v-if="stopHere?.stage === 'sluice'" class="sluice-release" aria-hidden="true"></div>
    <VolumeResult v-if="result && !paused" :result="result" @done="acknowledge" />
    <header>
      <VolumePack v-model="log" :game="game" :disabled="busy || lock || paused || !!result"
        :options="stopHere ? [] : list" @pause="stop" @go="take">
        <div class="volume-stats"><span>第 {{ game.month }} 月</span>
      <span v-if="game.journey.main"
        >{{
          game.realm
            ? "筑基"
            : cultivationStageIndex(game) ? realmStageLabel(game) : "炼气初期"
        }}　修为 {{ game.qi }}<template v-if="!game.realm"> / {{ qiCap(game) }}</template>　根基 {{ game.foundation }}　伤
        {{ game.injury }}</span
      >
      <span
        >灵石 {{ game.stones }}下品　草 {{ game.herbs }}　丹
        {{ game.pills }}</span
      ></div>
      <MountainChart v-if="!stopHere && !firstFlight" :game="game" :options="list" :disabled="log || busy || lock || paused" @pause="stop" @go="take" />
      <People v-if="!stopHere && !firstFlight" :game="game" :options="list" :disabled="log || busy || lock || paused" @pause="stop" @go="take" />
        <template #bag><p>{{ bag }}</p></template>
        <template #equipment><p v-if="form">{{form}}</p></template>
        <template #events>
          <p v-if="promises">{{ promises }}</p>
          <h3>坊间消息</h3>
          <p v-for="line in news(game)" :key="line">{{ line }}</p>
        </template>
      </VolumePack>
      <button @click="emit('sound')">{{ audible ? "静音" : "开声" }}</button
      ><button @click="emit('panel', 'system')">菜单</button>
    </header>
    <SealRelease :step="v.step" :board="puzzle" :cue="v.cue" />
    <VolumePractice v-if="daily" :key="'daily-' + daily.timeline.startMonth" :action="daily" :game="game" @done="daily = undefined" />
    <section v-show="!daily" :inert="log" class="view-field" :key="frame.image" :data-stroke="stroke || undefined">
      <h1 :key="duel ? 'duel-' + v.foe : puzzle?.title ?? frame.title">{{ puzzle?.title ?? frame.title }}</h1>
      <div v-if="puzzle || frame.speech" :key="'line-' + (puzzle?.rule ?? (frame.who + frame.speech))" class="words" aria-live="polite">
        <strong v-if="frame.who && !puzzle">{{ frame.who }}　</strong
        >{{ puzzle?.rule ?? frame.speech }}
      </div>
      <div v-if="duel" class="vital balance">
        <span class="force" :class="{ low: v.hp * 3 <= capacity }">
          气势 {{ v.hp }} / {{ capacity }}
          <i aria-hidden="true" :style="{transform: 'scaleX(' + Math.min(1, v.hp / capacity) + ')'}"></i>
        </span>
        <span class="goal">
        <template v-if="objective">{{ objective }}</template>
        <template v-else-if="v.foe === 'yan' && v.flags.sold"
          >　两合截索 {{ v.edge }}/2</template
        >
        <BattleSign :game="game" />
        </span>
        <span class="force opponent">
          {{ opponentRealmName(foe) }} · 对手 {{ v.enemy }} / {{ foe.hp }}
          <i aria-hidden="true" :style="{transform: 'scaleX(' + Math.min(1, v.enemy / foe.hp) + ')'}"></i>
        </span>
      </div>
      <div v-if="v.scene === 'knock'" class="vital">紊乱 {{ v.strain }} 层</div>
      <div v-if="takingOff" class="vital">{{ v.feedback }}　余寿 {{ formatLifeMonths(game.limit-game.age) }}</div>
      <button v-if="takingOff" class="floating-blade" :disabled="busy || lock || paused"
        @click="depart" aria-label="踏上飞剑"><img src="/art/items/sword.webp" alt="" /></button>
      <PuzzleBoard v-if="puzzle" :puzzle="puzzle" @move="take" />
      <FerryRescue v-else-if="aboard" :hero="hero" :broken="v.scene === 'wave'"
        :calm="v.scene === 'shore'" :basket="!!v.flags.rope"
        :locked="busy || lock || paused" @take="take" />
      <FirstDescent
        v-else-if="atBend"
        :key="v.step"
        :game="game"
        :saved="!!landing"
        :restore="landing === 'returnStone'"
        :locked="busy || lock || paused"
        @catch="take('cart')"
      />
      <MeridianFocus v-else-if="v.scene==='knock' || v.scene==='endure'" :game="game"/>
      <div v-else-if="rehearsal" class="hero-body rehearse" aria-hidden="true">
        <i :key="rehearsal" :style="{ backgroundImage: 'url(' + rehearsal + ')' }"></i>
      </div>
      <template v-else-if="!cache">
        <img v-if="guardingLu" class="ravine-lu" src="/art/scene-people/lu-yanhui-standing-v1.webp" alt="卢雁回护着原札站在你身后" />
        <div v-if="v.scene === 'home' && pose === 'meditate'" class="breathing" aria-hidden="true"></div>
        <VolumeHero v-if="duel" ref="fighter" :game="game" :hurt="stroke === 'recoil'" />
        <img v-else :key="hero" :src="hero" class="hero-body" :data-pose="pose" alt="" />
      </template>
      <button
        v-if="!aboard && frame.actor && !puzzle && !atBend"
        class="actor-body"
        :key="'actor-' + (duel ? v.foe : frame.who || frame.actor)"
        :data-foe="duel ? v.foe : undefined"
        :class="{ mirror: !sheetRival && frame.mirror, duelist: sheetRival }"
        @click="inspect"
        :aria-label="duel ? '应对' + rivals[v.foe][0] : frame.who || '观察对手'"
      >
        <i v-if="thirdSwordSheet" class="third-sword"
          aria-hidden="true" :style="{backgroundImage: 'url(' + frame.actor + ')'}"></i>
        <VolumeRival ref="fieldRival" v-else-if="sheetRival" :name="rivals[v.foe][0]" :portrait="frame.actor"
          :turn="v.turn" :tell="frame.stance" :effect="v.prev" />
        <i v-else-if="duel && v.foe === 'marten'" class="marten" :key="v.turn"
          :data-stance="frame.stance" :class="{ pounce: stroke }" aria-hidden="true" />
        <img v-else :key="duel ? v.turn : 0" :src="frame.actor" alt="" />
      </button>
      <VolumeCast v-if="shape" ref="fieldCast" :shape="shape" :tell="frame.stance" />
      <FriendPicture v-if="!duel && !luAction" :key="v.step" :game="game" :speaker="frame.who" />
      <img v-if="luAction" class="lu-moment" :class="{airborne:luAction==='flyChi'}" :src="luAction==='flyChi'?'/art/old-friends/lu-fly.webp':'/art/old-friends/lu-turn.webp'" :alt="luAction==='flyChi'?'你御剑载着陆迟穿过雾岭':'陆迟回锋'" />
      <PracticeDesk v-if="practice && game.journey.main" :choice="practice"
        :school="game.journey.main" :title="techniques[game.journey.main].name"
        :locked="busy || lock || paused" @take="take" />
      <InspectChoice v-if="samples.length" :key="v.step" :choices="samples" :forge="v.scene==='gear'"
        :locked="busy || lock || paused" @take="take" @preview="preview = $event" />
      <button
        v-else-if="!heldItem && !aboard && !signs.length && frame.item && !puzzle && !atBend"
        class="field-item"
        @click="inspect"
        :class="{ 'home-pill': homePill }"
        :aria-label="cache ? '查看匣中丹瓶' : homePill ? '查看筑基丹' : '查看眼前物件'"
      >
        <img :src="frame.item" alt="" />
      </button>
      <SpringSigns v-if="signs.length" :key="v.step" :signs="signs" :locked="busy || lock || paused" @take="take" />
      <DuelStroke v-if="stroke" :key="'hit' + v.step" :move="stroke" />
      <div
        v-if="!readResult && !arrived && (v.last || v.feedback || v.scene === 'opening')"
        class="response"
        tabindex="0"
        :class="{ settled: receipt || balance }"
        :key="'r' + v.step"
        role="status"
      >
        <strong v-if="!duel && !takingOff && (receipt || summary || v.feedback)"><b v-if="receipt && !summary" class="action-name">{{ receipt }} </b>{{ summary?.step === v.step ? summary.text : v.feedback }}</strong>
        <span v-if="takingOff">{{ responseText.replace(/（破敌 [^）]*）。/, "。") }}</span>
        <span v-else-if="!prepared && responseText">{{ responseText }}</span>
        <strong v-if="duel">{{ v.feedback }}</strong>
        <small v-if="balance">{{balance}}</small>
      </div>
    </section>
    <aside
      :inert="log"
      ref="dock"
      v-panel-change="actionPage"
      class="action-bank"
      :class="{ lit: inspecting }"
      @focusout="leaveActions"
      @keydown.up="browseActions($event, -1)"
      @keydown.down="browseActions($event, 1)"
      @keydown.esc="backFromActions"
    >
      <div class="bank-heading">
        <small>{{ heading }}</small>
        <button v-if="heldItem && frame.item && !puzzle && !stopHere" type="button" class="held-item" @click="inspect">
          <img :src="frame.item" alt="" />{{heldItem}}
        </button>
        <ExchangeReview v-if="!arrived || duel" :game="game" :locked="lock || busy || paused || log" />
      </div>
      <InsightBook :hide="!!(quieter || puzzle || duel)" :game="game" :locked="lock || busy || paused || log" @take="take" />
      <AuctionSlip v-if="!stopHere && !firstPractice" :game="game" :options="list" :locked="lock || busy || paused || log" @take="take" />
      <div v-if="duel && v.foe === 'pei' && !v.turn" class="deadline">
        先看「破招」，再看受击。气势耗尽便败。
      </div>
      <div
        class="deadline"
        v-if="!stopHere && v.scene === 'home' && v.flags.invited && !v.flags.met"
      >
        青石渡 · 第 117 月启程，120 月前赴约
      </div>
      <div
        class="deadline"
        v-if="
          v.scene === 'home' &&
          game.month >= 204 &&
          game.month <= 237 &&
          !v.flags.race
        "
      >
        北坡双叉芝 · 最迟第 237 月出发
      </div>
      <button v-if="duel && list.some(a => a.advice)" data-reading
        :aria-expanded="reading" @click="stop(); reading = !reading">
        {{ reading ? "收起招解" : "看破招提示" }}
      </button>
      <small v-if="duel && reading && form">{{form}}</small>
      <small v-if="duel && reading && cultivationStageIndex(game)">{{ schoolHint(game) }}</small>
      <button v-if="retreat || (plan && plan.count > 1)" data-retreat
        :disabled="!retreat && (busy || lock)" @click="meditate">
        {{ retreat ? "收功出关" : plan?.text }}
        <span v-if="retreat">已过 {{ game.month - retreat.start }} 月 · 修为 +{{ game.qi - retreat.qi }}</span>
        <span v-else>{{ plan?.hint }}</span>
      </button>
      <WardTargets v-if="duel && !auto" :choices="list" :disabled="busy || lock || paused" @take="take" />
      <p v-if="takingOff && (v.flags.boat || v.flags.rope)" class="first-memory">当年在听松渡，你仰着头，看那道剑光越过山巅。</p>
      <small v-if="onRidge && v.flags.core">首飞时才能借阵枢悟招，另选去处便错过。</small>
      <button
        v-for="a in buttons"
        v-show="!puzzle || (!a.id.startsWith('alter') && !a.id.startsWith('tray'))"
        :key="v.scene + a.id"
        :data-step="a.id"
        :class="{ danger: a.risk, primary: !!stopHere || a.id === 'learn' || (firstPractice && a.id === 'sit') }"
        :disabled="busy || lock || !!a.blocked"
        @click="take(a.id)"
      >
        {{ a.id === "auto" && auto ? "暂停斗法" : a.text
        }}<span v-if="a.hint || a.blocked"><template v-if="reading && a.advice">{{ a.advice }} · </template>{{ a.hint }} {{ signs.length && a.blocked && a.blocked === buttons[0]?.blocked && a !== buttons[0] ? "" : a.blocked }}</span>
      </button>
      <button v-if="onRidge" data-step="scout" :disabled="busy || lock || paused" @click="scoutPass(true)">
        沿山脊去青嶂关<span>{{ v.flags.core && v.flags.truePulse ? "阵枢遥指关口 · 可隔空转枢" : "去看崖下的旧栈道" }} · 可折返</span>
      </button>
      <button v-else-if="atPass" data-step="backToSky" :disabled="busy || lock || paused" @click="scoutPass(false)">
        回到山脊<span>另选去处 · 不耗年月</span>
      </button>
      <button v-if="daily && stopHere" data-step="finish" @click="daily = undefined">看结果</button>
      <button v-else-if="stopHere" :key="'depart' + v.step" data-step="depart" :class="{ primary: takingOff }"
        :disabled="busy || lock || paused" @click="depart">
        {{ stopHere.text }}<span>{{ stopHere.hint }}</span>
      </button>
      <button v-if="stopHere && v.scene === 'lamp'" data-step="pass"
        :disabled="busy || lock || paused" @click="take('pass')">
        下山看押车帖<span>放下灯帖 · 可挣灵石，不必比武</span>
      </button>
    </aside>

  </main>
</template>
<style scoped src="./volume.css"></style>
<style scoped src="../presentation/volume-stage.css"></style>
<style scoped src="./staging.css"></style>
<style scoped>
.action-bank .held-item {display:flex;align-items:center;gap:.45em;padding:.2em .6em;font-size:.94em;color:#ffe3a8}
.held-item img {width:2.3em;height:2em;object-fit:contain}
.lu-moment{position:absolute;left:47%;bottom:20%;height:43%;z-index:4;pointer-events:none;animation:lu-move .76s ease-out both}
.view-field:has(.lu-moment) :is(.actor-body,.field-item,.sign){visibility:hidden}
.view-field:has(.lu-moment.airborne) .hero-body { visibility:hidden }
.lu-moment.airborne{left:26%;bottom:22%;height:41%;animation:lu-flight 1.55s ease-in-out both}
@keyframes lu-flight{from{opacity:0;translate:-32% 14%}22%,78%{opacity:1}to{opacity:0;translate:34% -28%}}
@keyframes lu-move{from{opacity:0;translate:6% 0}25%,88%{opacity:1}to{opacity:0;translate:-5% 0}}

.volume-view .view-field:has(.meridian) .field-item {left:7%;bottom:20%;height:14%;width:12%}
.volume-view .view-field:has(.meridian) :is(.words,.vital) {z-index:1}
</style>
<style scoped>
@media (max-width: 850px) {
  .volume-view:is([data-stage="flight"], [data-stage="land"]) .view-land {
    bottom: 31%;
  }
}
@media (prefers-reduced-motion: no-preference) {
  :is([data-landing="cart"], [data-landing="returnStone"]) .response {
    animation: answer 0.32s 1.55s both;
  }
  [data-landing="pei"] .hero-body,
  [data-landing="duan"] .hero-body {
    animation: alight 0.65s ease-out;
  }
}
@keyframes answer {
  from {
    opacity: 0;
    transform: translateY(5px);
  }
}
@keyframes alight {
  from {
    opacity: 0.4;
    transform: translate(-22%, -32%);
  }
}
</style>
