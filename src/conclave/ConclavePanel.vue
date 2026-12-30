<script setup lang="ts">
import { usePeerArt } from "../presentation/use-peer-art";
const outfit = usePeerArt();
import { returningTideHall } from "../presentation/realm-landscapes";
import {fieldTell} from "../field-signs/battle-read";
import { readWarning } from "../combat";
import HerbLot from "../economy/HerbLot.vue";
import { herbBundle } from "../economy/prices";
import { methodSense } from "../techniques";
import { travelSeals } from "./road-omens";
import { fusion } from "./study-benefits";
import HiddenSite from "../progression/HiddenSite.vue";
import {hiddenSite} from "../progression/hidden-sites";
import { workName } from "../realm-work";
import BellScene from "./old-debt/BellScene.vue";
import { bellWarning } from "./old-debt/bell-combat";
import CordOnBank from "./old-debt/CordOnBank.vue";
import DebtScene from "./old-debt/DebtScene.vue";
import { fightWarning } from "./old-debt/combat";
import { result as debtResult } from "./old-debt/record";
import { presentTidePartner } from "./old-debt/paired-tide";
import PeerSprite from "../arena/PeerSprite.vue";
import SnowScene from "./shadow-trail/SnowScene.vue";
import { autoBattleContext } from "../scene2d/combat/auto-battle";
import SeasonAir from "../world-revisits/SeasonAir.vue";
import { ferryLandscape, quayPosts } from "../world-revisits/landscapes";
import {conclaveSetback} from "./setback";
import OccasionScene from "../presentation/OccasionScene.vue";
import { useSceneScore } from "../presentation/scene-score";
import {championConversation} from "./champion-conversation";
import { formatStones } from "../economy";
import { combatUnit } from "../combat";
import MeetingObjective from "../growth-continuity/MeetingObjective.vue";
import GoldenRetreatPlan from "../growth-continuity/GoldenRetreatPlan.vue";
import SceneResponse from "../SceneResponse.vue";
import GoldenStoryScene from "../golden-story/GoldenStoryScene.vue";
const storyOpen = ref(false);
import { inspectInteraction } from "../story-interactions";
import FieldLoadout from "../equipment/FieldLoadout.vue";
import InjuryImpact from "../InjuryImpact.vue";
import GoldenWorld from "../golden-scene/GoldenWorld.vue";
import CombatBar from "../scene2d/combat/CombatBar.vue";
import { goldenCombat, goldenGuardian } from "../golden-scene/presentation";
import { useGoldenBattlePresentation } from "../golden-scene/battle-presentation";

import { computed, ref, watch } from "vue";
import { conclaveObject } from "../scene2d/golden-objects";
import NarrativeStage from "../scene2d/NarrativeStage.vue";
import type { State, Intent } from "../core";
import { actionError } from "../core";
import {
  conclaveArts,
  conclaveArtTell,
  conclaveQuote,
  conclaveGoal,
  conclaveRound,
  conclaveFoe,
  conclaveSupplement,
  type ConclaveAction,
} from "./rules";
import { goldenCap } from "./state";
import { conclaveLessons, victoryMemory } from "./victories";
import { splitExchangeReport } from "../scene2d/combat/exchange-report";
import { nextExchange } from "./next-exchange";
import { battleSignal } from "./battle-feedback";
import { conclaveCalendar } from "./calendar";
import { ferryTournamentNotice } from "../outer-sea/ferry-calendar";
import { activeCombatScale, combatText } from "../combat";
import { opponentRealmName, realmPressure } from "../realm-pressure";
import { examinationFoe, tournamentFoe } from "./tournament";
import CultivationOutlook from "../CultivationOutlook.vue";
const props = defineProps<{
  game: State;
  busy: boolean;
  entryObject?: string;
}>();
const unit = computed(() => combatUnit(props.game.realm));
const championOpen=ref(false);
const championTalk=computed(()=>championConversation(props.game));
const visitingFinalist = computed(() => {
  const guest = championTalk.value;
  return guest && guest.speaker !== "顾沧遥" && guest.speaker !== "叶问苓" ? guest : null;
});
const emit = defineEmits<{ act: [intent: Intent]; shore: [person?: "gu" | "ye"]; meeting: []; finishing: [active: boolean] }>();
const field = useGoldenBattlePresentation(() => props.game, "conclave", active => emit("finishing", active));
const chengBattle = computed(() => field.game.value.conclave.duel?.kind === "contest" && field.game.value.conclave.duel.index === 2);
const signal = computed(() => battleSignal(props.game));
const setback = computed(()=>conclaveSetback(props.game));
const defeat = computed(()=>setback.value?.outcome==='loss');
const retryWait = computed(() => {
  const s = props.game;
  return s.conclave.location === "court" && s.conclave.wins < 2 && s.month < s.conclave.retryAt
    ? conclaveQuote(s, { kind: "wait" })
    : null;
});
const useHerbs = ref(true);
const lessons = computed(() => conclaveLessons(props.game));
const calendar = computed(() => conclaveCalendar(props.game));
const ferryNotice = computed(() => ferryTournamentNotice(props.game.month, calendar.value));
const edition = computed(() => calendar.value.upcoming);
const entrants = computed(() => edition.value?.roster.map((_, round) =>
  tournamentFoe(props.game, edition.value!.edition, round)) ?? []);
const rosterNames = computed(() => entrants.value.map(foe =>
  foe.name + " · " + opponentRealmName(foe)).join("、"));
const c = computed(() => props.game.conclave);
const stillPractice = computed(() => Math.min(12, methodSense.still - props.game.sense));
const arenaRival = computed(() => calendar.value.active
  ? tournamentFoe(props.game,c.value.tournament.edition, c.value.tournament.wins)
  : c.value.wins < 2 ? examinationFoe(props.game) : undefined);
const waitingRival = computed(() => c.value.location === "court" && c.value.introduced && !championTalk.value &&
  arenaRival.value && arenaRival.value.name !== "顾沧遥" && arenaRival.value.name !== "叶问苓" ? arenaRival.value : null);
const scene = computed(() => field.game.value.conclave);
const receipt = ref("");
const exchangeReport = computed(() => c.value.duel?.turn ? splitExchangeReport(c.value.last, "削去气势 ") : null);
watch(() => props.game, (next, previous) => {
  receipt.value = next.conclave.last !== previous.conclave.last ? next.conclave.last : "";
});
const active = computed(() => c.value.location !== "away");
const due = computed(
  () =>
    props.game.outerSea.notice !== null &&
    props.game.month >= props.game.outerSea.notice + 600,
);
const choices = computed(() => {
  const s = props.game,
    t = c.value;
  type Forecast = NonNullable<ReturnType<typeof conclaveRound>>;
  const rows: { label: string; action: ConclaveAction; detail?: string; forecast?: Forecast }[] = [];
  const add = (label: string, action: ConclaveAction, detail?: string, forecast?: Forecast) =>
    rows.push({ label, action, detail, forecast });
  if (t.duel) {
    for (const [move, label] of [
      ["guard", "守势"],
      ["strike", "反击"],
      ["discern", "辨影"],
    ] as const) {
      const p = conclaveRound(s, move, useHerbs.value)!;
      add(
        p.herbs ? `${label} · 耗草 ${p.herbs}` : label,
        { kind: "move", move, useHerbs: useHerbs.value },
        `伤害 ${p.damage} / 承伤 ${p.incoming}${p.healing ? ` / 回气 ${p.healing}` : ""}`,
        p,
      );
    }
    for (const art of conclaveArts(s, useHerbs.value)) {
      const p = conclaveRound(s, art.move, useHerbs.value, art.id);
      const detail = art.error || (p?.herbs ? `耗草 ${p.herbs}` : "");
      const forecast = p ? `伤害 ${p.damage} / 承伤 ${p.incoming}${p.healing ? ` / 回气 ${p.healing}` : ""}` : "";
      add(detail ? `${art.name} · ${detail}` : art.name,
        { kind: "move", move: art.move, art: art.id, useHerbs: useHerbs.value },
        [forecast, art.hint].filter(Boolean).join(' · '), p ?? undefined);
    }
    add("收势撤回 · 保留此前所得", { kind: "withdraw" });
  } else if (t.location === "vault") {
    add(t.depth ? "以定神珠照阵" + bellWarning(s) : "迎战抱珠蜃母" + fightWarning(s), { kind: "fight" });
    add("撤回会谷 · 行装保留", { kind: "withdraw" });
  } else {
    if (!t.stage && s.outerSea.cleared === 2)
      add("凝炼丹元 · 突破金丹中期", { kind: "mid" });
    if (t.stage === 1 && t.depth === 2) {
      const { saved } = fusion(s);
      add("融汇丹元 · 突破金丹后期" + (saved ? "，云游纳丹省去 " + saved + " 个月" : ""), { kind: "late" });
    }
    if (t.location === "away" && s.outerSea.notice !== null && s.month >= s.outerSea.notice + 598 && s.outerSea.location === "ferry")
      add("循道友来信，赴诸宗会谷", { kind: "visit" });
    if (t.location === "court") {
      if (!t.introduced) add("与各宗来客相识，听清入境之约", { kind: "meet" });
      else {
        add(calendar.value.active ? `继续第${t.tournament.edition}届大比 · 第${t.tournament.wins+1}轮` : '报名诸宗大比 · 三轮争魁', {kind:'tournament'});
        if(calendar.value.active)add('退出本届大比 · 下届方可再战', {kind:'retire'});
        if (t.preparation !== "none")
          add("按自身功法备战 · 不耗年月与物资，撤去演练加成", {
            kind: "training",
            style: "none",
          });
        if (t.preparation !== "ward")
          add(`随顾沧遥演练守势 · 本程护体 +${3 * unit.value}，辨后守势承伤再 −${5 * unit.value}`, {
            kind: "training",
            style: "ward",
          });
        if (t.preparation !== "insight")
          add(`与叶问苓推演潮阵 · 本程辨影伤害 +${6 * unit.value}，辨后反击再 +${8 * unit.value}`, {
            kind: "training",
            style: "insight",
          });
        if (t.wins < 2)
          add(
            `登台争取入境资格 · ${examinationFoe(s).name}`,
            { kind: "contest" },
          );
        if (t.wins >= 2) {
          if (t.route === "none") {
            for (const option of [
              { route: "shelter", name: "背潮石道", travel: "六月入境", benefit: `气势 +${(16 + lessons.value.shelterHp) * unit.value}` },
              { route: "current", name: "循主流抢渡", travel: "两月入境", benefit: `反击伤害 +${(5 + lessons.value.currentDamage) * unit.value}` },
            ] as const) {
              const supplies = conclaveQuote({ ...s, conclave: { ...t, route: option.route } }, { kind: "prepare" });
              add(`${option.name} · ${option.travel}，${option.benefit} · 整备 ${supplies.months} 月，灵石 ${formatStones(supplies.stones)}、灵草 ${supplies.herbs}`, {
                kind: "route",
                route: option.route,
              });
            }
          }
          if (t.route !== "none" && t.depth < 2)
            add(t.supplies ? "循已知路线入归潮秘境" + fightWarning(s, t.rival?.arrived ?? s.month + conclaveQuote(s, { kind:"enter" }).months) : "筹备归潮行装", {
              kind: t.supplies ? "enter" : "prepare",
            });
          if(t.route!=="none" && t.depth<2 && !t.supplies)
            for(const seal of travelSeals(s))
              add("化去"+seal.name+"印 · 代本层行装，省一月。此后失去"+seal.effect,{kind:"prepare",seal:seal.id});
        }
      }
      add("离会回古渡 · 胜绩保留", { kind: "leave" });
    }
    if(calendar.value.waitMeeting && s.month>= (s.outerSea.notice ?? 0)+600)
      add('候至下届大比 · 消耗同等寿元', {kind:'wait',until:'meeting'});
    if (t.depth && !t.attuned)
      add(`温养定神珠 · 可出战护体 +${5 * unit.value}，温养抵御阵压`, { kind: "attune" });
    if (t.depth === 2) {
      if (t.method !== "inherit")
        add(`参悟抱元录，承接旧法 · 伤害 +${5 * unit.value}`, {
          kind: "method",
          method: "inherit",
        });
      if (t.method !== "still")
        add(`转修抱元守神法 · 金丹，神识 ${s.sense}/${methodSense.still} · 护体 +${6 * unit.value}，暂收旧法招式`, {
          kind: "method",
          method: "still",
        });
    }
  }
  return rows.map(row => ({ ...row, ...inspectInteraction(s, row.action, conclaveQuote) }));
});
const safe = computed(
  () =>
    !c.value.duel &&
    c.value.location !== "vault" &&
    props.game.outerSea.location !== "ruins",
);
// The selected object is presentation state; opening it never dispatches a command.
const selected = ref(props.entryObject ?? "");
const talkingToGuest = computed(() => selected.value === "gu" || selected.value === "ye");
useSceneScore(() => {
  if (c.value.location !== "court" || c.value.duel) return;
  if (storyOpen.value && props.game.goldenStory.practice?.source === "seat") {
    const topic = props.game.goldenStory.practice.topic;
    return {chapter:"conclave", music:topic==="ground" ? "frontier" : topic==="pill" ? "herb-lamplight" : topic==="method" ? "survey" : "lamps", dialogue:false};
  }
  if (storyOpen.value || championOpen.value || selected.value === "snow-case")
    return { chapter: "conclave", music: "journey", dialogue: true };
  if (selected.value === "arena" || selected.value === "waiting-rival")
    return { chapter: "conclave", music: "terrace-call", dialogue: false };
});
const guestName = computed(() => selected.value === "gu" ? "顾沧遥" : "叶问苓");
function guestSpeech(person: "gu" | "ye") {
  const gu = person === "gu";
  if (setback.value) return [setback.value[person]];
  if (!c.value.introduced) return [gu
    ? "给你留了个位子。来，我带你认认同去归潮的几位。"
    : "过来坐，图先搁在这儿。回头若在潮道里走散，得知道该喊谁的名字。"];
  if (c.value.wins >= 2 && c.value.route === "none") return [gu
    ? "走背潮面，我替你压住绳头。要抢主流也成，可别等我收了绳才说。"
    : "手指按住这条浅线，绕石过去能避开潮头。要赶主流，就从这里切进去。你选哪一道？"];
  if (c.value.depth === 2) return [gu
    ? "你把定神珠收好。咱们在这儿练手，尽管放开些，我替你看着台边。"
    : "照神阵枢底下那股回水，竟和我在谷里量到的反着走。来，咱们在图上推一遍。"];
  if (c.value.depth > 0) return [gu
    ? "回来了？先把脚底的泥蹭掉。台上那几位还当你在谷里歇着呢。"
    : "珠台下的回水往哪儿去？我在岸上量到的，画进殿里就对不上了。"];
  if (gu) return [c.value.preparation === "ward"
    ? "这回只退了半步，脚跟还在砖上。到了归潮，也照这半步退。"
    : "守堤时脚跟贴石，潮过了再抬。来，你站这块砖，我推一次。"];
  return [c.value.preparation === "insight"
    ? "是这一股。把你刚才辨出的回流添进图里，进归潮便知道该沿哪一道走。"
    : "这两条潮线画得一般深。拿尺压住图角，我把今早量到的回流画给你看。"];
}
const stageKey = computed(
  () => `conclave-${scene.value.location}-${scene.value.depth}`,
);
const actionObject = (action: ConclaveAction) =>
  action.kind === "training"
    ? action.style === "none"
      ? c.value.preparation === "ward" ? "gu" : "ye"
      : action.style === "ward"
        ? "gu"
        : "ye"
    : conclaveObject(action.kind);
const hotspots = computed(() => {
  if (c.value.duel) return [];
  const ids = new Set<string>(
    choices.value.map((row) => actionObject(row.action)),
  );
  if (c.value.location === "court" && c.value.introduced && c.value.stage>=1) ids.add("snow-case");
  if (c.value.location === "vault" && !c.value.depth && c.value.rival && !debtResult(props.game)) ids.add("old-debt");
  if (c.value.location === "vault" && c.value.depth===1 && c.value.bell) ids.add("bell");
  if (safe.value) ids.add("chamber");
  if (c.value.location === "court") {
    ids.add("arena");
    ids.add("gu");
    ids.add("ye");
    if (c.value.depth > 0) ids.add("treasure");
  }
  if (c.value.location === "away") {
    ids.add("shore");
    if (props.game.outerSea.location === "ferry") { ids.add("gu"); ids.add("ye"); }
  }
  return [
    { id: "gu", actorControl:true, kind:"person" as const, label: "顾沧遥", speechTurns: guestSpeech("gu"), x: active.value ? 44 : quayPosts(props.game).gu, y: 77 },
    { id: "ye", actorControl:true, kind:"person" as const, label: "叶问苓", speechTurns: guestSpeech("ye"), x: active.value ? 56 : quayPosts(props.game).ye, y: 77 },
    { id: "shore", label: "古渡石道", x: 78, y: 77 },
    {
      id: "arena",
      label:
        c.value.location === "vault"
          ? conclaveFoe(props.game).name
          : championTalk.value ? "斗法台 · 本届会册"
          : calendar.value.active ? tournamentFoe(props.game,c.value.tournament.edition,c.value.tournament.wins).name + " · 大比斗法台"
          : c.value.wins < 2
            ? examinationFoe(props.game).name + " · 入境考核台"
            : "斗法台",
      labelOnly: c.value.location === "court",
      actorControl: c.value.location === "vault" && !!goldenGuardian(props.game, "conclave"),
      x: c.value.location === "court" ? 84 : 71,
      y: c.value.location === "court" ? 67 : 64,
    },
    { id: "path", label: "归潮秘境入口", x: 63, y: 65 },
    { id: "treasure", label: "定神珠与抱元录", labelOnly: c.value.location === "court",
      x: c.value.location === "court" ? 16 : 45, y: c.value.location === "court" ? 66 : 78 },
    {
      id: "chamber",
      label: active.value ? "会谷歇脚处" : "临海静修处",status:hiddenSite(props.game)?.name,
      x: 20,
      y: 57,
    },
    { id: "letter", label: "道友来信", x: 40, y: 57 },
    {
      id: "exit",
      label: c.value.location === "vault" ? "回谷石阶" : "古渡归路",
      x: 14,
      y: 77,
    },
    { id: "bell", label:c.value.bell?.trace?"沉钟洞府":"传法石龛", x:38, y:52 },
    { id: "old-debt", label:presentTidePartner(props.game) ? "贺崇与分潮符 · 裴逐风" : "贺崇与分潮符", x:38, y:45 },
    { id: "snow-case", label:c.value.snowCase?.art ? "雪院旧影" : "阮芷与空药箱", x:37,y:60 },
  ].filter((row) => ids.has(row.id));
});
const combat = computed(() => goldenCombat(props.game, "conclave"));
const autoBattle = computed(() => {
  const duel = c.value.duel;
  if (!duel || !combat.value) return;
  return autoBattleContext(props.game, combat.value.id, duel.effect, combat.value.tell === 'guard',
    useHerbs.value ? props.game.herbs : 0);
});
const combatOptions = computed(() =>
  choices.value
    .filter((row) => row.action.kind === "move")
    .map((row) => ({
      id: row.action.kind === "move" ? row.action.art ?? row.action.move : "",
      category: row.action.kind === "move" && row.action.art ? "art" as const : undefined,
      label: row.label.split(" · ")[0]! + (row.forecast?.exchange.study ? " · " + row.forecast.exchange.study.name : ""),
      detail: row.label.split(" · ").slice(1).join(" · "),
      preview: row.detail,
      warning: row.action.kind === "move" ? readWarning(c.value.duel,row.action.move,row.action.art) : "",
      forecast: row.forecast,
      brief: row.forecast?.outcome === "win" ? "本合可胜"
        : row.forecast?.outcome === "loss" ? "本合力竭" : undefined,
      nextTell: row.action.kind === "move" && row.forecast
        ? nextExchange(props.game, row.action.move, row.forecast) : undefined,
      disabled: !row.available,
    })),
);
function move(id: string) {
  const row = choices.value.find(
    (row) => row.action.kind === "move" && (row.action.art ?? row.action.move) === id,
  );
  if (row?.action.kind === "move" && !props.busy && !row.quote.error) {
    field.submit(row.action);
    emit("act", { type: "conclave", action: row.action });
  }
}
const shown = computed(() => {
  if (c.value.duel) return [];
  const rows = choices.value.filter(row => {
    const object = actionObject(row.action);
    return object === selected.value || (selected.value === "waiting-rival" && object === "arena") || (talkingToGuest.value && object === "friends");
  });
  if (talkingToGuest.value) rows.sort((a,b) => Number(b.action.kind === "route") - Number(a.action.kind === "route"));
  if (selected.value === "arena" && !calendar.value.active)
    rows.sort((left, right) => Number(right.action.kind === "contest") - Number(left.action.kind === "contest"));
  return rows;
});
watch(
  () => c.value.last,
  () => {
    if (defeat.value) selected.value = "chamber";
  },
  { immediate: true, flush: "post" },
);
watch(stageKey, () => {
  selected.value = defeat.value ? "chamber" : "";
});
const bundles = ref(1);
watch([active, () => props.game.herbs], () => { bundles.value = 1; });
</script>
<template>
  <OccasionScene v-if="championOpen && championTalk" v-bind="championTalk" :busy="busy" @close="championOpen=false"/>
  <GoldenStoryScene
    v-if="storyOpen"
    :game="game"
    :busy="busy"
    :place="c.location === 'court' ? 'conclave' : 'sea'"
    @act="emit('act', $event)"
    @close="storyOpen = false"
  />
  <BellScene v-if="selected==='bell' && c.bell && c.location==='vault' && c.depth===1 && !c.duel" :game="game" :busy="busy" @act="emit('act',$event)" @close="selected=''"/>
  <DebtScene v-else-if="selected==='old-debt' && c.rival && c.location==='vault' && !c.duel" :game="game" :busy="busy" @act="emit('act',$event)" @close="selected=''"/>
  <SnowScene v-else-if="selected==='snow-case' && c.location==='court' && !c.duel" :game="game" :busy="busy" @act="emit('act',$event)" @close="selected=''"/>
  <NarrativeStage
    v-else-if="
      !storyOpen &&
      game.realm === 2 &&
      (game.outerSea.notice !== null || game.outerSea.cleared === 2)
    "
    class="conclave" :class="{
      'court-duel': (combat ?? field.snapshot.value)?.id.startsWith('conclave-contest-') && (combat ?? field.snapshot.value)?.rival,
      'side-field': combat?.rival || field.snapshot.value?.rival || combat?.array || field.snapshot.value?.array || chengBattle,
      'cheng-duel': chengBattle, recovering: !!setback && selected === 'chamber'
    }"
    aria-label="诸宗会与凝婴机缘"
    :stage-key="stageKey"
    :image="
      scene.location === 'vault'
        ? returningTideHall(scene.depth)
        : active
          ? '/art/conclave/court-empty-v1.webp'
          : ferryLandscape(field.game.value)
    "
    :title="
      scene.location === 'vault'
        ? (scene.depth ? '归潮深殿 · 照神阵枢' : '归潮外殿 · 守珠石台')
        : active
          ? conclaveSupplement(game)
            ? '会谷 · 入境考核与下届大比'
            : '诸宗会 · 会谷石台'
          : due
            ? '古渡 · 道友来信'
            : '古渡 · 道友之约'
    "
    :goal="setback ? `${setback.title}。${setback.recovery}${setback.guidance}` : conclaveGoal(game)"
    :hotspots="
      field.held.value ? [] : game.realm === 2 && !c.duel && c.location !== 'vault'
        ? [
            ...hotspots,
            ...(waitingRival ? [{ id:'waiting-rival', label:waitingRival.name, speech:waitingRival.challenge, kind:'person' as const, actorControl:true, x:71, y:74 }] : []),
            ...(visitingFinalist ? [{ id: 'post-match', label: visitingFinalist.speaker + ' · 赛后相谈', kind: 'person' as const, actorControl: true, x:71, y:74 }] : []),
            { id: 'golden-story', label: '问法席与拓本交接', x: 82, y: 58 },
          ]
        : hotspots
    "
    :active="selected"
    :battle="!!c.duel || field.held.value"
    :battle-inspector="!field.held.value"
    @select="
      $event === 'post-match' ? (championOpen = true) : $event === 'golden-story'
        ? (storyOpen = true)
        : c.location === 'away' && ($event === 'gu' || $event === 'ye')
          ? emit('shore', $event)
        : $event === 'shore'
          ? emit('shore')
          : (selected = $event)
    "
    @close="selected = ''"
  >
    <template #prop-bell>
      <img class="prop-art case-art jade" src="/art/outer-sea/manual.webp" alt=""/>
    </template>
    <template #prop-old-debt>
      <span v-if="presentTidePartner(game)" class="prop-art case-art partners">
        <PeerSprite peer="peizhufeng" stage="golden" pose="step" name="裴逐风" />
        <img :src="outfit('贺崇') ?? '/art/secret-pact/he-chong-field-v1.webp'" alt="贺崇" />
      </span>
      <img v-else class="prop-art case-art" :src="outfit('贺崇') ?? '/art/secret-pact/he-chong-field-v1.webp'" alt=""/>
    </template>
    <template #prop-snow-case>
      <img class="prop-art case-art" :class="{jade:c.snowCase?.art}" :src="c.snowCase?.art ? '/art/secret-pact/zhaoxuan-jade-slip.webp' : outfit('阮芷') ?? '/art/shadow-trail/ruan-zhi.webp'" alt=""/>
    </template>
    <template #world="{ choose }">
      <SeasonAir v-if="!active && !combat && !field.snapshot.value" :month="game.month" />
      <CordOnBank v-if="c.duel && !field.held.value" :game="game" />
      <GoldenWorld
        :art="field.art.value"
        :healing="field.healing.value"
        :busy="busy"
        :post-match="visitingFinalist"
        :game="field.game.value"
        :terminal="field.snapshot.value"
        domain="conclave"
        @skip="field.skip"
        :focus="selected"
        @performed="selected = defeat ? 'chamber' : ''"
        @select="choose"
      />
      <div
        v-if="signal && chengBattle"
        class="battle-signal"
        role="status"
        aria-label="敌方来势"
      >
        <strong>{{ signal.title }}</strong
        ><span>{{ signal.next }}</span>
      </div>
      <CombatBar
        :auto-battle="autoBattle"
        v-if="combat && c.duel"
        :turn="combat.turn"
        :battle="c.duel ?? undefined"
        :player="combat.player"
        :player-max="combat.playerMax"
        :enemy="combat.enemy"
        :enemy-max="combat.enemyMax"
        :enemy-name="combat.enemyName"
        :tell="fieldTell(game,c.duel,c.duel?.kind==='contest'?'duel':'vault') + (chengBattle ? '' : signal?.cue ?? '') + conclaveArtTell(game)"
        :last-exchange="exchangeReport?.rest"
        :options="combatOptions"
        :busy="busy"
        :retreat-label="c.duel?.tournament ? '退出本届大比 · 下届再战' : '收势撤回 · 保留此前所得'"
        @move="move"
        @retreat="
          emit('act', { type: 'conclave', action: { kind: 'withdraw' } })
        "
        >
        <template #result>
          <p v-if="exchangeReport?.lead" class="last-exchange" role="status">{{ exchangeReport.lead }}</p>
        </template>
        <template #preparation>
          <small>最多十八合 · 败退伤势 +2</small>
          <label class="battle-medicine"
            ><input
              v-model="useHerbs"
              type="checkbox"
              :disabled="busy"
            />允许守势与招式用药 · 关闭后保留灵草，耗草招式不可用</label
          ></template
        ></CombatBar
      >
    </template>
    <template #status>
      <span>
        修为 {{ game.outerSea.cultivation }}/{{ goldenCap(game) }}
        <template v-if="!setback"> · 入境胜绩 {{ Math.min(c.wins, 2) }}/2 · 秘境 {{ c.depth }}/2</template>
      </span>
      <p v-if="setback" aria-label="会谷返场记录">{{ setback.kept }}</p>
    </template>

    <div v-if="shown.length" class="conclave-actions"
      :class="{ 'route-choices': talkingToGuest && c.wins >= 2 && c.route === 'none' }">
      <div v-for="row in shown" :key="row.id" class="scene-choice">
        <strong v-if="row.action.kind === 'tournament' && calendar.active && arenaRival">{{ arenaRival.name }} · {{ combatText(realmPressure(game, arenaRival).description, activeCombatScale(game)) }}</strong>
        <small v-if="row.action.kind === 'contest' && !calendar.active && arenaRival">入境考核 · {{ opponentRealmName(arenaRival) }}，点到为止。</small>
        <button
          :disabled="busy || !row.available"
          @click="emit('act', { type: 'conclave', action: row.action })"
        >
          {{ row.label.split(" · ")[0] }}
        </button>
        <small v-if="row.label.includes(' · ')">{{
          row.label.split(" · ").slice(1).join(" · ")
        }}</small>
        <small
          v-if="
            row.quote.months ||
            row.quote.stones ||
            row.quote.herbs ||
            row.quote.error
          "
          >{{ row.quote.months ? row.quote.months + " 月" : "不耗年月" }}<template v-if="row.quote.stones"> · 灵石 {{ formatStones(row.quote.stones) }}</template><template v-if="row.quote.herbs"> · 灵草 {{ row.quote.herbs }}</template><template v-if="row.quote.error">
            · {{ row.quote.error }}</template
          ></small
        >
      </div>
    </div>

    <template v-if="talkingToGuest">
      <button v-if="championTalk?.speaker === guestName" @click="championOpen = true">当面回顾方才的斗法</button>
      <button v-else-if="c.introduced && arenaRival?.name === guestName" @click="selected = 'arena'">同去斗法台查看会册</button>
      <p v-if="c.preparation === (selected === 'gu' ? 'ward' : 'insight')">
        本程已采用此项准备。
      </p>
    </template>
    <button v-if="selected === 'waiting-rival'" @click="selected = 'arena'">看台边的会册与会规</button>
    <details
      v-if="talkingToGuest && c.introduced && shown.some(row => row.action.kind === 'training')"
      class="preparation-tradeoffs"
    >
      <summary>比较两种演练</summary>
      <p>两种演练只能选一种。改练别的招式，先前花的灵石不退。</p>
      <p>
        自行备战：零费用，依靠已有功法与器物。守势演练：半年、灵石
        {{ formatStones(conclaveQuote(game, {kind: "training", style: "ward"}).stones) }}，护体与辨后守势减伤。潮阵推演：半年、灵石 {{ formatStones(conclaveQuote(game, {kind: "training", style: "insight"}).stones) }}，辨影与辨后抢攻增伤。
      </p>
      <p>
        长春守势可耗草回气，也可在战中关闭用药保留灵草；剑经偏向抢攻，归元息偏向辨阵，均沿用已学功法。
      </p>
      <p v-if="lessons.gu">{{ lessons.gu }}</p>
      <p v-if="lessons.ye">{{ lessons.ye }}</p>
    </details>
    <p v-if="talkingToGuest && c.route !== 'none' && c.depth === 0">
      已约定{{ c.route === 'shelter' ? '背潮石道' : '循主流抢渡' }}。行装与出发安排可到秘境入口查看。
    </p>
    <section v-if="selected === 'arena' && c.location === 'court' && !c.duel" aria-label="诸宗大比会册">
      <button v-if="championTalk" :disabled="busy" @click="championOpen=true">走到台边，与{{championTalk.speaker}}相谈</button>
      <p v-if="c.tournament.championEdition !== null">你已夺得第{{ c.tournament.championEdition }}届第一名，永久不再参赛。</p>
      <p v-else-if="calendar.active">本届已胜 {{ c.tournament.wins }}/3 轮。下一位：{{ tournamentFoe(game,c.tournament.edition,c.tournament.wins).name }}。</p>
      <p v-else-if="c.tournament.edition">上次参赛：第{{ c.tournament.edition }}届，{{ c.tournament.wins }}胜，{{ c.tournament.result === 'lost' ? '败退' : c.tournament.result === 'retired' ? '主动退赛' : '已逾会期' }}。</p>
      <p v-if="c.introduced && !championTalk && arenaRival"><strong>{{ arenaRival.name }} · {{ arenaRival.sect }}</strong>「{{ arenaRival.challenge }}」</p>
      <template v-if="edition">
        <h3>第{{ edition.edition }}届诸宗大比</h3>
        <p>第{{ edition.openAt }}月开场，第{{ edition.closeAt }}月散会。每五十年一届；晚到须等下届。</p>
        <p>本届来客：{{ rosterNames }}。</p>
        <p>魁首奖：{{ edition.reward.name }} · 灵石 {{ formatStones(edition.reward.stones) }}、灵草 {{ edition.reward.herbs }}、养神丹 {{ edition.reward.spirit }} 瓶。</p>
        <p v-if="!c.tournament.championEdition">新魁首另开一匣，随机领悟惊潮剑诀、玄岳镇身诀、照隙真经之一。第三合换招破势时可催动。</p>
      </template>

      <p v-if="calendar.registrationError && c.tournament.championEdition === null">{{ calendar.registrationError }}</p>
      <details><summary>会规与退赛代价</summary><p>仅金丹中期及以上参赛，元婴不得参加。每届一次机会；败退伤势+2，主动退赛无伤，均须等下届。三胜夺魁后永久退籍。每轮登台耗一月，战中回合不扣月；须在散会前逐轮登台。两胜即可入境，不必争冠；错过大比仍可参加常设入境考核。</p></details>
    </section>
    <template
      v-if="
        selected === 'arena' && c.location === 'court' && !c.duel && c.wins < 2 && !calendar.active
      "
    >
      <p v-if="arenaRival">{{ arenaRival.sect }} · {{ arenaRival.aim }}</p>
      <p>
        入境考核两胜即可入境，不授正式冠军。考核失利伤势
        +2，半年后可再试；主动撤回不加伤。
      </p>
    </template>
    <div v-if="setback && selected === 'chamber'" class="defeat-review">
      <h3>调息与再战</h3>
      <p v-if="game.injury">伤势 {{ game.injury }} · 养至 1 或以下可再交锋。</p>
      <p v-if="!retryWait">{{ setback.guidance }}</p>
      <InjuryImpact v-if="safe" :game="game" :busy="busy" compact @act="emit('act', $event)" />
      <template v-if="safe && retryWait">
        <button :disabled="busy || !!retryWait.error"
          @click="emit('act', { type: 'conclave', action: { kind: 'wait' } })">
          候至可再登台 · {{ retryWait.months }} 月
        </button>
        <small v-if="retryWait.error">{{ retryWait.error }}</small>
      </template>
      <button
        @click="
          selected = setback.kind === 'vault' ? 'path' : 'arena'
        "
      >
        查看再战条件
      </button>
      <details>
        <summary>本场复盘与备战选项</summary>
        <p>{{ setback.record }}</p>
        <template v-if="c.location === 'court'">
          <button @click="selected = 'gu'">查看守势演练</button>
          <button @click="selected = 'ye'">查看潮阵推演</button>
        </template>
      </details>
    </div>
    <template v-if="safe && selected === 'chamber'">
      <HiddenSite inline :game="game" :busy="busy" @act="emit('act',$event)" />
      <GoldenRetreatPlan v-if="c.stage === 0" :game="game" :busy="busy" goal="goldenMiddle" @act="emit('act', $event)" />
      <MeetingObjective v-else :game="game" :busy="busy" @act="emit('act', $event)" />
    </template>
    <p v-if="selected === 'chamber'">
      灵石 {{ formatStones(game.stones) }} · 灵草 {{ game.herbs }} · 伤势 {{ game.injury }}
    </p>
    <p v-if="selected === 'letter'">
      会谷来信已到古渡。正会之后仍有各宗补试，已有胜绩不作废。
    </p>
    <section v-if="ferryNotice && c.location === 'away' && game.outerSea.location === 'ferry' && ['letter', 'chamber'].includes(selected)" aria-label="古渡大比会讯">
      <p>第{{ ferryNotice.edition }}届正式诸宗大比</p>
      <p>第{{ ferryNotice.openAt }}月开场，最迟第{{ ferryNotice.lastRegistration }}月报名，第{{ ferryNotice.closeAt }}月散会。</p>
    </section>
    <p v-if="selected === 'treasure'">
      定神珠{{
        c.attuned ? `已温养；出战后护体 +${5 * unit}` : "温养后抵御深处识海阵压"
      }}。抱元守神法与旧法招式不叠加；旧功法与研修保留。
    </p>

    <button v-if="safe && selected==='treasure' && c.depth===2 && c.method!=='still' && stillPractice>0"
      :disabled="busy || !!actionError(game,'meditate') || game.age+stillPractice>=game.limit"
      @click="emit('act',{type:'advance',activity:'meditate',months:stillPractice})">
      为守神法凝神 {{stillPractice}} 个月 · 神识至 {{game.sense+stillPractice}}，遇事停下
    </button>
    <FieldLoadout
      v-if="safe && (selected === 'chamber' || selected === 'treasure')"
      :focus="selected === 'treasure' && c.attuned ? 'spiritPearl' : undefined"
      :game="game"
      :busy="busy"
      @act="emit('act', $event)"
    />
    <template v-if="safe && selected === 'chamber'">
      <details class="retreat-plan">
        <summary>安排闭关</summary>
        <CultivationOutlook
          :game="game"
          :busy="busy"
          automatic
          :meeting-plan="false"
          :show-golden-retreat="false"
          @act="emit('act', $event)"
        />
      </details>
      <button
        v-if="game.injury && !setback"
        :disabled="busy || !!actionError(game, 'rest')"
        @click="emit('act', { type: 'advance', activity: 'rest', months: 1 })"
      >
        静养一月
      </button>
      <button
        v-if="active"
        :disabled="busy || !!actionError(game, 'work')"
        @click="emit('act', { type: 'advance', activity: 'work', months: 6 })"
      >
        {{ workName(game.realm) }}半年筹资
      </button>
      <template v-if="active">
        <HerbLot v-model="bundles" :disabled="busy" />
        <button :disabled="busy || game.stones < herbBundle.cost.stones * bundles"
          @click="emit('act', { type: 'supplies', bundles })">
          购置灵草 · 现有 {{ game.herbs }} 株
        </button>
      </template>
      <button
        v-if="!due && game.outerSea.notice !== null && c.stage !== 1"
        :disabled="busy || !!conclaveQuote(game, { kind: 'wait' }).error"
        @click="emit('act', { type: 'conclave', action: { kind: 'wait' } })"
      >
        留居候会 · 最多 {{ Math.floor(conclaveQuote(game, { kind: 'wait' }).months / 12) }} 年
        {{ conclaveQuote(game, { kind: 'wait' }).months % 12 }} 月，消耗同等寿元
      </button>
      <button
        v-if="retryWait && !setback"
        :disabled="busy || !!retryWait.error"
        @click="emit('act', { type: 'conclave', action: { kind: 'wait' } })"
      >
        候至可再登台 · {{ retryWait.months }} 月
      </button>
    </template>

    <SceneResponse v-if="receipt" label="刚才的经过" :text="receipt" />
    <template #notes>
      <details v-if="c.victories.length">
        <summary>道友记下的交锋</summary>
        <p v-for="v in c.victories" :key="v.kind + v.index">
          {{ victoryMemory(v) }}
        </p>
      </details>
      <p v-if="game.outerSea.notice !== null && !due">
        距约定会期还有
        {{ Math.floor((game.outerSea.notice + 600 - game.month) / 12) }} 年
        {{ (game.outerSea.notice + 600 - game.month) % 12 }} 月。
      </p>
      <p v-if="c.introduced && edition">第{{ edition.edition }}届诸宗大比 · 登台修士</p>
      <p v-for="r in c.introduced ? entrants : []" :key="r.name">
        <strong>{{ r.name }} · {{ r.sect }}</strong
        ><br />{{ r.aim }}
      </p>
      <details>
        <summary>凝婴所需与所得用途</summary>
        <p>
          定神珠：{{ c.depth ? "已取得" : "须在归潮外殿争取" }}；{{
            c.attuned ? `已温养；出战后护体 +${5 * unit}` : "温养后才能抵御深处阵压"
          }}。
        </p>
        <p>
          抱元凝神录：{{
            c.depth === 2
              ? "已取得，参悟或转修后可接续金丹后期"
              : "须通过深处照神阵枢"
          }}。
        </p>
        <p>
          化婴丹：{{
            c.depth === 2
              ? "已取得一份主材凝婴灵髓，尚未炼成丹药"
              : "主材可在归潮深处寻找"
          }}。还须离照定性辅药、圆满考验与凝婴筹备，宝物不能代替丹药。
        </p>
      </details>
      <p v-if="c.last">{{ c.last }}</p>
    </template>
  </NarrativeStage>
</template>
<style scoped>
.case-art{height:clamp(123px,23vh,315px);width:auto;display:block;filter:drop-shadow(0 4px 4px #14221e77)}
.case-art.jade{height:clamp(46px,9vh,96px)}
.case-art.partners { display:flex; align-items:end; }
.partners img:first-child { height:76%; width:auto; scale:-1 1; }
.partners img:last-child:not([src*="/peer-realms/"]) { scale:-1 1; }
.partners img:last-child { height:100%; width:auto; }
.case-art:hover{filter:brightness(1.16) drop-shadow(0 0 4px #ffd689)}
.conclave :deep(.battle-inspector) {
  display: none;
}
.conclave :deep(.narrative-inspector:not(.narrative-notes, .conversation-dock)) {
  top: auto;
  bottom: 24px;
  max-height: 48%;
  height: auto;
  width: min(400px, 35%);
  padding: 16px;
}
.conclave.in-combat :deep(.narrative-goal) {
  display: none;
}
@media (min-width: 901px) {
  .conclave.recovering :deep(.narrative-inspector:not(.narrative-notes, .conversation-dock)) {
    max-height: 56%;
    width: min(480px, 40%);
  }
}
@media (max-width: 900px) {
  .conclave :deep(.narrative-inspector:not(.narrative-notes, .conversation-dock)) {
    width: auto;
    max-height: 42%;
  }
}

.scene-choice {
  margin: 12px 0;
}
.route-choices { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; }
.route-choices button { width: 100%; }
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

<style scoped>
.last-exchange { margin: .25em 0; color: #f1d9a8; }
.battle-signal {
  position: absolute;
  z-index: 5;
  right: 9%;
  top: 20%;
  max-width: 260px;
  display: grid;
  gap: 6px;
  padding: 12px 16px;
  border: 1px solid #d8b875;
  background: #142b2bee;
  color: #fff1d3;
  pointer-events: none;
  box-shadow: 0 4px 20px #0006;
}
/* The next tell can wait until the two fighters have finished the current exchange. */
.conclave:has(:deep(.combat-field[data-phase]:not([data-phase="ready"]))) .battle-signal {
  opacity: 0;
}
.battle-signal strong {
  font-size: 18px;
  color: #f2d18e;
}
.battle-signal span {
  font-size: 13px;
  line-height: 1.5;
}
.defeat-review {
  border-left: 3px solid #d8b875;
  padding-left: 12px;
}
.defeat-review button {
  margin: 4px;
}
@media (max-width: 760px) {
  .battle-signal {
    top: 16%;
    right: 3%;
    max-width: 180px;
    padding: 8px;
  }
  .battle-signal strong {
    font-size: 15px;
  }
  .battle-signal span {
    font-size: 12px;
  }
}
</style>

<style scoped>
.battle-medicine {
  display: flex;
  align-items: center;
  gap: 8px;
  color: #efe2bd;
  font-size: 13px;
  margin: 4px 0;
}
.preparation-tradeoffs {
  border-left: 2px solid #bba36b;
  padding-left: 10px;
}
</style>

<style scoped>
@media (min-width:1100px) {
  .side-field :deep(.combat-field) {right:36%;}
  .side-field :deep(.combat-name) { bottom:-9%; }
  .court-duel :deep(.combat-field) { left:9%; right:25%; }
  .court-duel :deep(.combat-player), .court-duel :deep(.combat-enemy) { bottom:36%; height:39%; }
  .court-duel :deep(.combat-bar) { left:66%; }
  .side-field:not(.cheng-duel) :deep(.combat-bar) { max-height:85%; }
  .side-field :deep(.combat-bar) {left:64%;right:2%;bottom:4%;max-height:65%;overflow-y:auto;}
  .side-field :deep(.combat-commands) {grid-template-columns:repeat(2,minmax(0,1fr));}
  .side-field .battle-signal {right:2%;top:4%;width:32%;max-width:none;box-sizing:border-box;}
}
</style>

<style scoped>
@media (min-width:740px) and (max-width:1099px) {
  .cheng-duel :deep(.combat-field) {right:40%;}
  .cheng-duel .battle-signal {right:2%;top:3%;width:37%;max-width:none;padding:6px 9px;box-sizing:border-box;}
  .cheng-duel .battle-signal strong {font-size:15px;}
  .cheng-duel :deep(.combat-bar) {left:61%;right:2%;bottom:3%;max-height:68%;overflow-y:auto;padding:7px 9px;box-sizing:border-box;}
  .cheng-duel :deep(.combat-commands) {grid-template-columns:repeat(2,minmax(0,1fr));}
}
</style>
