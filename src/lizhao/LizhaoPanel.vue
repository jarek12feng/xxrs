<script setup lang="ts">
import { usePeerArt } from "../presentation/use-peer-art";
const outfit = usePeerArt();
import { lizhaoLandscapes } from "../presentation/realm-landscapes";
import { rivalCast, readWarning, lizhaoMovesByFoe, type Move, type CombatArt } from "../combat";
import RivalCast from "../scene2d/combat/RivalCast.vue";
import { lotusActive, lotusSituation, lotusSpeech } from "./lotus";
import { suAttire } from "../presentation/su-attire";
import LotusBloom from "./LotusBloom.vue";
import FieldLoadout from "../equipment/FieldLoadout.vue";
import { pendingImprint } from "../combat/game";
import RivalFrames from "../scene2d/combat/RivalFrames.vue";
import HeroFrames from "../scene2d/combat/HeroFrames.vue";
import { rivalStance } from "../scene2d/combat/rival-poses";
import { ferryLandscape } from "../world-revisits/landscapes";
import PilotScene from "./aman/PilotScene.vue";
import { pilotArt, pilotHere } from "./aman/pilot";
import { allocationReply, lineRule } from "./aman/story";
import SnowScene from "../conclave/shadow-trail/SnowScene.vue";
import { atMedicineBoat } from "../conclave/shadow-trail/record";
import { lizhaoDialogue, hanDialogue, pursuitAftermath } from "./dialogue";
import { lizhaoSetbackFeedback } from './setback-feedback';
import ManualFlight from "../scene2d/combat/ManualFlight.vue";
import TechniqueTrace from "../scene2d/combat/TechniqueTrace.vue";
import { heroCast } from "../scene2d/combat/hero-forms";
import { useCombatPresentation } from "../scene2d/combat/use-combat-presentation";
import { provideBattleTempo } from "../scene2d/combat/battle-tempo";
import { autoBattleContext } from "../scene2d/combat/auto-battle";
import { hanCurrent } from "./han-current";
import { artImplement } from "../scene2d/combat/artifact-effects";
import EquipmentCast from "../scene2d/combat/EquipmentCast.vue";
import BossTell from "../scene2d/combat/BossTell.vue";
import FinishingBlow from "../scene2d/combat/FinishingBlow.vue";
import { battleImplement, battleImplementImage } from "../scene2d/combat/battle-implement";
import { useBattleSettlement } from "../scene2d/combat/battle-settlement";
import type { CombatSnapshot } from "../scene2d/combat/sequence";
import { useActorPlayback } from "../presentation/actor-action/use-actor-playback";
import { opponentFlip } from "../scene2d/combat/facing";
import { injuryCost, mortalCombatRisk } from "../mortality";
import { formatStones } from "../economy";
import {revisitView} from "../world-revisits/projection";
import RevisitPanel from "../world-revisits/RevisitPanel.vue";
import AssayPanel from "./AssayPanel.vue";
import TideArray from "./TideArray.vue";
import FurnaceCurrent from "./FurnaceCurrent.vue";
import ArtifactScene from "../artifact-growth/ArtifactScene.vue";

import { computed, onBeforeUnmount, ref, shallowRef, watch } from "vue";
import type { State, Intent } from "../core";
import NarrativeStage from "../scene2d/NarrativeStage.vue";
import CombatBar, { type CombatOption } from "../scene2d/combat/CombatBar.vue";
import { splitExchangeReport } from "../scene2d/combat/exchange-report";
import { characterArt, characterFlip, heroArt } from "../presentation/art";
import { foundationPower } from "../foundation-journey/combat";
import { lizhaoAllocationResult, lizhaoOptions } from "./view";
import {
  lizhaoGoal,
  lizhaoQuote,
  lizhaoFoe,
  lizhaoTell,
  type LizhaoAction,
} from "./rules";
import { lizhaoMoves } from "./state";
import { poolTactics } from "./pool-tactic";
import { hanEscapeWindow, lizhaoArts, lizhaoRound, lizhaoWindow, type LizhaoEncounter } from "./combat";
const props = defineProps<{ game: State; busy: boolean }>();
const artifactOpen = ref(!!props.game.itemGrowth.golden.duel);
const emit = defineEmits<{ act: [intent: Intent]; finishing: [active: boolean] }>();
const l = computed(() => props.game.lizhao),
  selected = ref("");
const exchangeReport = computed(() => l.value.duel?.turn
  ? splitExchangeReport(l.value.last, "削去气势 ")
  : null);
type Close = {
  snapshot: CombatSnapshot;
  kind: LizhaoEncounter;
  location: State["lizhao"]["location"];
  tideWindow: ReturnType<typeof lizhaoWindow>;
};
const { holding } = useBattleSettlement("story");
const retained = shallowRef<Close | null>(null);
const terminal = useActorPlayback<Close>();
const finishing = computed(() => !!terminal.frame.value);
const shown = computed(() => terminal.frame.value ?? (holding.value ? retained.value : null));
const held = computed(() => !!shown.value);
watch(finishing, active => emit("finishing", active));
watch(holding, active => { if (!active) retained.value = null; });
onBeforeUnmount(() => emit("finishing", false));
const visibleLocation = computed(() => shown.value?.location ?? l.value.location);
const visibleOpponent = computed(() => shown.value?.kind ?? l.value.duel?.kind);
const discerned = ref(false);
const toxinChange = ref(0);
const allocationResult = ref<ReturnType<typeof lizhaoAllocationResult>>();
const lastTechnique = ref<string>();
const lastArt = ref<CombatArt>();
let submitted: { state: State; move: Move; art?: CombatArt } | undefined;
const hanAnswered = ref<boolean>();
function battleSnapshot(game: State): CombatSnapshot | null {
  const duel = game.lizhao.duel;
  if (!duel) return null;
  const foe = lizhaoFoe(duel.kind);
  const han = hanCurrent(game);
  return {
    technique: lastTechnique.value,
    id: `lizhao-${duel.kind}`, turn: duel.turn, player: duel.hp, enemy: duel.enemy,
    rival:rivalCast(duel,foe.name,duel.maxEnemy??foe.hp),
    enemyName: foe.name, tell: lizhaoWindow(game)?.tide ?? han?.tell ?? foe.pattern[duel.turn % foe.pattern.length], effect: duel.effect,
    desperate: han?.desperate, answered: han ? hanAnswered.value : undefined,
  };
}
watch(() => props.game, (after, before) => {
  allocationResult.value = lizhaoAllocationResult(before, after);
  if (allocationResult.value) selected.value = "";
  const request = submitted;
  submitted = undefined;
  terminal.stop();
  retained.value = null;
  const previous = before.lizhao.duel;
  const round = request?.state === before ? lizhaoRound(before, request.move, request.art) : null;
  hanAnswered.value = previous?.kind === "han" && round
    ? round.exchange.correct && request?.move === hanCurrent(before)?.tell
    : undefined;
  lastTechnique.value = round?.exchange.imprintName;
  lastArt.value = round ? request?.art : undefined;
  discerned.value = request?.move === "discern" && !!round?.exchange.correct;
  const current = after.lizhao.duel;
  toxinChange.value = previous && previous.kind !== "han" && round &&
    (!current || (current.kind === previous.kind && current.turn === previous.turn + 1))
    ? (current?.toxin ?? round.exchange.toxin) - previous.toxin : 0;
  if (!previous || after.lizhao.duel) return;
  const snapshot = battleSnapshot(before)!;
  const close = { snapshot, kind: previous.kind, location: before.lizhao.location, tideWindow: lizhaoWindow(before) };
  retained.value = close;
  if (request?.state !== before) return;
  const { move } = request;
  if (!round) return;
  const { turn, hp, enemy } = round.battle;
  const ending = { ...close, snapshot: { ...snapshot, technique:lastTechnique.value, turn, player: hp, enemy, effect: move } };
  retained.value = ending;
  if (tempo.rate.value) terminal.play([{ value: ending, durationMs: 960 / tempo.rate.value }]);
});
const rows = computed(() => lizhaoOptions(props.game));
const setback = computed(() => lizhaoSetbackFeedback(props.game));
const harborOutcome = computed(() => l.value.location === 'harbor' ? pursuitAftermath(l.value) : undefined);
const title = computed(
  () =>
    ({
      away: "外海古渡",
      harbor: "离照港",
      outer: "离照外层 · 分潮石道",
      inner: "离照内层 · 定性药池",
      chamber: "离照旧丹室",
      bay: "伏潮湾",
    })[visibleLocation.value],
);
const image = computed(
  () =>
    ({
      away: ferryLandscape(props.game),
      ...lizhaoLandscapes,
    })[visibleLocation.value],
);
const exitPaths = {
  harbor: { label: "外海古渡航路", detail: "船头朝着外海古渡。可先看航程，再解缆。" },
  outer: { label: "分潮石道 · 回离照港", detail: "石道尽头，离照港的药船还系在岸边。" },
  inner: { label: "药池退路 · 回离照港", detail: "池边石阶通回离照港。外层的禁阵已经破开。" },
};
const exitPath = computed(() => {
  const place = l.value.location;
  return place === "harbor" || place === "outer" || place === "inner" ? exitPaths[place] : undefined;
});
const points = computed(() => {
  const positions: Record<string, [number, number]> =
    l.value.location === "chamber"
      ? { furnace: [70, 36], exit: [15, 35] }
      : l.value.location === "bay"
        ? { opponent: [58, 66], exit: [12, 43] }
        : l.value.location === "harbor"
          ? {
              friends: [48, 57],
              supplies: [21, 73],
              path: [60, 49],
              exit: [14, 43],
            }
          : l.value.location === "inner"
            ? { path: [53, 48], furnace: [67, 49], exit: [15, 65] }
            : { path: [58, 46], exit: [15, 70] };
  return [
    { id: "friends", kind: "person" as const, label: "药船修士", actor: "/art/scene-people/lizhao-apothecary-v1.webp", foot: {x:48,y:81}, speechTurns: setback.value?.speech ?? lizhaoDialogue(l.value,props.game), x: 46, y: 70 },
    { id: "supplies", label: "药囊与静养处", labelOnly: true, x: 26, y: 67 },
    { id: "path", label: "前方道路", labelOnly: l.value.location === 'harbor', x: 58, y: 46 },
    { id: "furnace", label: "分药槽与旧丹炉", x: 64, y: 55 },
    { id: "opponent", kind: "person" as const, actorControl: true, speaker: "韩砺舟", label: "韩砺舟 · 人族修士", speechTurns: hanDialogue(l.value), x: 64, y: 69 },
    { id: "exit", label: exitPath.value?.label ?? "归港航路", x: 12, y: 76 },
  ].map((p) => ({
    ...p,
    x: positions[p.id]?.[0] ?? p.x,
    y: positions[p.id]?.[1] ?? p.y,
  }));
});
const tempo = provideBattleTempo();
const field = computed(() => artifactOpen.value || props.game.itemGrowth.golden.duel
  ? null : shown.value?.snapshot ?? battleSnapshot(props.game));
const combat = useCombatPresentation(() => field.value && ({
  ...field.value, playerCast: heroCast(field.value.effect, lastArt.value, props.game),
}), undefined, undefined, tempo);
const beat = combat.beat;
const winningMove = computed(() => {
  const b = beat.value;
  if (!b || !impact.value || !b.enemyLost || b.snapshot.enemy !== 0 ||
      b.snapshot.player <= 0 || props.game.status !== "alive") return;
  const move = b.snapshot.effect;
  if (move === "strike" || move === "discern" || move === "guard") return move;
});
const autoBattle = computed(() => {
  const duel = l.value.duel;
  if (!duel) return;
  const auto = autoBattleContext(props.game, "lizhao-" + duel.kind, duel.effect, field.value?.tell === "guard");
  if (!auto) return;
  return {
    ...auto,
    mortal: duel.tactic === "spring" ? "气势耗尽即陨落，毒满由母株送回，伤势 +2。"
      : duel.kind === "inner" ? "积毒满百或气势耗尽即陨落。"
      : duel.kind === "han" ? "与韩砺舟交手，气势耗尽即陨落。" : undefined,
    pauseReason: hanEscapeWindow(props.game) ? "外礁已露，亲自决定带药离湾或继续争契。" : undefined,
  };
});
const impact = computed(() => {
  const beat = combat.beat.value;
  if (!beat || (beat.phase !== "impact" && beat.phase !== "return")) return;
  return {
    enemy: beat.enemyLost,
    self: beat.snapshot.player - beat.previousPlayer,
    duration: beat.impactMs + "ms",
  };
});
const combatEffect = computed(() => {
  const beat = combat.beat.value;
  return beat?.phase === "strike" || beat?.phase === "impact" ? beat.snapshot.effect : "";
});
const tideWindow = computed(() => shown.value?.tideWindow ?? lizhaoWindow(props.game));
const current = computed(() => tideWindow.value?.current);
const implement = computed(() => {
  const effect = combat.beat.value?.snapshot.effect;
  if (lastArt.value && lastArt.value !== "swordRush") return artImplement(lastArt.value);
  if (effect === "strike" || effect === "guard" || effect === "discern")
    return battleImplement(props.game, effect, discerned.value);
});
const awaitingDecision = computed(() => !held.value && l.value.location === 'bay' && l.value.pursuit === 'defeated');
const decidingPursuit = computed(() => awaitingDecision.value && selected.value === 'opponent');
const foeArt = computed(() =>
  visibleOpponent.value === "han" || visibleLocation.value === "bay"
    ? "/art/review-fixes/han-lizhou.webp"
    : "/art/bestiary/furnace.webp",
);
const revisit = computed(()=>l.value.location==='harbor' ? revisitView(props.game,'lizhao') : null);
const apothecaryPresent = computed(() => l.value.location === 'harbor' || (l.value.location === 'chamber' && l.value.recipeVerified));
const waiting = computed(() => l.value.pilot && l.value.recipeVerified && l.value.allocation==="none" && l.value.location==="chamber");
const lotus = computed(() => l.value.location === "inner" && !visibleOpponent.value ? l.value.lotus : undefined);
const bloom = computed(() => !lotus.value ? [] : [{
  id: "lotus", label: lotus.value.su ? "苏婉宁 · 还神莲" : "还神莲", x: 36.6, y: 79,
  ...(lotus.value.su ? {
    kind: "person" as const, actor: outfit("苏婉宁", "brush") ?? suAttire.tide, foot: { x: 54, y: 81 },
    speaker: "苏婉宁", nearbySpeech: true, speech: lotusSpeech(props.game),
  } : {}),
}]);
const hotspots = computed(() =>
  visibleOpponent.value
    ? []
    : [...bloom.value, ...points.value.filter((p) => (p.id === 'friends' && apothecaryPresent.value) || (p.id === 'furnace' && l.value.location === 'chamber') || rows.value.some((r) => r.object === p.id)), ...(waiting.value ? [{
      id:"waiting", kind:"person" as const, actor:pilotArt, label:"阿满",foot:{x:82,y:80},x:82,y:64,
      speechTurns:["我在这儿等就好。上回替贺叔取药，他隔着门，愣说不认得我。", "这回我带了笔。药他不收，就请他写张退帖。"]
    }] : []), ...(pilotHere(props.game)?[{id:"pilot",label:l.value.pilot?"阿满 · 已系缆":"红缆边的阿满",x:71,y:63}]:[]), ...(atMedicineBoat(props.game)?[{id:"snow-case",label:"药船边的阮芷",x:75,y:69}]:[]), ...(revisit.value?[{id:'revisit',label:revisit.value.title,x:55,y:66}]:[])],
);
const visible = computed(() =>
  rows.value.filter((r) => r.object === selected.value),
);
const allocating = computed(() => visible.value.some(row => row.action.kind === "allocate"));
const planningPursuit = computed(() => l.value.location === 'harbor' && l.value.pursuit === 'warned' && selected.value === 'friends');
const planningApproach = computed(() =>
  l.value.location === "harbor" && l.value.route === "none" && selected.value === "friends",
);
const atFurnace = computed(() => l.value.location === "chamber" && selected.value === "furnace");
const furnaceResult = computed(() => atFurnace.value && l.value.assay.phase !== "idle" ? l.value.last : "");
const actionGroups = computed(() => {
  if (!atFurnace.value || l.value.assay.phase === "idle" || l.value.recipeVerified)
    return [{ label: "", rows: visible.value }];
  const groups: { label: string; rows: typeof visible.value }[] = [
    { label: "", rows: [] },
    { label: "调炉、滤潮或放弃试液", rows: [] },
  ];
  for (const row of visible.value) {
    const action = row.action;
    const mainMove = action.kind === "assay" && ["drain", "divide", "bind"].includes(action.move);
    groups[mainMove ? 0 : 1]!.rows.push(row);
  }
  return groups;
});
watch(
  () => l.value.location,
  () => (selected.value = ""),
);
watch(
  () => rows.value.map((r) => r.object).join(","),
  () => {
    const sceneObject = selected.value === 'lotus' && lotus.value ||
      selected.value === 'waiting' && waiting.value ||
      selected.value === 'pilot' && pilotHere(props.game) ||
      selected.value === 'friends' && apothecaryPresent.value ||
      selected.value === 'furnace' && l.value.location === 'chamber';
    if (!(selected.value==='snow-case' && atMedicineBoat(props.game)) && selected.value !== 'revisit' && !sceneObject && !rows.value.some(r => r.object === selected.value))
      selected.value = "";
  },
);
function send(action: LizhaoAction) {
  if (props.busy || held.value || lizhaoQuote(props.game, action).error) return;
  submitted = action.kind === "move" ? { state: props.game, move: action.move, art: action.art } : undefined;
  emit("act", { type: "lizhao", action });
}
const backwash = computed(() => hanCurrent(props.game)?.turns);
const arts = computed(() => lizhaoArts(props.game));
const combatOptions = computed(() => {
  function option(move: Move, art?: ReturnType<typeof lizhaoArts>[number]): CombatOption {
    const duel = l.value.duel;
    const round = lizhaoRound(props.game, move, art?.id);
    const p = round?.exchange;
    const han = duel?.kind === 'han';
    const imprint = round && art && pendingImprint(props.game,duel,move,art.id);
    const lead = imprint ? "破招可接" + imprint + " · " : "";
    return {
      id: art?.id ?? move,
      category: art ? "art" : undefined,
      brief: art ? lead + (p?.herbs ? `耗草 ${p.herbs} · ` : "") + art.hint.replace(/耗草1，?/, "").split(/[，；。]/).slice(0,2).join("，") : undefined,
      forecast: round ? { ...round, outcome: round.exchange.toxin >= 100 || round.battle.hp <= 0 ? "loss" : round.outcome } : undefined,
      label: art?.name ?? lizhaoMovesByFoe[han ? 'han' : 'pool'][move],
      detail: art ? art.error || lead + art.hint : p?.herbs ? `耗草 ${p.herbs}` : "",
      preview: p && han
        ? (p.herbs ? `耗草 ${p.herbs} · ` : "") + hanTrade[move]
        : p && tideWindow.value?.tactic === "breath" && move === "discern"
        ? `留蟾取药、演示药理 · 承伤 ${p.incoming} · 积毒 ${p.toxin}`
        : p && tideWindow.value?.tactic === "spring" && move === "guard"
        ? `母株护体 · 回气 ${p.healing} · 排尽潮毒`
        : p && current.value && !art
        ? `${furnaceTrade[move]} · 积毒 ${p.toxin}${p.herbs ? ' · 耗草 ' + p.herbs : ''}`
        : p
        ? `伤害 ${p.damage} / 承伤 ${p.incoming}${p.healing ? ` / 回气 ${p.healing}` : ''} / 积毒 ${p.toxin}${p.herbs ? ' / 耗草 ' + p.herbs : ''}`
        : "",
      warning: (duel?.kind === "outer" && round && round.exchange.toxin >= 100
        ? "潮毒满百，伤退回港，伤势 +2，须排毒三个月"
        : !art && move === tideWindow.value?.mirror?.blocked ? "石瓣封招，潮毒倒灌"
        : duel?.tactic === "spring" && round && round.battle.hp > 0 && round.exchange.toxin >= 100
        ? "母株送你伤退回港，伤势 +2，须排毒"
        : duel && duel.kind !== 'outer' && round ? mortalCombatRisk(round, {
        toxin: round.exchange.toxin >= 100,
        timeout: `十八合未决，将伤退（${injuryCost(props.game.injury, 2)}），须回港调息`,
      }) : '') || (duel?.kind==='inner' ? readWarning(duel,move,art) : ''),
      disabled: !!lizhaoQuote(props.game, { kind: "move", move, art: art?.id }).error,
    };
  }
  const commands = lizhaoMoves.map(move => option(move));
  commands.push(...arts.value.map(art => option(art.move, art)));
  if (hanEscapeWindow(props.game)) {
    commands.push({
      id: "escape-shoal",
      label: "踏外礁，带药离湾",
      detail: "本合即可脱身，保住药材并结束追索。雇契留在他手里，回港补药仍加价。",
      warning: "",
      disabled: !!lizhaoQuote(props.game, { kind: "withdraw", route: "shoal" }).error,
    });
  }
  return commands;
});
const hanTrade = {
  strike: "追上外礁能抢得先手，连追须防浪头折返",
  guard: "守住落脚处，换位时容易丢掉他的踪迹",
  discern: "水面映得出他的脚步，暗流却藏在脚下",
};
const furnaceTrade = {
  guard: "可卸去前爪的冲劲，袖口仍会沾上黑沫",
  strike: "阵枢露出时劲力可入炉，闭合时当心反震",
  discern: "排出的潮毒随水走，药路能留一合",
};
function move(id: string) {
  if (id === "escape-shoal") {
    send({ kind: "withdraw", route: "shoal" });
    return;
  }
  const art = arts.value.find(v => v.id === id);
  if (art) return send({ kind: "move", move: art.move, art: art.id });
  const m = lizhaoMoves.find((v) => v === id);
  if (m) send({ kind: "move", move: m });
}
const hero = computed(() =>
  characterArt(
    heroArt(props.game),
    combat.pose.value,
  ),
);
</script>
<template>
  <ArtifactScene v-if="artifactOpen || game.itemGrowth.golden.duel" :game="game" :busy="busy" @act="emit('act',$event)" @close="artifactOpen=false" @finishing="emit('finishing', $event)"/>
  <PilotScene v-else-if="selected==='pilot' && pilotHere(game)" :game="game" :busy="busy" @send="send" @close="selected=''"/>
  <SnowScene v-else-if="selected==='snow-case' && atMedicineBoat(game)" :game="game" :busy="busy" @act="emit('act',$event)" @close="selected=''"/>
  <NarrativeStage v-else
    class="lizhao-stage"
    :style="beat ? { '--beat-time': beat.phaseMs+'ms', '--impact-time': beat.impactMs+'ms', '--duel-scale': beat.scale } : undefined"
    :class="{ 'pool-terrace':visibleLocation==='inner', 'outer-battle': visibleOpponent === 'outer', 'pool-battle': visibleOpponent === 'inner', 'furnace-inspection': atFurnace, 'pursuit-decision': decidingPursuit, 'allocation-decision': allocating, 'exit-inspection': selected === 'exit' && exitPath, 'lotus-decision': selected === 'lotus' }"
    compact-inspector
    :image="image"
    :title="title"
    :goal="held ? '' : lizhaoGoal(game)"
    :stage-key="`lizhao-${visibleLocation}`"
    :inspector-key="selected === 'lotus' ? lotus?.phase : undefined"
    :hotspots="hotspots"
    :active="selected"
    :battle="!!visibleOpponent"
    :battle-inspector="false"
    @select="selected = $event"
    @close="selected = ''"
  >
    <template #prop-lotus>
      <LotusBloom v-if="lotus" :phase="lotus.phase" />
    </template>
    <template #prop-pilot>
      <img class="prop-art ruan-art" :src="pilotArt" alt=""/>
    </template>
    <template #prop-snow-case>
      <img class="prop-art ruan-art" :src="outfit('阮芷') ?? '/art/shadow-trail/ruan-zhi.webp'" alt=""/>
    </template>
    <template #world="{ choose }">
      <button v-if="lotus?.su" class="lotus-bank" aria-label="池边的还神莲" @click="choose('lotus')">
        <LotusBloom :phase="lotus.phase" />
      </button>
      <TideArray
        v-if="visibleOpponent === 'outer' && tideWindow"
        :tide="tideWindow.tide"
        :opening="tideWindow.opening"
        :cast="combatEffect"
        :hit="combat.beat.value?.phase === 'impact' && combat.beat.value.enemyLost > 0"
      />
      <div class="lizhao-hero" :class="{ hit: impact && impact.self < 0 }">
        <img decoding="sync" :src="hero" :style="{ transform: `scaleX(${characterFlip(heroArt(game), combat.pose.value, 1)})` }" :alt="game.name" />
        <TechniqueTrace v-if="beat?.snapshot.playerCast" side="player" :cast="beat.snapshot.playerCast" :phase="beat.phase" :key="beat.snapshot.turn" />
        <HeroFrames v-if="field" :actor="heroArt(game)" :beat="beat" :art="lastArt" :loadout="game" />
      </div>
      <figure
        v-if="(visibleOpponent && visibleOpponent !== 'outer') || visibleLocation === 'bay'"
        class="lizhao-enemy duelist"
        :class="{ surrendered: awaitingDecision, advancing: combat.beat.value?.phase === 'strike', hit: impact?.enemy }"
      >
        <img
          :src="foeArt"
          :style="{ transform: `scaleX(${opponentFlip(foeArt)})` }"
          :alt="visibleOpponent ? lizhaoFoe(visibleOpponent).name : awaitingDecision ? '韩砺舟停手，站在礁边' : '韩砺舟持刀守在礁前'"
        />
        <TechniqueTrace v-if="beat?.incomingCast" side="enemy" :cast="beat.incomingCast" :phase="beat.phase" :key="beat.snapshot.turn" />
        <RivalFrames v-if="visibleOpponent === 'han'" name="韩砺舟" :phase="beat?.phase"
          :duration="beat?.phaseMs" :turn="field?.turn" :stance="rivalStance(field, beat)" />
        <button v-if="!visibleOpponent && hotspots.some(p => p.id === 'opponent')"
          type="button" class="han-person" data-hotspot="opponent" aria-label="韩砺舟 · 人族修士"
          :aria-pressed="selected === 'opponent'" @click="choose('opponent')"></button>
        <figcaption v-if="!l.duel && (visibleOpponent !== 'inner' || finishing)">
          {{ visibleOpponent ? lizhaoFoe(visibleOpponent).name : awaitingDecision ? "韩砺舟 · 已停手" : "韩砺舟" }}
        </figcaption>
      </figure>
      <ManualFlight v-if="beat" :beat="beat" :healing="Math.max(0,impact?.self ?? 0)" />
      <svg v-if="backwash && !beat && !held" class="han-wave" viewBox="0 0 420 95" aria-hidden="true">
        <path d="M418 18 Q360 95 207 59 T2 65 M358 53 Q299 93 153 57 T16 73" />
        <path d="M401 21 Q356 83 185 52 Q41 21 46 62 Q50 78 88 69" />
        <path d="M366 61 Q317 78 247 68 T56 48 M305 47 Q241 56 177 38 T78 39" />
      </svg>
      <RivalCast v-if="beat?.incomingRival"
        :key="beat.snapshot.turn" :intent="beat.incomingRival" :beat="beat" :basic="false" :close="false" />
      <FurnaceCurrent v-if="current && !beat && !held" :current="current" />
      <template v-if="visibleOpponent === 'han' || visibleOpponent === 'inner'">
        <BossTell v-if="!held || beat" :snapshot="field" :beat="beat" />
        <FinishingBlow v-if="winningMove" :beat="beat" :move="winningMove" />
      </template>
      <div
        v-if="combatEffect && !implement && visibleOpponent !== 'outer'"
        :key="`effect-${combat.beat.value?.snapshot.turn}`"
        class="lizhao-exchange"
        :class="combatEffect"
        aria-hidden="true"
      ></div>
      <EquipmentCast
        v-if="implement && combat.beat.value"
        class="lizhao-implement"
        :tool="implement"
        :image="battleImplementImage(implement, game)"
        :phase="combat.beat.value.phase"
        ordinary
      />
      <template v-if="impact">
        <strong v-if="impact.enemy" class="impact-readout foe" aria-hidden="true"
          :style="{ animationDuration: impact.duration }">−{{ impact.enemy }}</strong>
        <strong v-if="impact.self || toxinChange" class="impact-readout self" aria-hidden="true"
          :style="{ animationDuration: impact.duration }">
          <span v-if="impact.self" :class="{ restored: impact.self > 0 }">{{ impact.self > 0 ? '+' : '−' }}{{ Math.abs(impact.self) }}</span>
          <small v-if="toxinChange" :class="{ restored: toxinChange < 0 }">{{ toxinChange > 0 ? '积毒 +' : '排毒 ' }}{{ Math.abs(toxinChange) }}</small>
        </strong>
      </template>
      <figure v-if="!held && harborOutcome" class="harbor-outcome">
        <img :src="harborOutcome.prop" alt="" />
        <figcaption>{{ harborOutcome.marker }}</figcaption>
      </figure>
      <span v-if="!held && l.outerCleared && l.location === 'outer'" class="settled-cue"
        >分潮石道已开</span
      >
      <span v-if="!held && l.cleared && l.location === 'inner' && !lotusActive(lotus) && selected !== 'lotus'" class="settled-cue"
        >药株已封瓶 · 旧丹室可通行</span
      >
      <span
        v-if="l.recipeVerified && l.location === 'chamber' && !allocating"
        class="settled-cue"
        >分潮、定性药理已验证</span
      >
      <CombatBar :battle="l.duel ?? undefined"
        v-if="l.duel"
        :auto-battle="autoBattle"
        :turn="l.duel.turn"
        :player="l.duel.hp"
        :player-max="
          foundationPower(game).hp + (l.route === 'cooperate' ? 16 : 0)
        "
        :enemy="l.duel.enemy"
        :enemy-max="lizhaoFoe(l.duel.kind).hp"
        :enemy-name="lizhaoFoe(l.duel.kind).name"
        :objective="l.duel.kind === 'han' ? undefined : '积毒 ' + l.duel.toxin + ' / 100'"
        :tell="lizhaoTell(game)"
        :options="combatOptions"
        :busy="busy"
        :retreat-label="l.duel.kind === 'han' ? '暂撤回港口 · 追索未了 · 不耗年月、不加伤' : '撤回港口 · 不耗年月、不加伤'"
        :retreat-disabled="!!lizhaoQuote(game, { kind: 'withdraw' }).error"
        :last-exchange="exchangeReport?.rest"
        :help="l.duel.kind === 'han' ? '韩砺舟借浪换位时辨清外礁，可以带药脱身。取得雇契须赢下交锋。' : current ? '潮毒浓时，留意袖口与炉轮之间的黑沫。前爪压来，池水能卸去冲劲。炉轮向内抽水，毒息也能倒灌进去。' : '辨影排毒并留下一合药路。守势可等潮退后反击；阵枢露出时，反击能打入内层。'"
        @move="move"
        @retreat="send({ kind: 'withdraw' })"
      >
        <template #result><p v-if="exchangeReport?.lead" class="lizhao-contact" role="status">{{ exchangeReport.lead }}</p></template>
        <template #preparation>
          <p class="combat-risk-summary" v-if="l.duel.kind === 'han'">限十八合，气势耗尽即陨落。暂撤时主药、辅药保留，取契须胜过韩砺舟。</p>
          <p class="combat-risk-summary" v-else-if="l.duel.tactic">限十八合。{{ poolTactics[l.duel.tactic].hint }}</p>
          <p class="combat-risk-summary" v-else-if="l.duel.kind === 'inner'">限十八合，毒满或气势耗尽即陨落。撤回后外层通路与行装保留。</p>
          <p class="combat-risk-summary" v-else>外层败退伤势 +2，材料与已开道路保留。</p>
        </template>
      </CombatBar>
    </template>
    <template v-if="selected !== 'lotus' && (selected !== 'exit' || !exitPath)" #status
      ><div v-if="allocationResult && !selected" class="allocation-result" role="status" aria-label="分药结果">
        <p>{{ allocationResult.text }}{{ allocationReply(game) }}</p>
        <p v-if="allocationResult.recoil">{{ allocationResult.recoil }}</p>
      </div><small v-if="!allocating && !planningPursuit && !decidingPursuit"
        >定性辅药 {{ l.reagent }} 份 ·
        {{ l.recipeVerified ? "丹方已验证" : "丹方待验证" }}</small
      ></template
    >
    <template #notes
      ><p>
        药池里的定性辅药能稳住凝婴灵髓，合炼化婴丹。验过药理后，可在港口轮取辅药。每回都要等潮，备好工钱和排毒药。
      </p></template
    >
    <p v-if="l.duel">{{ l.last }}</p>
    <template v-else-if="!held"
      >
      <section v-if="selected === 'lotus' && lotus" :key="lotus.phase" class="lotus-exchange" aria-live="polite">
        <strong>{{ lotus.phase === 'pool' ? '一莲两途' : lotusActive(lotus) ? '离照 · 黑水争莲' : '莲心归处' }}</strong>
        <p v-if="lotusActive(lotus) && lotus.phase !== 'pool'">{{ l.last }}</p>
        <p>{{ lotusSituation(game) }}</p>
        <small v-if="lotusActive(lotus)">辅药 {{ l.reagent }} 份 · 此刻出手不耗年月，失手可在验方后另订。</small>
      </section>
      <aside v-if="setback && l.location==='harbor' && (selected==='friends'||selected==='supplies')" aria-label="离照返港恢复" class="setback-note"><strong>{{setback.title}}</strong><p>{{setback.detail}}</p></aside>
      <RevisitPanel v-if="l.location==='harbor' && selected==='revisit'" :game="game" site="lizhao" :busy="busy" @act="emit('act',$event)"/>
      <p v-if="selected==='waiting'">阿满膝上摊着一张白纸，纸角压着药签。一支笔搁在右手边。</p>
      <p v-if="selected==='path' && l.pilot && !l.cleared">阿满牵缆 · 药池{{lineRule(l.pilot)}}</p>
      <FieldLoadout v-if="selected === 'path' || (selected === 'opponent' && !decidingPursuit) || (l.location === 'harbor' && selected === 'supplies')"
        :game="game" :busy="busy" @act="emit('act', $event)" />
      <AssayPanel v-if="atFurnace" :assay="l.assay" :verified="l.recipeVerified" :result="furnaceResult" />
      <p v-if="selected === 'exit' && exitPath">{{ exitPath.detail }}</p>
      <component v-for="group in actionGroups" :key="group.label" :is="group.label ? 'details' : 'div'">
        <summary v-if="group.label">{{ group.label }}</summary>
        <div class="lizhao-choice-list" :class="{ 'compact-choices': selected === 'lotus' || atFurnace || planningApproach || allocating || planningPursuit || decidingPursuit, 'allocation-choices': allocating, 'pursuit-choices': planningPursuit }">
          <div v-for="row in group.rows" :key="row.id" class="lizhao-choice">
            <button :disabled="busy || !row.available" @click="send(row.action)">{{ row.label.split(" · ")[0] }}</button>
            <small v-if="row.label.includes(' · ')" class="action-detail">{{ row.label.split(' · ').slice(1).join(' · ') }}</small>
            <small v-if="(selected !== 'lotus' || row.months || row.quote.herbs || row.quote.stones) && row.action.kind !== 'allocate' && (!decidingPursuit || row.quote.stones)" class="action-cost">{{ [row.months ? `${row.months}月` : '不耗年月', row.quote.stones ? `灵石 ${formatStones(row.quote.stones)}` : '', row.quote.herbs ? `灵草 ${row.quote.herbs}` : ''].filter(Boolean).join(' · ') }}</small>
            <p v-if="row.error">{{ row.error }}</p>
          </div>
        </div>
      </component>
      <small v-if="allocating">{{l.pilot && (!game.conclave.rival?.answer || ['boundary','witness'].includes(game.conclave.rival.answer))?'留药并立界，初雷可护体或辨势。':'分药不耗年月。'}}</small>
      <button v-if="l.location==='harbor' && !planningPursuit && (selected==='friends'||selected==='supplies')" @click="artifactOpen=true">旧器谱与器室侧路 · 法宝温养</button>
      <details v-if="l.last && !furnaceResult && !allocating && !decidingPursuit" class="past-response"><summary>回看刚才的经过</summary><p>{{ l.last }}</p></details></template
    >
  </NarrativeStage>
</template>
<style scoped>
/* Anchor cover cropping to the pool itself, including when the inspector opens. */
.pool-terrace {--landscape-position:36.6% 79%}
.lotus-bank { position:absolute; left:36.6%; top:79%; transform:translate(-50%,-78%); width:8%; display:flex;justify-content:center; padding:0; background:none; border:none; cursor:pointer; pointer-events:auto; }
.lizhao-stage :deep(.scene-actor[data-hotspot="friends"]) {
  width: 18%;
  height: 43%;
}
.lizhao-stage :deep(.scene-actor[data-hotspot="lotus"]) { height:43%; width:18%; grid-template-rows:100%; }
/* In split view cover scales the painted rim with the field height, not its width. */
.pool-terrace:not(.in-combat) :deep(.world-figures) { container: lotus-ground / size; }
.lizhao-stage.pool-terrace:not(.in-combat) .lizhao-hero {
  left:clamp(1%,calc(27.1% - 30cqh),10%); bottom:19%;
}
.pool-terrace :deep(.scene-actor[data-hotspot="lotus"]) {
  margin-left:clamp(0px,calc(30cqh - 17.4%),26%);
}
.lizhao-stage :deep(.scene-actor[data-hotspot="lotus"] .hotspot-actor) { width:100%; }
.lotus-exchange p { margin:5px 0; }
@media (prefers-reduced-motion: no-preference) {
  .lotus-exchange { animation:lotus-in .24s ease-out both }
  @keyframes lotus-in { from {opacity:0} }
}
.ruan-art{height:clamp(150px,32vh,342px);display:block;width:auto;filter:drop-shadow(0 4px 4px #14221e77)}
.ruan-art:hover{filter:brightness(1.16) drop-shadow(0 0 4px #ffd689)}
.lizhao-stage { anchor-scope: --caster, --foe; }
.lizhao-stage.in-combat :deep(.world-figures) { isolation:isolate; }
.setback-note { border-left: 3px solid #baaa7b; padding: 8px 12px; margin: 8px 0; background: #cbb77e12; }
.action-detail, .action-cost { display: block; margin: 4px 0; }
.past-response summary { cursor: pointer; }
.allocation-result p { margin: 0 0 5px; }
.combat-risk-summary { margin: 0 0 8px; }
.lizhao-contact { margin: 0 0 6px; color: #eee0be; }
@media (max-width: 900px) { .lizhao-stage :deep([data-combat-command="escape-shoal"]) { grid-column: 1 / -1; } }
.lizhao-hero {
  anchor-name: --caster;
  position: absolute;
  left: 23%;
  bottom: 15%;
  height: 45%;
  width: 19%;
  filter: drop-shadow(0 12px 10px #0009);
}
.lizhao-hero > img {
  width: 100%;
  height: 100%;
  object-fit: contain;
  object-position: center bottom;
}
.lizhao-enemy {
  anchor-name: --foe;
  position: absolute;
  left: 49%;
  bottom: 28%;
  width: 26%;
  height: 46%;
  margin: 0;
  text-align: center;
  filter: drop-shadow(0 12px 10px #0009);
}
.lizhao-enemy img {
  width: 100%;
  height: 100%;
  object-fit: contain;
  object-position: bottom;
}
.lizhao-enemy.surrendered { transform: translate(6%, 3%) scale(.95); }
.han-person {position:absolute;inset:0;border:0;padding:0;background:transparent;pointer-events:auto;cursor:pointer;}
.han-person:focus-visible {outline:2px solid #ead29a;}
.lizhao-enemy:has(.han-person) figcaption {opacity:0;pointer-events:none;}
.lizhao-enemy:has(.han-person:is(:hover,:focus-visible)) figcaption {opacity:1;}
.lizhao-enemy figcaption {
  position: absolute;
  bottom: 0;
  left: 15%;
  right: 15%;
  padding: 5px;
  background: #182e27df;
  color: #f3dfb4;
  font-size: 13px;
}
.impact-readout {
  position: absolute;
  z-index: 4;
  pointer-events: none;
  white-space: nowrap;
  translate: -50% 0;
  text-shadow: 0 2px 3px #170e08, 0 0 6px #140e08;
  color: #ffb494;
  font: bold clamp(21px, 2vw, 36px) Georgia, serif;
}
.impact-readout.self { left: anchor(--caster center, 32%); bottom: anchor(--caster top, 70%); }
.impact-readout.foe { left: anchor(--foe center, 62%); bottom: anchor(--foe top, 70%); color: #ffe7a3; }
.outer-battle .impact-readout.foe { bottom: anchor(--foe top, 63%); }
.impact-readout small { display:block; color:#f5c5ff; font-size:.72em; }
.impact-readout .restored { color:#aeffdb; }
@media (prefers-reduced-motion: no-preference) {
  .impact-readout { animation: impact-rise ease-out both; }
  .lizhao-hero.hit { animation: hero-recoil calc(.26s * var(--duel-scale,1)) ease-out; }
  .lizhao-enemy.hit { animation: foe-recoil calc(.32s * var(--duel-scale,1)) ease-out; }
  .lizhao-enemy.advancing { animation: foe-advance var(--beat-time,.24s) ease-out; }
}
@media (min-width: 901px) and (prefers-reduced-motion: no-preference) {
  /* Step across the open rock, then pull back as the blade clears the surf. */
  .lizhao-enemy:has(> [data-swing="strike"]) {
    animation: han-stride var(--beat-time) ease-out both;
  }
  .lizhao-enemy:has(> [data-swing="impact"]) {
    animation: han-withdraw var(--beat-time) ease-in-out both;
  }
  .lizhao-enemy.hit:has(> [data-swing="impact"]) {
    animation: han-withdraw var(--beat-time) ease-in-out both, foe-recoil var(--beat-time) ease-out;
  }
}
@keyframes han-stride {
  from { translate: 0; }
  65%, to { translate: -49% 0; }
}
@keyframes han-withdraw {
  from { translate: -49% 0; }
  40% { translate: -43% 0; }
  to { translate: 0; }
}
@keyframes hero-recoil { 30% { translate:-9px 1px; filter:brightness(1.24); } }
@keyframes impact-rise {
  from { transform:translateY(6px) scale(.88); }
  25% { transform:translateY(-4px) scale(1.1); }
  80% { opacity:1; }
  to { transform:translateY(-20px); opacity:0; }
}
.outer-battle :deep(.world-figures) { container-type: size; }
.lizhao-exchange {
  position: absolute;
  left: 30%;
  bottom: 35%;
  width: 33%;
  height: 25%;
  border-top: 3px solid #ebd299;
  transform: rotate(-15deg);
  animation: exchange-fade 0.7s both;
  filter: drop-shadow(0 0 8px #eed69b);
}
.lizhao-exchange.guard {
  left: 25%;
  width: 17%;
  height: 32%;
  border: 3px double #b1e7d0;
  border-radius: 50%;
  transform: none;
}
.lizhao-exchange.discern {
  border-top-style: dashed;
  border-color: #b6dfe5;
}
.lizhao-stage.in-combat .lizhao-hero {
  bottom: 28%;
}
.pool-battle {
  --cast-left: 32%;
  --cast-right: 38%;
  --cast-top: 27%;
  --cast-bottom: 28%;
}
.pool-battle :deep(.rival-cast) { pointer-events: none; }
.pool-battle :deep(.rival-cast b) { top: 5%; }
.han-wave {
  pointer-events: none;
  position: absolute;
  width: 28%;
  left: 49%;
  top: 46%;
  fill: none;
  stroke: #dcfffa;
  stroke-width: 2;
  stroke-linecap: round;
  filter: drop-shadow(0 2px 4px #209aae);
}
.han-wave path:first-child { stroke: #70e3e190; stroke-width: 7; }
.han-wave path:last-child { stroke-dasharray: 17 4 2 6; }
@media (prefers-reduced-motion: no-preference) {
  .han-wave path:last-child { animation: reverse-flow 1.8s linear infinite; }
}
@keyframes reverse-flow { to { stroke-dashoffset: -116; } }
.lizhao-implement { --cast-left: 32.5%; --cast-right: 38%; --cast-top: 28%; --cast-bottom: 28%; --held-tool-y: 43%; }
.lizhao-stage :deep(.combat-bar p) {
  font-size: 12px;
  line-height: 1.5;
  margin: 6px 0;
}
.lizhao-stage:has(.hero-frames) :deep(.combat-bar) { visibility: hidden; }
@media (min-width: 901px) {
  .lizhao-stage.lotus-decision { --story-aside-width: clamp(328px, 35%, 502px); }
  .lizhao-stage.lotus-decision .lotus-exchange p { font-size: 15px; line-height: 1.55; }
  .lizhao-stage.lotus-decision .lizhao-choice-list { gap: 6px 10px; }
  .lizhao-stage.lotus-decision .lizhao-choice button { padding: 9px 7px; line-height: 1.45; }
  .lizhao-stage.lotus-decision .action-detail { line-height: 1.45; }
  /* Keep the optional shoal exit on the same line as the three moves. */
  .lizhao-stage :deep(.combat-bar.dual-mode .combat-commands:not(.art-commands):has([data-combat-command="escape-shoal"])) {
    grid-template-columns: repeat(3, minmax(0, 1fr)) minmax(165px, 1.22fr) minmax(140px, .85fr);
  }
}
@keyframes foe-recoil {
  35% {
    transform: translateX(12px);
    filter: brightness(1.4);
  }
  100% {
    transform: none;
  }
}
@keyframes foe-advance {
  40% {
    transform: translateX(-12px);
  }
  100% {
    transform: none;
  }
}
@keyframes exchange-fade {
  0% {
    opacity: 0;
  }
  30% {
    opacity: 1;
  }
  100% {
    opacity: 0;
  }
}
@media (prefers-reduced-motion: reduce) {
  .lizhao-enemy,
  .lizhao-exchange {
    animation: none !important;
  }
  .lizhao-exchange {
    display: none;
  }
}
.harbor-outcome { position: absolute; left: 15%; top: 39%; margin: 0; pointer-events: none; text-align: center; }
.harbor-outcome img { display: block; width: clamp(40px, 5vw, 76px); margin: auto; }
.harbor-outcome figcaption { background: #16261de6; color: #fff2c9; padding: 3px 7px; font-size: .8rem; }
.settled-cue {
  position: absolute;
  left: 34%;
  top: 25%;
  pointer-events: none;
  padding: 10px 18px;
  background: #163d2be6;
  border: 1px solid #bba363;
  color: #fff2c9;
}
.lizhao-choice {
  display: grid;
  gap: 5px;
  margin-bottom: 16px;
}
.lizhao-choice p {
  margin: 0;
}
.lizhao-choice button {
  text-align: left;
}
.lizhao-choice small {
  font-size: 12px;
}
@media (min-width: 901px) {
  .pursuit-decision { --story-aside-width: clamp(380px, 38%, 520px); }
  .lizhao-stage.compact-inspector.inspecting.furnace-inspection:not(.in-combat) :deep(.narrative-inspector:not(.narrative-notes, .conversation-dock)) {
    max-height: 62dvh;
  }
  .compact-choices {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 8px;
  }
  .lizhao-stage:is(.pursuit-decision, .allocation-decision) :deep(.narrative-inspector.conversation-dock) {
    max-height: max(290px, 54%);
  }
  .pursuit-decision .lizhao-choice { align-content: start; }
  .pursuit-decision .lizhao-choice button,
  .allocation-choices .lizhao-choice button { padding-block: 5px; min-height: 36px; }
  .pursuit-decision .lizhao-choice small { line-height: 1.35; }
  .compact-choices .lizhao-choice { gap: 2px; margin-bottom: 0; }
  .compact-choices .lizhao-choice:only-child { grid-column: 1 / -1; }
  :is(.allocation-choices, .pursuit-choices) .lizhao-choice:last-child:nth-child(3) { grid-column: 1 / -1; }
  .compact-choices :is(.action-detail, .action-cost) { margin: 0; }
}
@media (min-width: 901px) and (max-height: 800px) {
  .lizhao-stage.in-combat .lizhao-hero,
  .lizhao-stage.in-combat .lizhao-enemy {
    bottom: 34%;
    height: 42%;
  }
  .lizhao-stage.outer-battle .lizhao-hero { bottom: 38%; }
  .lizhao-stage.in-combat:has(.lizhao-enemy [data-form]) :is(.lizhao-hero,.lizhao-enemy) { bottom: 38%; }
  .lizhao-implement { --cast-top: 24%; --cast-bottom: 34%; }
}
@media (max-width: 900px) {
  .lizhao-hero {
    height: 34%;
    bottom: 29%;
    left: 14%;
  }
  .lizhao-enemy {
    bottom: 47%;
    left: 48%;
    font-size: 13px;
  }
  .lizhao-stage.in-combat .lizhao-hero { bottom: 44%; }
  .outer-battle .impact-readout.foe { bottom: 77%; }
  .lizhao-stage.in-combat .lizhao-enemy { height: 32%; bottom: 44%; }
  .lizhao-stage.in-combat .lizhao-exchange { left: 23%; bottom: 42%; }
  .pool-battle, .lizhao-implement {
    --cast-left: 23.5%;
    --cast-right: 39%;
    --cast-top: 24%;
    --cast-bottom: 44%;
  }
  .lizhao-stage.in-combat .impact-readout.self { left: 7%; bottom: 65%; }
  .settled-cue {
    left: 20%;
    top: 44%;
    font-size: 12px;
  }
}
@media (max-width: 700px) {
  :global(.later-story .story-location .narrative-stage.lizhao-stage.exit-inspection.inspecting:not(.in-combat)) {
    grid-template-rows: clamp(180px, 28dvh, 300px) repeat(3, auto);
  }
}
@media (min-width: 1100px) {
  .pool-battle :deep(.combat-bar) { left: 52%; right: 2%; bottom: 4%; max-height: 75%; overflow-y: auto; }
  .pool-battle :deep(.combat-commands) { grid-template-columns: repeat(2, minmax(0,1fr)); }
  .pool-battle .lizhao-hero { left: 7%; height: 44%; }
  .pool-battle .lizhao-enemy { left: 28%; width: 20%; height: 44%; }
  .pool-battle .lizhao-exchange { left: 18%; width: 22%; }
  .pool-battle .lizhao-implement { --cast-left: 16.5%; --cast-right: 62%; }
  .pool-battle { --cast-left: 16.5%; --cast-right: 62%; }
  /* Keep the two-line damage and toxin receipt below the location title. */
  .pool-battle .impact-readout.self { left: 6%; bottom: 52%; }
}
</style>
