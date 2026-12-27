<script setup lang="ts">
import { readWarning } from "../combat";
import { methodSense } from "../techniques";
import {tideStudy} from "../conclave/tide-study";
import {inkYears} from "../timeline/ink-years";
import FalseLetter from "./FalseLetter.vue";
import { bloodRecord } from "./false-letter";
import { actorAppearance, heroArt } from "../presentation/art";
import FleetPassage from "./FleetPassage.vue";
import { fleetAtQuay, fleetClue, fleetPassages, type TidePress } from "./fleet";
import { useActorPlayback } from "../presentation/actor-action/use-actor-playback";
import LampScene from "./beacon/LampScene.vue";
import { lampReply } from "./beacon/letters";
import { lampLabel } from "./beacon/case";
import { reliefReady, finishedMirror } from "./beacon/record";
import { autoBattleContext } from "../scene2d/combat/auto-battle";
import SeasonAir from "../world-revisits/SeasonAir.vue";
import { useSceneScore } from "../presentation/scene-score";
import { ferryLandscape, quayPosts } from "../world-revisits/landscapes";
import { cloudLedgeImage, surveyMark, offshoreSail, surveyMemory, offshoreView, cloudStepsMemory } from '../golden-core/cloud-ledge';
import { goldenQuote } from "../golden-core/rules";
import { ferryPeople, ferryRegister, ferryReturn, outerSeaDialogue } from "./dialogue";
import { combatUnit } from "../combat";
import { injuryCost, mortalCombatRisk } from "../mortality";
import { formatStones } from "../economy";
import { sentences } from "../reading";
import { controlCosts, equipmentControl, getEquipment } from "../equipment";
import { treasureQuote } from "../treasures/rules";
import SceneResponse from "../SceneResponse.vue";
import FriendJourneyScene from "../friend-journey/FriendJourneyScene.vue";
import SuShoreWork from "../friend-journey/SuShoreWork.vue";
import { friendPresence } from "../friend-journey/presence";
import { canJoinSuSurvey, suAgendaEncounter } from "../friend-journey/agenda";
import {tideKnown} from "../tide-survey";
import HiddenSite from "../progression/HiddenSite.vue";
import {hiddenSite} from "../progression/hidden-sites";
import TideSurveyPanel from "../tide-survey/TideSurveyPanel.vue";
import {revisitView} from "../world-revisits/projection";
import { tideBoats } from "../world-revisits/tide-boats";
import { ferrySurveyReply } from "../world-revisits/echoes";
import RevisitPanel from "../world-revisits/RevisitPanel.vue";
import ReunionScene from "../golden-reunion/ReunionScene.vue";
import {reunionKnown} from "../golden-reunion";
const reunionOpen=ref(false);
import AuctionScene from '../auction/AuctionScene.vue';
import AuctionDestination from '../auction/AuctionDestination.vue';
import { auctionMapInfo } from "../auction/map";
import GuildTideChart from "./GuildTideChart.vue";
const auctionOpen=ref(false);

import ArtifactScene from "../artifact-growth/ArtifactScene.vue";

import SpiritScene from "../spirit/SpiritScene.vue";
import { spiritSite } from "../spirit/rules";
const spiritOpen=ref(false);
import { pendingSuNews } from "../golden-story/companion";
import GoldenStoryScene from "../golden-story/GoldenStoryScene.vue";
const storyOpen = ref(false);
import { projectInteractions } from "../story-interactions";
import GoldenWorld from "../golden-scene/GoldenWorld.vue";
import CombatBar from "../scene2d/combat/CombatBar.vue";
import { splitExchangeReport } from "../scene2d/combat/exchange-report";
import { goldenCombat } from "../golden-scene/presentation";
import { useGoldenBattlePresentation } from "../golden-scene/battle-presentation";

import { goldenCap } from "../conclave/state";
import { nascentCap } from "../nascent-journey/growth";
import { conclaveCalendar } from "../conclave/calendar";
import { ferryTideStatus, ferryTournamentNotice } from "./ferry-calendar";
import { realmStageLabel } from "../progression";
import { computed, ref, watch } from "vue";
import { seaObject } from "../scene2d/golden-objects";
import NarrativeStage, { type SceneHotspot } from "../scene2d/NarrativeStage.vue";
import type { State, Intent } from "../core";
import { actionError } from "../core";
import {
  seaArts,
  seaQuote,
  seaGoal,
  seaRound,
  seaExpectedMove,
  seaFoe,
  privateOuterVaultBonus,
  type SeaAction,
} from "./rules";
import { innerVaultReentry } from "./reentry";
import InnerVaultRehearsal from "./InnerVaultRehearsal.vue";
import InnerVaultReview from "./InnerVaultReview.vue";
import { canReviewInnerVault } from "./retreat-review";
import { seaBattleTell } from "./retreat-rehearsal";
import { outerVaultRisk, sluiceReading } from "./sluice";
import SluiceReading from "./SluiceReading.vue";
import CultivationOutlook from "../CultivationOutlook.vue";
import GoldenRetreatPlan from "../growth-continuity/GoldenRetreatPlan.vue";
import MeetingObjective from "../growth-continuity/MeetingObjective.vue";
const props = defineProps<{ game: State; busy: boolean; entryPerson?: "gu" | "ye" }>();
const artifactOpen = ref(!!props.game.itemGrowth.golden.duel && props.game.lizhao.location === "away");
const emit = defineEmits<{ act: [intent: Intent]; shore: []; meeting: []; finishing: [active: boolean] }>();
const field = useGoldenBattlePresentation(() => props.game, "sea", active => emit("finishing", active));
watch(() => props.game.spirit.trial, trial => { if(trial?.source === "tide") spiritOpen.value = true; }, {immediate:true});
const revisit = computed(()=>revisitView(props.game,'ferry'));
const ferryChartPoint = { x: 81, y: 89 };
const o = computed(() => props.game.outerSea);
const meetingNotice = computed(() => props.game.realm === 2
  ? ferryTournamentNotice(props.game.month, conclaveCalendar(props.game))
  : null);
const boats = computed(() => o.value.location === "ferry" ? tideBoats(props.game) : undefined);
const agendaEncounter = computed(() => suAgendaEncounter(props.game));
// The survey party uses this patch of water while present.
const skiff = computed(() => !agendaEncounter.value && boats.value?.cargo && !o.value.duel);
const agendaHere = computed(() => o.value.location === "ferry" &&
  (agendaEncounter.value === "waiting" || agendaEncounter.value === "returned"));
const agendaStatus = computed(() => agendaEncounter.value === "waiting"
  ? (canJoinSuSurvey(props.game) ? "可赴同探之约" : "她正候潮") : "她已返渡");
const canReview = computed(() => canReviewInnerVault(props.game));
const guildArrival = computed(() => {
  const s = props.game;
  return s.treasures.goldenKnown
    ? auctionMapInfo(s, "guild", seaQuote(s, { kind: "guild" }).months)?.arrivalOpportunity : "";
});
const guildHotspots = [
  { id: "auction", label: "金丹拍卖厅", labelOnly: true, x: 60, y: 48 },
  { id: "guild-chart", label: "商盟潮尺 · 查看刻度", x: 12, y: 62 },
  { id: "exit", label: "返渡航路", labelOnly: true, x: 18, y: 76 },
];
const cloudSurvey = { kind: "surveyCloudSteps" } as const;
const cloudSurveyError = computed(() => goldenQuote(props.game, cloudSurvey).error);
const deploySeal = { kind: "deploy", item: "tideSeal" } as const;
const sealActive = computed(() => props.game.treasures.artifacts.includes("tideSeal"));
const sealSlot = computed(() => equipmentControl(props.game));
const sealDeployment = computed(() => treasureQuote(props.game, deploySeal));
const tideSeal = getEquipment("tideSeal");
// Persistent history stays in the notes; foreground replies describe the latest action.
const sounding = ref(false);
const fleet = useActorPlayback<TidePress>();
const pose = computed(() => {
  if (!sounding.value && !fleet.frame.value) return;
  const hero = heroArt(props.game.social.gender, 2);
  const art = actorAppearance(hero, sounding.value ? "guard" : "attack", 1);
  return { "--fleet-art": `url("${art.src}")`, "--fleet-facing": art.flipX ? -1 : 1 };
});
let cast: { before: State; press: TidePress } | undefined;
const receipt = ref("");
watch(() => props.game, (next, previous) => {
  const request = cast;
  cast = undefined;
  fleet.stop();
  if (request?.before === previous && !previous.outerSea.prepared && next.outerSea.prepared) {
    const frames = [{ value: request.press, durationMs: 4500 }];
    fleet.play(frames, frames);
  }
  sounding.value = false;
  receipt.value = next.outerSea.location === previous.outerSea.location && next.outerSea.last !== previous.outerSea.last
    ? next.outerSea.last
    : "";
});
watch(()=>props.game.treasures.auction,a=>{if(a?.venue==='golden' && a.entered && !a.closed)auctionOpen.value=true;},{immediate:true});
const options = computed(() => {
  const s = props.game,
    t = o.value;
  const a: { label: string; action: SeaAction }[] = [];
  const add = (label: string, action: SeaAction) => a.push({ label, action });
  const homeward = () => {
    if (s.goldenCore.cloudSteps) add("乘舟归山，沿云隙石阶抄近道 · 由背风泊点登岸", { kind: "homeBySteps" });
    add("回山整备与探望故人", { kind: "home" });
  };
  if (s.realm === 3 && !t.duel) {
    if (t.location === "home") add("循海路前往外海古渡", {kind:"sail"});
    if (t.location === "ferry") homeward();
    return projectInteractions(s, a, seaQuote);
  }
  if (t.duel) return [];
  if (t.location === "home") add("循海路前往外海古渡", { kind: "sail" });
  if(t.location === 'guild')add('循商盟航路返回古渡',{kind:'guildReturn'});
  if (t.location === "ferry") {
    if (!s.treasures.goldenKnown) add("请商旅指明沧澜航路", { kind: "auctionNews" });
    else add("乘商盟船赴沧澜会馆", { kind: "guild" });
    if (!t.met) add("与修堤者和观潮阵修交谈", { kind: "meet" });
    else if (t.pact === "none") {
      add(`共享潮图 · 接应气势 +${12 * combatUnit(s.realm)}，行装较省`, { kind: "pact", pact: "share" });
      add(`独自勘路 · 外府首通额外灵石 ${formatStones(privateOuterVaultBonus)}`, { kind: "pact", pact: "private" });
    }
    if (t.pact !== "none" && t.cleared < 2) {
      if (!t.prepared) {
        if (sounding.value) {
          for (const route of fleetPassages(s))
            add(route.label + " · " + route.trade, { kind: "prepare", press: route.press });
        } else add("筹备避潮行装", { kind: "prepare" });
      } else {
        if (t.guildChart) add("循潮图石槽赴遗迹", { kind: "enterByChart" });
        add(t.cleared ? "探入内府 · 气势耗尽会陨落，可主动撤离" : "踏上退潮石道", {
          kind: "enter",
        });
      }
    }
    if (t.cleared && t.reward === "none") {
      add(`先取镇潮印 · 温养后可出战：伤害 +${4 * combatUnit(s.realm)}、护体 +${3 * combatUnit(s.realm)}`, {
        kind: "reward",
        reward: "seal",
      });
      add("先取澄息篇 · 参悟两种运功方式", {
        kind: "reward",
        reward: "manual",
      });
    }
    if (t.reward !== "none" && t.notice === null)
      add(t.cleared === 2 ? "与两位道友同看诸宗会帖"
        : t.pact === "share" ? "交接潮图，递上共用副图"
          : "交接潮图，交还旧录并收好支路图", { kind: "report" });
    homeward();
  }
  if (t.location === "ruins") {
    add(t.cleared ? "应对内府守枢鳞蛟 · 金丹前期" : "应对镇潮铜蟹 · 金丹前期", {
      kind: "fight",
    });
    add("沿石道退回古渡", { kind: "return" });
  } else {
    if (t.seal && !t.attuned) add("温养镇潮印 · 半年", { kind: "attune" });
    if (t.manual) {
      if (t.method !== "continue")
        add(`以澄息篇续修原法 · 伤害 +${3 * combatUnit(s.realm)}，保留主修招式`, {
          kind: "method",
          method: "continue",
        });
      if (t.method !== "clear")
        add(`改运澄息法 · 金丹，神识 ${s.sense}/${methodSense.clear} · 护体 +${4 * combatUnit(s.realm)}，暂收原主修招式`, {
          kind: "method",
          method: "clear",
        });
    }
  }
  return projectInteractions(s, a, seaQuote);
});
function send(action: SeaAction) {
  if (action.kind === "prepare" && action.press)
    cast = { before: props.game, press: action.press };
  emit("act", { type: "outerSea", action });
}

// The selected object is presentation state; opening it never dispatches a command.
const presentAtFerry = computed(() => ferryPeople(props.game.month));
const selected = ref(o.value.location === "ferry" && props.entryPerson && presentAtFerry.value.includes(props.entryPerson) ? "friends" : "");
useSceneScore(() => {
  if (storyOpen.value || reunionOpen.value || o.value.duel || selected.value==="blood") return;
  // The saved preparation releases the berth before the last boat crosses.
  if (fleet.frame.value || (selected.value === "path" && fleetAtQuay(props.game)))
    return { chapter: "sea", music: "grand-ocean", dialogue: false };
  if (!agendaHere.value || (selected.value && selected.value !== "tide-survey")) return;
  return {
    chapter: "sea",
    music: agendaEncounter.value === "waiting" ? "survey"
      : props.game.suAgenda?.result?.outcome === "alone" ? "one-brush" : "two-brushes",
    dialogue: selected.value === "tide-survey",
  };
});
const speaking = ref<"gu" | "ye">(props.entryPerson ?? "gu");
watch(presentAtFerry, people => {
  if (selected.value === "friends" && !people.includes(speaking.value)) selected.value = "";
});
watch([selected, speaking], () => {
  sounding.value = false;
  receipt.value = "";
  if (selected.value) fleet.stop();
});
function selectObject(id: string) {
  speaking.value = id === "ye" ? "ye" : "gu";
  selected.value = id === "ye" ? "friends" : id;
}
function inspectTide() {
  if (!props.busy && o.value.location === "ferry" && tideKnown(props.game)) selectObject("tide-survey");
}
defineExpose({ inspectTide });
const unit = computed(() => combatUnit(props.game.realm));
const posts = computed(() => quayPosts(props.game));
const scene = computed(() => field.game.value.outerSea);
const stageKey = computed(() => `sea-${scene.value.location}-${scene.value.cleared}`);
const seaHint = computed(() => {
  if (selected.value === "tide-survey") return "";
  if (!selected.value && props.game.realm===2 && props.game.social.gender==="male" && o.value.location==="ferry" && o.value.met && !bloodRecord(props.game) && !o.value.duel) return (inkYears(props.game).archived?"古渡案房封着桑月的血帖。用原帖验印。":"古渡有人冒用温蘅的印信。循石栏上的血帖，查桑月的下落。") + sentences(seaGoal(props.game))[0];
  if (canReview.value && !selected.value) return "再入内府前，可到临海静修处试一招。";
  if (props.game.realm !== 2 || o.value.location !== "ferry" || o.value.duel) return seaGoal(props.game);
  if (!o.value.met) return props.game.treasures.goldenKnown
    ? "商旅指过的泊位亮着青灯，顺着灯火便是去沧澜会馆的航路。"
    : "潮堤上有人勘察退潮遗迹，泊船旁的商旅也熟悉去沧澜会馆的航路。";
  return sentences(seaGoal(props.game))[0];
});
const image = computed(() =>
  scene.value.location === "ruins"
    ? scene.value.cleared
      ? "/art/outer-sea/inner.webp"
      : "/art/outer-sea/ruins.webp"
    : scene.value.location === "home"
      ? cloudLedgeImage
      : ferryLandscape(field.game.value),
);
const hotspots = computed(() => {
  if (o.value.duel) return [];
  const ids = new Set<string>(
    options.value.map((row) => seaObject(row.action.kind)),
  );
  if (o.value.location === "ferry") {
    for (const person of presentAtFerry.value) ids.add(person === "gu" ? "friends" : "ye");
  }
  if (props.game.realm === 2 && o.value.location === "ferry" && (o.value.seal || o.value.manual)) ids.add("treasure");
  if (props.game.realm === 2 && o.value.met && o.value.location !== "ruins") ids.add("chamber");
  if (
    props.game.realm === 2 && o.value.location === "ferry" &&
    (o.value.notice !== null || o.value.cleared === 2)
  )
    ids.add("letter");
  return [
    {
      id: "letter",
      label: o.value.reminded ? "会谷来信" : "道友之约",
      status: o.value.location === "ferry" && props.game.realm === 2
        ? meetingNotice.value?.status
        : undefined,
      x: o.value.location === "ferry" && o.value.cleared === 2 ? 75 : 68,
      y: 48,
    },
    ...presentAtFerry.value.map(person => ({
      id: person === "gu" ? "friends" : "ye", kind: "person" as const, actorControl: true,
      label: o.value.met ? (person === "gu" ? "顾沧遥" : "叶问苓") : (person === "gu" ? "修堤者 · 退潮遗迹" : "观潮阵修"),
      speaker: o.value.met ? (person === "gu" ? "顾沧遥" : "叶问苓") : (person === "gu" ? "修堤者" : "观潮阵修"),
      speechAnchor: { x: posts.value[person], y: 53 },
      speechTurns: props.game.realm === 3 ? ferryReturn(props.game, person).speech
        : ferrySurveyReply(props.game, person) ?? lampReply(props.game, person) ?? outerSeaDialogue(o.value, person, props.game.goldenStory, props.game.month),
      x: posts.value[person], y: 70,
    })),
    {
      id: "path",
      label:
        o.value.location === "home"
          ? "外海航路"
          : o.value.location === "ruins"
            ? seaFoe(o.value.cleared ? 2 : 1).name
            : "退潮石道",
      x: 59,
      y: 43,
    },
    {
      id: "merchant", kind: "person" as const, label: "商盟行船的商旅", speaker: "商旅",
      actor: "/art/foundation-journey/frontier-boatman.webp", foot: { x: 72, y: 91 },
      x: 72, y: 76, speechAnchor: { x: 72, y: 61 },
      speech: props.game.treasures.goldenKnown
        ? "认准船头的青灯，从这儿到沧澜会馆是两个月的水路。道友可要搭船？"
        : "道友丹元已成，过得了潮脊。若想去沧澜会馆查潮图和会期，我给你指泊位。",
    },
    // Both companions change posts. Keep the pouch below either actor's hit area.
    { id: "treasure", label: "随身法宝与功法", x: 51,
      y: o.value.location === "home" ? 79 : o.value.location === "ferry" ? 91 : 76 },
    { id: "chamber", label: "临海静修处", status: tideStudy(props.game)?.chapter.name ?? hiddenSite(props.game)?.name ?? (canReview.value ? "可重练一合" : undefined),
      ...(o.value.location === "home" ? { x: 39, y: 76 } : { x: 22, y: 47 }) },
    {
      id: "exit",
      label: o.value.location === "ruins" ? "回渡石道" : "归山海路",
      x: 16,
      y: 77,
    },
  ].filter((row) => ids.has(row.id));
});
const sluice = computed(() => sluiceReading(props.game));
const seaTell = computed(() => {
  const { duel } = o.value;
  if (!duel) return "";
  if (duel.depth === 1 && !duel.turn) return seaBattleTell(duel) + " " + outerVaultRisk;
  return seaBattleTell(duel) + (duel.depth === 2 ? " 内府限十六合，气势耗尽即陨落。" : " 外府败退受伤，可整备重试。");
});
const seaExchangeReport = computed(() => {
  const { duel, last } = o.value;
  if (duel?.turn) return splitExchangeReport(last, "削去气势 ");
  if (duel?.depth === 1) return { lead: splitExchangeReport(last, seaFoe(1).name).lead, rest: "" };
});
const combat = computed(() => goldenCombat(props.game, "sea"));
const autoBattle = computed(() => {
  const duel = o.value.duel;
  if (!duel || !combat.value) return;
  const context = autoBattleContext(props.game, combat.value.id, duel.effect, seaExpectedMove(duel) === 'guard');
  return context && { ...context, mortal: duel.depth === 2
    ? '退潮内府限十六合。气势耗尽即陨落，即使同合破阵也无法幸免。' : undefined };
});
const combatOptions = computed(() => {
  if (!o.value.duel) return [];
  const s = props.game;
  const inner = o.value.duel.depth === 2;
  const basics = [
    { move: "discern", label: "辨影" }, { move: "guard", label: "守势" }, { move: "strike", label: "反击" },
  ] as const;
  const arts = seaArts(s).map(art => ({ move: art.move, label: art.name, id: art.id, hint: art.error || art.hint }));
  return [...basics, ...arts].map(choice => {
    const art = 'id' in choice ? choice.id : undefined;
    const action = { kind: 'move', move: choice.move, ...(art ? { art } : {}) } as const;
    const round = seaRound(s, choice.move, art);
    const p = round?.exchange;
    return {
      action,
      id: art ?? choice.move,
      forecast: round ?? undefined,
      category: art ? 'art' as const : undefined,
      label: choice.label,
      detail: [ 'hint' in choice ? choice.hint : '', p?.herbs ? `耗草 ${p.herbs}` : '' ].filter(Boolean).join(' · '),
      preview: p ? `伤害 ${p.damage} / 承伤 ${p.incoming}${p.healing ? ` / 回气 ${p.healing}` : ''}` : '',
      warning: (inner && round ? mortalCombatRisk(round, { timeout: `十六合未破阵，将伤退（${injuryCost(s.injury, 2)}）` }) : '') || readWarning(s.outerSea.duel,choice.move,art),
      disabled: !!seaQuote(s, action).error,
    };
  });
});
const unsealed = computed(() => o.value.reward === "seal" ? "《澄息篇》" : "镇潮印");
const retreatQuote = computed(() => seaQuote(props.game, { kind: 'withdraw' }));
function move(id: string) {
  const row = combatOptions.value.find((row) => row.id === id);
  if (row && !props.busy && !row.disabled) {
    field.submit(row.action);
    emit("act", { type: "outerSea", action: row.action });
  }
}
const shown = computed(() =>
  o.value.duel
    ? []
    : options.value.filter(
        (row) => seaObject(row.action.kind) === selected.value,
      ),
);
watch(stageKey, () => {
  selected.value = "";
});
watch(
  () => o.value.pact,
  () => {
    selected.value = "";
  },
);
const sceneHotspots = computed(() => {
  const game = props.game;
  if (o.value.location === "guild") return guildHotspots;
  if (sluice.value) return [...hotspots.value, { id: "sluice", label: sluice.value.label, x: 39, y: 72 }];
  if (game.realm >= 2 && o.value.location === 'home') {
    return [...hotspots.value.map(point => point.id === 'path' ? { ...offshoreSail, id: 'path' } : point), surveyMark];
  }
  if (game.realm !== 2 || o.value.duel || o.value.location !== "ferry") return hotspots.value;
  const points: SceneHotspot[] = [...hotspots.value];
  if (game.social.gender==="male" && o.value.met) points.push({id:"blood", label:bloodRecord(game)?"桑月的腰牌":"血染的引荐纸", x:36,y:56});
  if (o.value.met && o.value.cleared === 2) points.push({ id: "beacon", x: 32, y: 69, label: lampLabel(game) });
  if (tideKnown(game)) points.push({
    id: "tide-survey", label: agendaHere.value ? "潮隙口 · 苏婉宁" : "潮隙侧廊 · 周期退潮",
    ...(agendaHere.value ? { kind: "person", actorControl: true } as const : {}),
    ...(agendaEncounter.value === "away" ? { hitArea: { x: 91, y: 89, width: 8, height: 9 } } : {}),
    status: agendaHere.value ? agendaStatus.value : ferryTideStatus(game),
    x: agendaEncounter.value === "away" ? 91 : 81, y: agendaEncounter.value === "away" ? 91 : 76,
  });
  if (revisit.value) points.push({
    id: "revisit", label: revisit.value.title,
    status: revisit.value.trace?.postedAt === game.month ? "新抄测页" : boats.value?.mark,
    landmark: true, ...(skiff.value ? { x: 90, y: 69 } : ferryChartPoint),
    ...(!skiff.value && revisit.value.trace ? { hitArea: { ...ferryChartPoint, width: 6, height: 10 } } : {}),
  });
  if (reunionKnown(game)) {
    const label = game.friendJourney.startedAt !== null
      ? (friendPresence(game) === "resting" ? "苏婉宁返渡" : "勘潮信路")
      : (game.goldenStory.reunion.stage === "departed" ? "同行旧记" : "故人之约");
    points.push({ id: "reunion", label: "侧堤 · " + label, x: 49, y: 44 });
  }
  if (spiritSite(game) === "tide") {
    const label = game.spirit.jade === "refined" ? "潮隙 · 玉髓已炼化" : game.spirit.jade === "found" ? "调息石台 · 玉髓待炼" : "归潮拓本 · 潮隙取髓";
    points.push({ id: "spirit", label, x: 71, y: 36 });
  }
  points.push({ id: "golden-story", label: pendingSuNews(game) ? "潮堤与公开问法 · 旧友来信" : "潮堤与公开问法", x: 82, y: 58 });
  return points;
});
const focusId = computed(() => selected.value === "friends" && speaking.value === "ye" ? "ye" : selected.value);
const readOnLeft = computed(() => {
  if (!focusId.value || scene.value.location !== "ferry") return false;
  // Keep the merchant and the dike entrance reachable while either companion speaks.
  if (focusId.value === "friends" || focusId.value === "ye") return true;
  const point = sceneHotspots.value.find(item => item.id === focusId.value);
  return !!point && point.x >= 65;
});
watch(sceneHotspots, (objects) => {
  if (selected.value && !objects.some((o) => o.id === selected.value))
    selected.value = "";
});
</script>
<template>
  <template v-if="o.location==='guild'">
    <AuctionScene v-if="auctionOpen" venue="golden" :game="game" :busy="busy" @act="emit('act',$event)" @close="auctionOpen=false"/>
    <NarrativeStage v-else compact-inspector class="guild-quay" image="/art/auction/golden-hall.webp" title="沧澜会馆 · 商盟泊岸"
      :goal="o.guildChart ? '行囊里的潮图已抄好，仍可到案前对照尺上的两道水痕。' : '泊岸的图桌上，一柄刻着水痕的潮尺压住了商船旧图。'"
      :body="seaGoal(game)" stage-key="sea-guild" :hotspots="guildHotspots" :active="selected" @select="selected=$event" @close="selected=''">
      <template #prop-guild-chart>
        <span class="chart-and-ruler" aria-hidden="true">
          <img src="/art/items/route-map.webp" alt="" />
          <span class="tide-ruler"></span>
        </span>
      </template>
      <template v-if="selected === 'auction'">
        <button :disabled="busy" @click="auctionOpen = true">进入金丹拍卖厅</button>
        <AuctionDestination :game="game" place="guild" compact />
      </template>
      <GuildTideChart v-if="selected === 'guild-chart'" :game="game" :busy="busy"
        @read="send({ kind: 'readGuildChart' })" @sail="send({ kind: 'guildToRuins' })" />
      <template v-if="selected==='exit'"><p>沿商盟航路返回外海古渡，单程两个月。</p><button :disabled="busy || !!seaQuote(game,{kind:'guildReturn'}).error" @click="send({kind:'guildReturn'})">循航路返回古渡</button><p>{{seaQuote(game,{kind:'guildReturn'}).error}}</p></template>
    </NarrativeStage>
  </template>
  <ArtifactScene v-else-if="artifactOpen || (game.itemGrowth.golden.duel && game.lizhao.location==='away')" :game="game" :busy="busy" @act="emit('act',$event)" @close="artifactOpen=false" @finishing="emit('finishing', $event)"/>
  <SpiritScene v-else-if="spiritOpen || game.spirit.trial?.source==='tide'" :game="game" :busy="busy" @act="emit('act',$event)" @close="spiritOpen=false" />
  <template v-else>
  <FriendJourneyScene v-if="reunionOpen && game.friendJourney.startedAt!==null" :game="game" :busy="busy" @act="emit('act',$event)" @close="reunionOpen=false"/>
  <ReunionScene v-else-if="reunionOpen" :game="game" :busy="busy" @act="emit('act',$event)" @close="reunionOpen=false"/>
  <GoldenStoryScene
    v-if="storyOpen && !reunionOpen"
    :game="game"
    :busy="busy"
    place="sea"
    @act="emit('act', $event)"
    @close="storyOpen = false"
  />
  <FalseLetter v-if="selected==='blood' && !storyOpen && !reunionOpen && o.location==='ferry'" :game="game" :busy="busy" @close="selected=''" @act="emit('act',$event)" />
  <LampScene v-else-if="selected === 'beacon' && !storyOpen && !reunionOpen && o.location === 'ferry'"
    :game="game" :busy="busy" @close="selected=''" @reunion="reunionOpen=true" @act="emit('act',$event)" />
  <NarrativeStage
    v-else-if="
      !storyOpen && !reunionOpen &&
      game.realm >= 2 &&
      game.goldenCore.farShore &&
      game.conclave.location === 'away'
    "
    class="outer-sea"
    :style="pose"
    :class="{
      'ferry-bank': scene.location === 'ferry',
      'fleet-view': selected === 'path' && fleetAtQuay(game),
      'fleet-cast': pose,
      'compact-inspector': (selected === 'path' && fleetAtQuay(game)) || selected === 'sluice' || selected === 'tide-survey' || (selected === 'chamber' && canReview),
      'read-on-left': readOnLeft,
      'chart-open': selected === 'revisit',
      'catch-at-quay': skiff && !selected,
    }"
    aria-label="金丹外海行旅"
    :stage-key="stageKey"
    :image="image"
    :title="
      scene.location === 'home'
        ? '云外石台'
        : scene.location === 'ferry'
          ? '外海古渡 · 澄渊宗潮堤'
          : scene.cleared
            ? '退潮遗迹 · 内府'
            : '退潮遗迹 · 外府'
    "
    :goal="seaHint"
    :body="scene.location === 'ferry' ? seaGoal(game) : undefined"
    :hotspots="field.held.value ? [] : sceneHotspots"
    :active="focusId"
    :battle="!!o.duel || field.held.value"
    :battle-inspector="!field.held.value"
    @select="
      $event === 'reunion' ? (reunionOpen=true) : $event === 'spirit' ? (spiritOpen=true) : $event === 'golden-story'
        ? (storyOpen = true)
        : $event === 'letter'
          ? emit('meeting')
          : selectObject($event)
    "
    @close="selected = ''"
  >
    <template v-if="scene.location === 'home'" #prop-chamber>
      <img class="prop-art ledge-mat" src="/art/outer-sea/ledge-mat.webp" alt="" />
    </template>
    <template v-if="scene.location === 'home'" #prop-treasure>
      <img class="prop-art ledge-pouch" src="/art/outer-sea/ledge-pouch.webp" alt="" />
    </template>
    <template v-if="skiff" #prop-revisit>
      <span class="prop-art catch-boat">
        <img src="/art/nascent-journey/empty-skiff.webp" alt="" />
        <img :src="boats?.image" alt="" />
      </span>
    </template>
    <template #prop-blood>
      <img class="prop-art" style="width:clamp(42px,4.5vw,76px);filter:drop-shadow(1px 4px 3px #24140d)"
        :src="bloodRecord(game) ? '/art/items/medicine-tag.webp' : '/art/items/family-letter.webp'" alt=""/>
    </template>
    <template #prop-beacon>
      <span class="prop-art quay-light"><img src="/art/items/spirit-lantern.webp" alt=""/><img
        v-if="reliefReady(game) || finishedMirror(game)==='fleet'" src="/art/items/spirit-lantern.webp" alt=""/></span>
    </template>
    <template #world="{ choose }">
      <SeasonAir v-if="scene.location === 'ferry' && !combat && !field.snapshot.value" :month="game.month" />
      <FleetPassage v-if="fleetAtQuay(game) || fleet.frame.value"
        :sounding="sounding" :passage="fleet.frame.value" />
      <GoldenWorld
        :art="field.art.value"
        :healing="field.healing.value"
        :busy="busy"
        :game="field.game.value"
        :terminal="field.snapshot.value"
        domain="sea"
        @skip="field.skip"
        :focus="focusId"
        @performed="selected = ''"
        @select="choose"
      />
      <SuShoreWork v-if="o.location === 'ferry' && !o.duel && agendaEncounter"
        :encounter="agendaEncounter" :month="game.month" :result="game.suAgenda?.result" :status="agendaStatus"
        :active="selected === 'tide-survey'" @select="choose('tide-survey')" />
      <img v-if="o.location === 'ferry' && !o.duel && !skiff && revisit?.trace" class="agenda-chart"
        :style="{ left: `${ferryChartPoint.x}%`, top: `${ferryChartPoint.y}%` }" :src="revisit.trace.image" alt=""/>
      <CombatBar
        :auto-battle="autoBattle"
        v-if="combat && o.duel"
        :turn="combat.turn"
        :battle="o.duel ?? undefined"
        :player="combat.player"
        :player-max="combat.playerMax"
        :enemy="combat.enemy"
        :enemy-max="combat.enemyMax"
        :enemy-name="combat.enemyName"
        :tell="seaTell"
        :last-exchange="seaExchangeReport?.rest"
        :options="combatOptions"
        :busy="busy"
        :retreat-label="`撤回古渡 · ${retreatQuote.months ? `${retreatQuote.months}月` : '不耗年月'}、不加伤`"
        :retreat-disabled="!!retreatQuote.error"
        @move="move"
        @retreat="send({ kind: 'withdraw' })"
      >
        <template #result><p v-if="seaExchangeReport?.lead" class="sea-contact" role="status">{{ seaExchangeReport.lead }}</p></template>
        <template v-if="o.duel.depth === 2" #preparation>
          <p class="combat-retreat-note">取回观潮记录可解封{{ unsealed }}。撤离后外府通路与行装保留，内府须从首合重打。</p>
        </template>
      </CombatBar>
    </template>

    <TideSurveyPanel v-if="selected==='tide-survey' && o.location==='ferry'" :game="game" :busy="busy" :chart-available="!!revisit?.trace" @act="emit('act',$event)" @chart="selectObject('revisit')"/>
    <RevisitPanel v-if="selected==='revisit' && o.location==='ferry'" :game="game" site="ferry" :receipt="receipt" :busy="busy" @act="emit('act',$event)" @tide="selectObject('tide-survey')"/>
    <template v-if="o.location === 'home' && selected === 'survey'">
      <p>{{ surveyMemory }}</p>
      <p v-if="game.goldenCore.cloudSteps">{{ cloudStepsMemory }}</p>
      <template v-else>
        <p>石台背面有阶痕没入贴壁的云。若能辨明阶脚落在何处，归船也许能就近登岸。</p>
        <button :disabled="busy || !!cloudSurveyError" @click="emit('act', { type: 'goldenCore', action: cloudSurvey })">
          压开贴壁云气，勘认归山石阶
        </button>
        <small class="action-cost">就地勘路 · 不耗年月</small>
        <small v-if="cloudSurveyError" class="action-risk">{{ cloudSurveyError }}</small>
      </template>
    </template>
    <p v-if="o.location === 'home' && selected === 'path'">{{ offshoreView }}</p>
    <template v-if="selected === 'friends' && o.location === 'ferry'">
      <p v-if="game.realm === 3">{{ ferryReturn(game, speaking).scene }}</p>
      <p v-else-if="!o.met">修堤人腕上跳动着一缕丹火。案边的阵修按住一张卷角的图，目光还留在水面。</p>
      <template v-else-if="o.pact === 'none' && !game.goldenStory.tideComplete">
        <p>堤下灵脉逆流。先核对潮尺和回流，查明潮隙再分潮图。</p>
        <button @click="storyOpen = true">随两人到堤边观潮</button>
      </template>
      <p v-else-if="o.cleared === 2">{{ o.pact === 'share' ? '潮图上多了内府测出的两道刻线，岸上的旧堤已经补齐。' : '叶问苓合上装有内府原卷的木匣。你的支路图仍叠在自己手中。' }}</p>
      <p v-else-if="o.notice !== null">{{ o.pact === 'share' ? '共用副图的卷角压在潮尺下，顾沧遥抄好的靠岸水线搁在一旁。' : '退回衡璇院的旧卷已封签。你新勘的支路图仍收在自己的行囊里。' }}</p>
      <p v-else-if="o.cleared === 1">{{ o.pact === 'share' ? '叶问苓在旧图旁铺开一张纸，预备与两宗一同对读水线。' : '案上只摊着待交还的旧录，你的支路图仍在衣襟里。' }}</p>
      <p v-else-if="o.pact === 'share'">潮图上的接应处留着顾沧遥的记号。两宗共用这张图修堤，你入府时由他接应。</p>
      <p v-else-if="o.pact === 'private'">原有的观潮记录仍归衡璇院。新勘的支路由你收存，入府的行装和接应也由你自己照应。</p>
    </template>
    <template v-if="selected === 'path' && fleetAtQuay(game)">
      <p v-if="!sounding">{{ fleetClue(game) }}</p>
      <button v-if="!sounding" type="button" :disabled="busy" @click="sounding = true">
        试放金丹之力，探一探港外潮头
      </button>
      <p v-else>三艘阵舟下亮起同一道阵纹。丹元循纹而回，与你在遗迹外感到的灵压一模一样。</p>
    </template>
    <p v-if="selected === 'path' && o.location === 'ferry' && o.prepared && !o.cleared">
      避潮符和护脉药已经扎成一束。
      {{ o.pact === 'share' ? '顾沧遥留在潮口，替你守住回渡的路。' : '你将支路图收进衣襟，循自己勘出的路入府。' }}
    </p>
    <template v-if="selected === 'path' && o.location === 'ferry' && o.cleared === 1 && o.prepared">
      <p>{{ innerVaultReentry(game) }}</p>
      <button v-if="canReview" type="button" @click="selectObject('chamber')">去临海静修处重练一合</button>
    </template>
    <p v-if="selected === 'path' && o.location === 'ruins' && !o.cleared">石阶尽头就是外府门。镇潮铜蟹横螯拦路。每逢双螯错开，甲下才透出金光。</p>
    <SluiceReading v-if="selected === 'sluice' && sluice" :reading="sluice" :busy="busy"
      :error="seaQuote(game, { kind: 'fight' }).error" @enter="send({ kind: 'fight', sluice: $event })" />
    <template v-if="selected === 'path' && o.location === 'ruins' && o.cleared === 1 && !o.duel">
      <p>潮起，旧枢纹倒转。取回观潮记录可解封{{ unsealed }}。</p>
      <InnerVaultRehearsal :game="game" />
    </template>
    <div v-if="selected === 'treasure'" class="treasures">
      <figure v-if="o.seal">
        <img src="/art/outer-sea/seal.webp" alt="镇潮印" />
        <figcaption>
          镇潮印 ·
          {{ sealActive ? "已出战" : o.attuned ? "已温养 · 待出战" : "待温养" }}
        </figcaption>
      </figure>
      <template v-if="o.attuned && o.location === 'ferry'">
        <p>镇潮印占 {{ controlCosts.tideSeal }} 点御器容量，出战后提供伤害 +{{ tideSeal.damage * unit }}、护体 +{{ tideSeal.armor * unit }}。</p>
        <template v-if="!sealActive">
          <button :disabled="busy || !!sealDeployment.error" @click="emit('act', { type: 'treasure', action: deploySeal })">让镇潮印出战</button>
          <small class="seal-control">御器 {{ sealSlot.used }} / {{ sealSlot.capacity }}<template v-if="sealDeployment.error"> · {{ sealDeployment.error }}</template></small>
        </template>
      </template>
      <figure v-if="o.manual">
        <img src="/art/outer-sea/manual.webp" alt="澄息篇" />
        <figcaption>
          澄息篇 ·
          {{
            o.method === "none"
              ? "待参悟"
              : o.method === "clear"
                ? "澄息守势"
                : "续修原法"
          }}
        </figcaption>
      </figure>
      <p>两种运功不叠加，旧功法与研修保留。</p>
      <button v-if="canReview" type="button" @click="selectObject('chamber')">回临海静修处试招</button>
    </div>

    <p v-if="selected === 'merchant' && guildArrival">{{ guildArrival }}</p>
    <div v-for="option in shown" :key="option.id" class="scene-choice">
      <button
        :disabled="busy || !option.available"
        @click="send(option.action)"
      >
        {{ option.label.split(" · ")[0] }}
      </button>
      <small v-if="option.label.includes(' · ')">{{
        option.label.split(" · ").slice(1).join(" · ")
      }}</small>
      <small
        v-if="option.quote.months || option.quote.stones || option.quote.herbs"
        >{{ option.quote.months }} 月<template v-if="option.quote.stones"> · 灵石 {{ formatStones(option.quote.stones) }}</template><template v-if="option.quote.herbs"> · 灵草 {{ option.quote.herbs }}</template></small
      >
      <small v-if="option.action.kind === 'sail' && game.stones < option.quote.stones">手头灵石 {{ formatStones(game.stones) }}，船资还差 {{ formatStones(option.quote.stones - game.stones) }}。可回洞府，在案几承接阵务。</small>
      <small v-else-if="option.quote.error">{{ option.quote.error }}</small>
    </div>
    <button v-if="selected === 'path' && sounding" type="button" :disabled="busy" @click="sounding = false">收回丹元，仍按原法筹备</button>
    <p v-if="selected === 'merchant' && game.treasures.goldenKnown">
      {{ o.cleared === 2 ? "会馆潮图桌平日开放，可查商船的旧航路。" : o.guildChart ? "商盟可由会馆直送遗迹。启程前可在古渡备好避潮行装。" : "会馆潮图桌平日开放，可勘明去退潮遗迹的近路。" }}
    </p>
    <button v-if="game.realm === 2 && selected === 'friends' && o.met && o.location === 'ferry'" @click="artifactOpen=true">旧器谱与法宝温养 · 潮纹剑的线索</button>
    <template
      v-if="
        selected === 'chamber' && o.met && o.location !== 'ruins' && !o.duel
      "
    >
      <HiddenSite inline :game="game" :busy="busy" @act="emit('act',$event)" />
      <InnerVaultReview v-if="canReview" :game="game" @gear="selectObject('treasure')" />
      <button
        v-if="game.conclave.stage === 0 && o.cleared === 2"
        :disabled="busy"
        @click="emit('meeting')"
      >凝炼丹元 · 查看破境准备</button>
      <GoldenRetreatPlan v-if="game.conclave.stage === 0" :game="game" :busy="busy"
        goal="goldenMiddle" @act="emit('act', $event)" />
      <MeetingObjective v-else :game="game" :busy="busy" @act="emit('act', $event)" />
      <details class="retreat-plan">
        <summary>安排闭关</summary>
        <CultivationOutlook
          :game="game"
          :busy="busy"
          automatic
          :show-golden-retreat="false"
          :meeting-plan="false"
          :target="o.cultivation < 60 ? 60 : goldenCap(game)"
          @act="emit('act', $event)"
        />
      </details>
      <button
        v-if="game.injury"
        :disabled="busy || !!actionError(game, 'rest')"
        @click="emit('act', { type: 'advance', activity: 'rest', months: 1 })"
      >
        静养一月
      </button>
    </template>
    <SceneResponse v-if="receipt && selected !== 'tide-survey' && selected !== 'merchant' && selected !== 'revisit'" label="刚才的经过" :text="receipt" />
    <template #notes>
      <details v-if="o.last"><summary>最近经过</summary><p>{{ o.last }}</p></details>
      <details v-if="o.met">
        <summary>同行者与分取之约</summary>
        <p>{{ ferryRegister(game.month) }}</p>
        <p>
          {{
            o.pact === "share"
              ? "你答应共享潮图，两宗提供接应；后续成果会用于修堤。"
              : o.pact === "private"
                ? "你独自勘路，保留新支路；原有观潮卷交还衡璇院。"
                : "分取尚未约定，可以先听清条件再决定。"
          }}
        </p>
      </details>
      <p v-if="o.met">
        {{ realmStageLabel(game) }} ·
        <template v-if="game.realm === 3">婴元 {{ game.nascentJourney.growth.cultivation }} / {{ nascentCap(game.nascentJourney.growth.cultivation) }}</template>
        <template v-else>修为 {{ o.cultivation }} / {{ goldenCap(game) }}</template>
        · 遗迹已通 {{ o.cleared }} / 2 层
      </p>
      <p v-if="o.seal || o.manual">
        镇潮印：{{
          o.attuned
            ? `已温养；出战后伤害 +${4 * unit} / 护体 +${3 * unit}`
            : o.seal
              ? "已取得，待温养"
              : "尚未取得"
        }}。澄息篇：{{
          o.method === "continue"
            ? "续修原法"
            : o.method === "clear"
              ? "澄息守势"
              : o.manual
                ? "已取得，待参悟"
                : "尚未取得"
        }}。两种运功不叠加，旧功法与研修不丢失。
      </p>
      <p v-if="meetingNotice">
        第{{ meetingNotice.edition }}届诸宗大比 · {{ meetingNotice.status }}。
        <template v-if="meetingNotice.openAt > game.month">距开场尚余 {{ meetingNotice.openAt - game.month }} 月。</template>
        第{{ meetingNotice.closeAt }}月散会。
        <template v-if="game.conclave.tournament.championEdition !== null">你已夺魁，不再参赛。</template>
        <template v-else-if="game.conclave.tournament.edition === meetingNotice.edition">
          {{ game.conclave.tournament.result === 'active' ? '你已报名，回会谷可继续登台。' : '你已离场，须等下届。' }}
        </template>
        <template v-else-if="game.month <= meetingNotice.lastRegistration">最晚第{{ meetingNotice.lastRegistration }}月报名。</template>
      </p>
      <p v-else-if="game.realm === 3 && o.notice !== null">诸宗大比只收金丹修士。你已凝婴，不再登台。</p>
    </template>
  </NarrativeStage>
  </template>
</template>
<style scoped>
.fleet-view .scene-choice, .fleet-view button { margin: 0; }
.fleet-view :deep(.narrative-inspector .inspector-actions button) { padding-block: 6px; }
.fleet-view :deep(.inspector-actions) { gap: 6px; }
.fleet-cast :deep(.walking-actor .character-sprite img) {
  content: var(--fleet-art);
  transform: scaleX(var(--fleet-facing)) !important;
  filter: drop-shadow(0 0 7px #fed3738f);
}

.quay-light { display:flex; height:clamp(52px,10vh,104px); filter:drop-shadow(0 0 8px #fca448); }
.quay-light img { height:100%; width:auto }
.quay-light img + img { margin-left:-29%; transform:translateY(14%) scale(.8) }
.quay-light:hover { filter:brightness(1.35) drop-shadow(0 0 10px #feae55) }
.catch-boat { display: block; position: relative; width: min(12vw, 20vh); filter: drop-shadow(0 5px 3px #082727aa); }
.catch-boat img:first-child { display: block; width: 100%; }
.catch-boat img + img { position: absolute; left: 38%; width: 23%; bottom: 32%; }
.catch-boat:hover { filter: brightness(1.16) drop-shadow(0 4px 4px #082727); }
.ledge-mat, .ledge-pouch {
  display: block;
  height: auto;
  filter: drop-shadow(0 4px 2px #211808a6);
}
.ledge-mat { width: clamp(58px, 12vmin, 144px); }
.ledge-pouch { width: clamp(34px, 6vmin, 72px); }
.outer-sea[data-stage^="sea-home-"].inspecting :deep(.narrative-hotspot.prop-point) { opacity: 1; }
.outer-sea :deep(.prop-point:hover) :is(.ledge-mat,.ledge-pouch) {
  filter: drop-shadow(0 0 4px #f6dd9c);
}
.outer-sea.ferry-bank { --landscape-position: center bottom; }
.outer-sea :deep(.scene-actor[data-hotspot="merchant"]) { width: 14%; height: 30%; }
.outer-sea :deep(.scene-actor[data-hotspot="merchant"]:focus-visible),
.guild-quay :deep(.prop-point[data-hotspot="guild-chart"]:focus-visible) { outline: none; }
.outer-sea :deep([data-hotspot="merchant"]:focus-visible .hotspot-actor),
.guild-quay :deep([data-hotspot="guild-chart"]:focus-visible .tide-ruler) {
  filter: drop-shadow(0 0 2px #fff3ca) drop-shadow(0 1px 3px #201c14);
}
.outer-sea :deep([data-hotspot="merchant"]:focus-visible .actor-name),
.guild-quay :deep([data-hotspot="guild-chart"]:focus-visible .hotspot-label) {
  text-decoration: underline;
  text-underline-offset: 3px;
}
.guild-quay { --landscape-position: 12% 62%; }
.chart-and-ruler {
  position: relative;
  display: grid;
  place-items: center;
  width: clamp(66px, 8vw, 112px);
  height: 48px;
  filter: drop-shadow(0 3px 2px #231c19aa);
}
.chart-and-ruler img { width: 76%; height: 100%; transform: rotate(-8deg); }
.tide-ruler {
  position: absolute;
  inset: 43% 0 auto;
  height: 11px;
  transform: rotate(-14deg);
  border: 1px solid #533b27;
  border-radius: 2px;
  box-shadow: inset 0 -2px #705237, 0 1px 1px #342c24;
  background:
    linear-gradient(90deg, transparent 30%, #315d58 30% 33%, transparent 33% 65%, #315d58 65% 68%, transparent 68%),
    repeating-linear-gradient(90deg, transparent 0 6px, #593d29 6px 7px) 4px top / calc(100% - 8px) 45% no-repeat,
    linear-gradient(#ebd4a1, #b99969);
}
.sea-contact { margin: 0 0 6px; color: #eee0be; }
.combat-retreat-note { margin: 0 0 8px; }
@media (max-height: 760px) {
  .combat-retreat-note { margin-bottom: 0; }
}
.outer-sea :deep(.battle-inspector) {
  display: none;
}
.outer-sea :deep(.narrative-inspector:not(.narrative-notes, .conversation-dock)) {
  top: auto;
  bottom: 24px;
  max-height: 48%;
  height: auto;
  width: min(400px, 35%);
  padding: 16px;
}
.outer-sea.in-combat :deep(.narrative-goal) {
  display: none;
}
@media (min-width: 901px) {
  .outer-sea.chart-open :deep(.narrative-inspector:not(.narrative-notes, .conversation-dock)) {
    padding: 12px 16px;
  }
  .outer-sea.chart-open :deep(.narrative-inspector-heading) { margin: 0; }
  .outer-sea.catch-at-quay :deep([data-hotspot="revisit"] .hotspot-label) {
    opacity: 1;
    visibility: visible;
    pointer-events: auto;
  }
  .outer-sea.compact-inspector :deep(.narrative-inspector:not(.narrative-notes, .conversation-dock)) {
    max-height: 60%;
  }
}
@media (max-width: 900px) {
  .outer-sea :deep(.narrative-inspector:not(.narrative-notes, .conversation-dock)) {
    width: auto;
    max-height: 42%;
  }
}

.shore-friends {
  position: absolute;
  left: 29%;
  bottom: 25%;
  height: 37%;
  display: flex;
  pointer-events: none;
}
.agenda-chart {
  position: absolute;
  width: clamp(27px, 4vw, 52px);
  transform: translate(-50%, -50%);
  pointer-events: none;
}
.shore-friends img {
  height: 100%;
  width: auto;
  max-width: 16vw;
  object-fit: contain;
  filter: drop-shadow(0 8px 6px #05120ccc);
}
.treasures figure {
  display: flex;
  align-items: center;
  gap: 12px;
  margin: 8px 0;
}
.treasures img {
  width: 64px;
  height: 64px;
  object-fit: contain;
}
.seal-control { display: block; color: #dfcfaa; line-height: 1.5; }
.scene-choice {
  margin: 12px 0;
}
.scene-choice small {
  display: block;
  color: #dfcfaa;
}
button {
  display: block;
  margin: 8px 0;
  max-width: 100%;
  padding: 10px 12px;
  color: #fff2d4;
  background: #283e39;
  border: 1px solid #9fb2a1;
  border-radius: 6px;
  text-align: left;
  white-space: normal;
}
button:disabled {
  opacity: 0.58;
}
button:focus-visible {
  outline: 2px solid #f9d480;
}
</style>
