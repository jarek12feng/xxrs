<script setup lang="ts">
import FieldSign from "../field-signs/FieldSign.vue";
import { autoBattleContext } from "../scene2d/combat/auto-battle";
import PaintedSceneTargets from "../scene2d/PaintedSceneTargets.vue";
import WoodenArrow from "../presentation/WoodenArrow.vue";
import { learnedSign } from "./vault-trail";
import VaultRetry from "./VaultRetry.vue";
import { qiReturnFeedback } from "./return-feedback";
import { useQiBattlePresentation } from "./battle-presentation";
import QiLessonFeedback from "./QiLessonFeedback.vue";
import { valleyActionError, valleyExchange, valleyObservation } from "./valley-trial";
import ValleyActions from "./ValleyActions.vue";
import HandoffActor from '../presentation/handoff/HandoffActor.vue';
import { useHandoffFeedback } from '../presentation/handoff/use-handoff-feedback';
import { formatStones } from "../economy";
import type { CombatArt } from "../combat";
import { swordLoadoutHint } from "./battle-forecast";
import { qiCombatOptions } from "./combat-options";
import { selectedArt } from "../scene2d/combat/art-options";
import CultivationScene from "../qi-cultivation/CultivationScene.vue";
import CultivationPanel from "../qi-cultivation/CultivationPanel.vue";
import QiNarrativeScene from "./QiNarrativeScene.vue";
import { qiNarrativeActive } from "./narrative";
import QiWorld from "./QiWorld.vue";
import CombatBar from "../scene2d/combat/CombatBar.vue";
import { provideBattleTempo } from "../scene2d/combat/battle-tempo";
import { bridgeEddy } from "../arena/bridge-eddy";
import { peerRace } from "../arena/peer-race";
import { flagNotice, flagRace, flagStep } from "../arena/escort-flag";
import SpringReturn from "./SpringReturn.vue";
import { springSurvey } from "./spring-survey";
import BreathStoneScene from "./BreathStoneScene.vue";
import { stoneVisit } from "./breath-stone";
import { floodPassage } from "./high-water";
import { vaultPassages, passagePlan, type Passage } from "./passage";
import PreparationField from "./PreparationField.vue";
import { usePreparationField } from "./usePreparationField";
import { preparationReady, qiTrialObjective, qiTrialTarget } from "./preparation";
import QiPeoplePanel from "./QiPeoplePanel.vue";
import { oldFriendAt, qiPeople } from "./people";
import QiPreparationPanel from "./QiPreparationPanel.vue";
import QiSpringCurrent from "./QiSpringCurrent.vue";
import QiSpringEntry from "./QiSpringEntry.vue";
import QiSpringRefinement from "./QiSpringRefinement.vue";
import QiSpringRetry from "./QiSpringRetry.vue";
import VaultBell from "./VaultBell.vue";
import QiVaultEntry from "./QiVaultEntry.vue";
import { herbMartenResponse } from "./herb-marten";
import { computed, ref, watch } from "vue";
import NarrativeStage from "../scene2d/NarrativeStage.vue";
import type { State, Intent } from "../core";
import { inFirstSpringExpedition, qiArts, qiGoal, qiError, qiEnemy, qiPower, qiEnemyTell } from "./rules";
import { qiExpectedMove, qiTacticalCue } from "./tactics";
import MarketWares from './MarketWares.vue';
import { useSceneScore } from "../presentation/scene-score";
import { caravanVisit, springCord } from "./caravan";
import CaravanStop from "./CaravanStop.vue";
import CaravanOrders from "./CaravanOrders.vue";
import SpringCord from "./SpringCord.vue";
import SpringWeir from "./SpringWeir.vue";
import { qiSites, qiCrossingLabels, type QiAction } from "./content";
import { moves, type Move } from "../expedition/content";
const props = defineProps<{ game: State; busy: boolean }>();
const emit = defineEmits<{
  act: [intent: Intent];
  sound: [cue: import("../sound-cues").SoundCue];
  facilities: [];
  board: [];
  gear: [];
  sect: [];
  inventory: [];
  finishing: [active: boolean];
}>();
const q = computed(() => props.game.qiJourney);
const firstSpring = computed(() => inFirstSpringExpedition(props.game));
const retreatLabel = computed(() => firstSpring.value ? '撤回山下 · 无新增伤势 · 已用补给不退' : '撤回山下 · 已用补给不退');
const tempo = provideBattleTempo();
const battle = useQiBattlePresentation(() => props.game, active => emit('finishing', active), () => tempo.rate.value);
const autoBattle = computed(() => {
  const { duel, trial, gates, node } = q.value;
  if (!duel) return;
  const foe = enemy.value;
  const context = autoBattleContext(props.game, `qi-${gates}-${node}-${trial ?? "journey"}`, duel.effect,
    !!foe && qiExpectedMove(props.game, foe.identity, foe.pattern) === 'guard');
  return context && canHarvest.value
    ? { ...context, pauseReason: "草根已露出。请手动决定沿缝取草、继续交锋或撤退。" }
    : context;
});
const { frame: closingBattle, field: battleField, finishing: battleFinishing, healing: battleHealing } = battle;
const visibleQ = computed(() => (closingBattle.value?.game ?? battleField.value ?? props.game).qiJourney);
const battleResult = computed(() => battleFinishing.value || !!battleField.value);
const site = computed(() => qiSites[q.value.gates]);
const preparationThreshold = computed(() => site.value?.qi ?? qiSites[0].qi);
const prepared = computed(() => preparationReady(props.game));
// Preparation trials occur on their own route, before entering the promotion site.
const location = computed(() => {
  const route = visibleQ.value.trial || fieldRoute.value;
  if (route && !visibleQ.value.trial && !visibleQ.value.preparations[0]![route])
    return { name: "听松山道", image: "/scenes/mist-path.jpg" };
  if (route) return {
    medicine: { name: "药谷采药径", image: qiSites[0]!.image },
    sect: { name: "护送山口", image: "/scenes/mist-path.jpg" },
    wander: { name: "古阵外围", image: qiSites[1]!.image },
  }[route];
  return visibleQ.value.node ? site.value : { name: "听松山下", image: "/scenes/mountain-market.jpg" };
});
const canHarvest = computed(() => !valleyActionError(props.game, 'valley:harvest'));
const tacticsOpen = ref(false);
watch(canHarvest, () => { tacticsOpen.value = false; });
const enemy = computed(() => qiEnemy(props.game));
const herbTrial = computed(() => q.value.gates === 0 && q.value.trial === 'medicine');
const herbTrialFeedback = computed(() => {
  const duel = q.value.duel;
  if (!herbTrial.value || !duel) return '';
  return duel.turn && duel.effect !== 'none'
    ? herbMartenResponse(duel.turn - 1, duel.effect, 'ongoing')
    : '看灵貂的来势。护住药篓三次便能脱身，也可直接击退它。';
});
const herbReceipt = ref('');
const purchaseReply = ref('');
type StallOrder = 'herbs' | 'buy:healing' | 'buy:sword' | 'buy:vial';
const merchantReplies: Record<StallOrder, string> = {
  herbs: '四株灵草，根叶都在。拿好。',
  'buy:healing': '这罐回春散盖紧了。受了伤再开，用时取一份。',
  'buy:sword': '灵剑归你了。先把剑系在顺手的一边，临阵好拔。',
  'buy:vial': '灵瓶的系带在这儿。系在身上，那层护气才跟着你。',
};
let pendingPurchase: { before: State; order: StallOrder } | undefined;
function quantity(s: State, order: StallOrder) {
  switch (order) {
    case 'herbs': return s.herbs;
    case 'buy:healing': return s.growth.medicines.healing;
    case 'buy:sword': return s.journey.relics.sword;
    case 'buy:vial': return s.journey.relics.vial;
  }
}
watch(() => props.game, after => {
  const request = pendingPurchase;
  pendingPurchase = undefined;
  if (!request) return;
  const { before, order } = request;
  if ((active.value === 'supplies' || active.value === 'journey') && after.month === before.month &&
    after.seen.at(-1) !== before.seen.at(-1) && after.stones < before.stones &&
    quantity(after, order) === quantity(before, order) + (order === 'herbs' ? 4 : 1)) {
    if (active.value === 'supplies') purchaseReply.value = merchantReplies[order];
    herbReceipt.value = order === 'herbs'
      ? `已收四株 · 袋中共 ${after.herbs} 株` : '';
  }
});
function buyHerbs() {
  if (props.busy || props.game.pending) return;
  pendingPurchase = { before: props.game, order: 'herbs' };
  emit('act', { type: 'supplies' });
}
const locked = (a: QiAction) => props.busy || !!qiError(props.game, a);
function act(action: QiAction, art?: CombatArt) {
  if(locked(action))return;
  const commit=()=>{if(!locked(action)){
    pendingPurchase = action === 'buy:healing' || action === 'buy:sword' || action === 'buy:vial'
      ? { before: props.game, order: action } : undefined;
    if(action==='buy:healing') handoff.arm('merchant', (before, after) =>
      after.seen.at(-1)!==before.seen.at(-1) && after.month===before.month &&
      after.growth.medicines.healing===before.growth.medicines.healing+1 && after.stones<before.stones);
    else handoff.cancel();
    battle.submit(action, art);
    requestedArt.value=art; emit("act",{type:"qiJourney",action, ...(art ? {art} : {})}); }};
  if(action.startsWith('enter:') || (action==='withdraw' && !q.value.duel)) {
    active.value=''; world.value?.approach({x:action==='withdraw'?12:87,y:87},commit);
  } else { world.value?.cancel(); world.value?.stop(); commit(); }
}
const passages = computed(() => {
  const maxVigor = qiPower(props.game).hp;
  const available: Passage[] = flagStep(props.game) ? ["escortStep", ...vaultPassages] : [...vaultPassages];
  if (floodPassage(props.game)) {
    available.splice(available.indexOf("meridian"), 1);
    available.unshift("meridian");
  }
  if (q.value.gates === 1 && q.value.breathStone) available.unshift("stoneBreath");
  return available.map((action) => ({
    action,
    ...passagePlan(props.game, action, maxVigor),
  }));
});
const active = ref("");
const openOrders = ref(false);
watch(active, id => {
  // Opening the stall decides its initial fold. Earnings must not hide the receipt.
  openOrders.value = id === "supplies" && props.game.stones < 24 && q.value.commissions.length < 3;
});
const choosingFirstPreparation = computed(() => active.value === 'journey' && q.value.gates === 0 &&
  !q.value.node && !q.value.essence && props.game.qi >= qiSites[0].qi && !prepared.value);
const { fieldRoute, landed, focusRoute, prepare } = usePreparationField(
  () => props.game,
  () => !battleResult.value && (active.value === 'prepare' || choosingFirstPreparation.value),
  intent => emit('act', intent),
);
watch(active, () => { herbReceipt.value = ''; purchaseReply.value = ''; pendingPurchase = undefined; });
const narrativeOpen=ref(qiNarrativeActive(props.game));
const inspectNarrativeRoad = ref(false);
function openNarrative(inspectRoad = false) {
  if (props.busy || props.game.pending || props.game.status !== 'alive' || q.value.node) return;
  inspectNarrativeRoad.value = inspectRoad;
  narrativeOpen.value = true;
}
const handoff=useHandoffFeedback(()=>props.game,()=>active.value==='supplies' && !q.value.node && !q.value.duel && !narrativeOpen.value && !props.game.realm && props.game.status==='alive');
const handoffFrame=handoff.frame;
const world = ref<InstanceType<typeof QiWorld>>();
const paintedRoute = ref<InstanceType<typeof PaintedSceneTargets>>();
function select(id:string) {
  if(id==="narrative"){openNarrative();return;}
  if(props.busy || props.game.pending || props.game.status!=='alive' || q.value.duel)return;
  if (id === 'headFlag') { world.value?.cancel(); emit('board'); return; }
  const speaking = id === 'scout' || id === 'smith' || id === 'supplies';
  if (id === "journey" && q.value.node === 2 && paintedRoute.value) {
    active.value = id;
    const floor = q.value.gates === 0 ? paintedRoute.value.floorPoint(39,65) : paintedRoute.value.floorPoint(64,77);
    const mark = paintedRoute.value.floorPoint(crossing.value.x, crossing.value.y);
    world.value?.approach(floor, undefined, mark.x);
    return;
  }
  const looking = speaking || id === 'caravan' || (id === 'journey' && (q.value.node === 2 || q.value.essence));
  active.value=looking ? id : '';
  const positions:Record<string,number>={journey:53,prepare:55,caravan:51,supplies:27,scout:65,smith:77};
  world.value?.approach({x:positions[id]??35,y:87},looking ? undefined : ()=>{
    if(!props.busy && !props.game.pending && props.game.status==='alive' && !q.value.duel)active.value=id;
  },id==='caravan'?35:id==='supplies'?19:id==='scout'?74:id==='smith'?85:id==='journey' && q.value.essence?49:undefined);
}
function inspectSite(site:"prepare"|"caravan") {
  if (props.busy || props.game.pending || q.value.node || q.value.cultivation.work || qiNarrativeActive(props.game)) return;
  narrativeOpen.value = false;
  atSpring.value = undefined;
  atStone.value = false;
  active.value = site;
}
defineExpose({ inspectSite });
const familiar = computed(()=>learnedSign(props.game));
const returned = computed(()=>qiReturnFeedback(props.game));
const stageKey = computed(() => `qi-${visibleQ.value.gates}-${visibleQ.value.node}-${!!visibleQ.value.essence}`);
const merchantGreeting = computed(() => props.game.qi < 120
  ? "道友慢看。刚扎好的灵草还带潮气，掌心别按着叶子。"
  : q.value.gates === 1 && q.value.preparations[1]?.medicine !== 3
    ? "采药人常单留两株鲜草。叶子捻碎了，只消一点流水，隔老远都闻得着。"
    : "带回去自己配，还是赶着用？整草在这边，回春散已经封好罐了。");
const stone = computed(() => stoneVisit(props.game));
const atStone = ref(false);
const springReturn = computed(() => springSurvey(props.game));
const atSpring = ref<ReturnType<typeof springSurvey>>();
watch(() => props.game.month, () => { atStone.value = false; atSpring.value = undefined; });
const visit = computed(() => caravanVisit(props.game));
const cord = computed(() => q.value.node === 2 ? springCord(props.game) : undefined);
useSceneScore(() => visit.value && !narrativeOpen.value && !q.value.cultivation.work && !battleResult.value ? {
  chapter:"qi",
  music: atSpring.value
    ? (q.value.commissions.includes("survey") ? "homeward-cart" : "mystery")
    : atStone.value || (active.value === "caravan" && visit.value.road === "repair") ? "empty-yard" : visit.value.music,
  dialogue: ["scout","smith","supplies","caravan"].includes(active.value),
} : undefined);
const crossing = computed(() => q.value.gates === 0
  ? { id: "journey", label: qiCrossingLabels[0], ...(cord.value ? {x:68, y:51.5, width:50, height:25} : {x:62, y:47, width:30, height:18}), actorControl: true }
  : { id: "journey", label: qiCrossingLabels[1], x: 51, y: 66, width: 28, height: 11, actorControl: true });
const crossingReading = computed(() => q.value.gates === 0
  ? cord.value === "knotted" ? "石桩上系着两道红结，结下压着季衡的药签。"
    : cord.value ? "泉对面的脚夫拽紧麻绳，朝这边招了招手。" : "泉水翻过石沿，又贴着石缝倒卷回来。"
  : "石阶尽头，刻纹一圈圈亮起。左边的残钟无风自鸣，台上石像动了一下。");
const mountainRoad = computed(() => ({ id: "journey", label: site.value?.name || "筑基前路",
  actorControl: true, x: 62, y: q.value.gates === 1 ? 74 : 80, width: 9, height: 10 }));
const race = computed(() => peerRace(props.game));
const eddy = computed(() => bridgeEddy(props.game));
const flag = computed(() => race.value ? race.value.name+"在等你 · 余"+race.value.remaining+"月" : eddy.value ? "渡工招手" : flagNotice(props.game));
const hotspots = computed(() => q.value.duel ? [] : q.value.node ? [crossing.value] : [
  q.value.essence ? { id:"journey", label:"晋升灵材", actorControl:true, x:49, y:68 } : mountainRoad.value,
  { id: "prepare", label: "山道与历练", x: 49, y: 81 },
  { id: "supplies", hitArea: {x:19,y:68,width:12,height:38}, kind:"person" as const, label: "坊市摊位", speaker: "坊市掌柜", foot:{x:19,y:87}, speechTurns: [purchaseReply.value || merchantGreeting.value], x: 19, y: 72 },
  { id: "narrative", label: props.game.journey.branch === "none" ? "药坪与药窟 · 求学引荐" : "药坪与药窟", x: 48, y: 65 },
  ...(visit.value ? [{ id:"caravan", x:36, y:78, label:(visit.value.road === "repair" ? "涧桥断索" : visit.value.title) + " · 山下委托", status:stone.value && !stone.value.lesson ? stone.value.title : springReturn.value ? "郁青在找你" : visit.value.clock }] : []),
  ...(flag.value ? [{ id:"headFlag", x:34, y:56, label:race.value?.title || eddy.value?.title || "药车头旗 · 听松试剑榜", status:flag.value }] : []),
  oldFriendAt(props.game,"scout",74),
  oldFriendAt(props.game,"smith",85),
]);
watch(stageKey, () => { active.value = ""; });
watch(()=>!!visibleQ.value.node, entered=>world.value?.reset({x:entered?18:55,y:87}));
watch(()=>props.busy || !!props.game.pending || props.game.status!=='alive',locked=>{if(locked){world.value?.cancel();world.value?.stop();}});
const requestedArt=ref<CombatArt>();
const lastArt=ref<CombatArt>();
watch(()=>q.value.duel?.turn,()=>{lastArt.value=requestedArt.value;requestedArt.value=undefined;});
function combatMove(id:string){const a=selectedArt(qiArts(props.game),id); if(a)act(a.move,a.id);else if(id in moves)act(id as Move);}
const swordHint = computed(() => q.value.duel ? swordLoadoutHint(props.game) : "");
const combatOptions = computed(() => qiCombatOptions(props.game, props.busy));
</script>
<template>
  <template v-if="q.cultivation.work"><CultivationScene v-if="game.pending?.kind !== 'relic'" :game="game" :busy="busy" @act="emit('act',$event)" /></template>
  <QiNarrativeScene v-else-if="!game.realm && (narrativeOpen || qiNarrativeActive(game))" :game="game" :busy="busy"
    :inspect-road="inspectNarrativeRoad" @act="emit('act',$event)" @close="narrativeOpen=false" @finishing="emit('finishing', $event)" />
  <SpringReturn v-else-if="atSpring && !game.realm && !q.node" :game="game" :visit="atSpring" :busy="busy"
    @leave="atSpring=undefined;active=''" @mark="act('markSpring')" />
  <BreathStoneScene v-else-if="stone && atStone" :game="game" :visit="stone" :busy="busy"
    @sound="emit('sound',$event)" @choose="act" @leave="atStone=false" />
  <NarrativeStage compact-inspector class="qi-stage" :class="{ 'market-conversation': active === 'supplies', 'first-spring-expedition': visibleQ.gates === 0 && visibleQ.node > 0 && !visibleQ.trial }" v-else-if="!game.realm" :stage-key="stageKey" :image="location?.image || '/scenes/mist-path.jpg'"
    :title="location?.name || '听松山道'" :goal="battleResult ? '' : q.node === 2 ? crossingReading : q.vaultTrail && returned ? '凝元内府 · 石壁旧痕' : returned?.spring?.title || qiGoal(game) || ''" :hotspots="q.duel || battleResult ? [] : fieldRoute ? [{id:active, label:'山道与历练', actorControl:true, x:50, y:75}] : hotspots" :active="active" :battle="!!q.duel || battleResult" :battle-inspector="false"
    @select="select" @close="active = ''; world?.cancel()">
    <template #foreground>
      <FieldSign v-if="!active && !battleResult && !fieldRoute" scene="valley" :game="game" :busy="busy" @act="emit('act',$event)" />
    </template>
    <template #world>
      <PreparationField v-if="fieldRoute" :key="fieldRoute + q.preparations[0]![fieldRoute]" :game="game" :busy="busy" :route="fieldRoute" :landed="landed" @act="prepare" />
      <template v-else>
      <HandoffActor v-if="!visibleQ.node" class="market-steward" profile="merchant" :frame="handoffFrame" fallback="/art/characters/market-steward.webp" label="坊市掌柜" :facing="1" :fallback-facing="1" /><QiWorld :material-selected="active === 'journey'" @inspect-material="select('journey')" :harvest-disabled="locked('valley:harvest')" @harvest="act('valley:harvest')" :art="lastArt" :healing="battleHealing" ref="world" :game="game" :closing="closingBattle" :battle-field="battleField" @skip="battle.skip" @performed="active = ''" />
      <PaintedSceneTargets v-if="!q.duel && !battleResult && !q.essence" ref="paintedRoute" :points="[q.node ? crossing : mountainRoad]"
        :aspect="q.node ? 16/9 : 3/2" :active="active" @select="select">
        <template v-if="cord" #journey><SpringCord :knotted="cord === 'knotted'" /></template>
      </PaintedSceneTargets>
      <VaultBell @sound="emit('sound', $event)" v-if="q.node === 2 && q.gates === 1 && !battleResult" :game="game" :busy="busy"
        :active="active" @inspect="active=''; world?.approach(paintedRoute?.floorPoint(33,68) ?? {x:33,y:68}, undefined, 24)" @choose="act" />
      <SpringWeir v-if="q.node === 2 && firstSpring && !battleResult && q.cultivation.middle" :game="game" :busy="busy" :active="active" @inspect="active=''; world?.approach(paintedRoute?.floorPoint(39,65) ?? {x:39,y:65}, undefined,51)" @choose="act" />
      </template>
      <div v-if="canHarvest && !tacticsOpen" class="harvest-bar">
        <span class="spring-opening">{{ valleyObservation(game) }}</span>
        <button :disabled="locked('valley:harvest')" @click="act('valley:harvest')">沿缝取草 <small>一合 · 承伤 {{ valleyExchange(game, 'valley:harvest').incoming }}</small></button>
        <button @click="tacticsOpen = true">查看战术与撤退</button>
      </div>
      <CombatBar :auto-battle="autoBattle" :field-label="q.valleyTrial ? '泉边取药' : undefined" :battle="q.duel ?? undefined" v-if="q.duel && enemy && (!canHarvest || tacticsOpen)" :turn="q.duel.turn" :player="q.duel.hp" :player-max="qiPower(game).hp" :enemy="q.duel.enemy" :enemy-max="enemy.hp" :enemy-name="enemy.name" :tell="(familiar ? '旧招 · ' : '') + qiEnemyTell(game)" :objective="q.trial && !q.valleyTrial ? qiTrialObjective(game) + ' ' + q.trialProgress + '/' + qiTrialTarget(game) : undefined" :last-exchange="firstSpring && (q.duel.turn || q.node === 3) ? q.last : undefined" :options="combatOptions" :busy="busy" :retreat-disabled="locked('withdraw')" :retreat-label="retreatLabel" @move="combatMove" @retreat="act('withdraw')">
        <template #forecast>
          <p v-if="firstSpring">{{ q.duel.effect === 'discern'
            ? (q.duel.turn ? '来势已明，本合可细算气势消长。' : '浅滩水清，青蟒的起落看得分明。')
            : '先估出招后的余力。凝神辨影后，下一合看得更清。' }}</p>
          <p v-if="familiar">你记得这一式。本合可细算气势消长，守势护甲额外 +3。</p>
          <p v-else-if="q.gates === 1 && q.node === 3">{{ q.duel.effect === 'discern'
            ? '阵路已明，本合可细算气势消长。' : '留意石甲开合。辨影后，下一合可看清气势消长。' }}</p>
          <p v-if="swordHint">{{ swordHint }}</p>
        </template>
        <template #result>
          <p v-if="herbTrialFeedback" class="herb-trial-feedback" role="status">{{ herbTrialFeedback }}</p>
          <small v-if="q.valleyTrial && q.duel.turn && (q.duel.effect === 'none' || q.duel.effect === 'strike')" role="status">{{ q.last.split('。')[0] }}。</small>
          <QiLessonFeedback v-if="!herbTrial" :game="game" />
        </template>
        <template #preparation><ValleyActions v-if="q.valleyTrial" :game="game" :busy="busy" @act="act" /></template>
      </CombatBar>
      <details v-if="q.duel && enemy" class="qi-battle-notes"><summary>敌情与应对</summary><p>{{enemy.trait}}</p><p v-if="q.trial && !q.valleyTrial">{{ qiTrialObjective(game) }} {{q.trialProgress}}/{{ qiTrialTarget(game) }}</p><p>{{qiTacticalCue(game,enemy.identity)}}</p><p v-if="enemy.kind==='妖兽'">守势可收力护身：伤害 −3、承伤 −4。</p></details>
    </template>
    <template v-if="visit" #prop-caravan><CaravanStop :visit="visit" /></template>
    <template v-if="!q.node && flag" #prop-headFlag>
      <svg class="prop-art market-flag" width="70" height="104" viewBox="0 0 70 104" aria-hidden="true">
        <path d="M14 98V5" stroke="#573826" stroke-width="5" /><path d="M13 98V6" stroke="#cb9452" stroke-width="2"/>
        <path d="M15 12Q29 7 41 12T64 12L58 34L62 59Q48 62 37 56T15 56Z" :fill="flagRace(game)?.missed ? '#364e44' : '#882e24'" stroke="#e0b46d" stroke-width="2"/>
        <text x="26" y="44" fill="#ffdfa1" font-size="24" font-family="serif">{{ race?.name.slice(0,1) || (eddy ? "渡" : flagRace(game)?.missed ? '巩' : '药') }}</text>
      </svg>
    </template>
    <template v-if="!q.node" #prop-prepare><WoodenArrow class="prop-art" signpost /></template>
    <template v-if="returned && !active && !battleResult" #status>
      <QiSpringRetry v-if="returned.spring" :game="game" :busy="busy" :retry="returned.spring" @scout="select('scout')" @depart="act"
        @act="emit('act', $event)" @inspect="select('journey')" />
      <VaultRetry v-else-if="q.vaultTrail" :game="game" :busy="busy" compact @enter="act('enter:ledge')" @act="emit('act',$event)" @inspect="select('journey')" />
      <span v-else aria-label="返山整备">{{ returned.title }} · {{ returned.guidance }}</span>
    </template>
    <template #notes>
      <details v-if="q.last && q.last !== game.qiJourney.narrative.initiation.last"><summary>最近经过</summary><p>{{ q.last }}</p></details>
    </template>
  <section class="qi-journey" aria-label="炼气历练与晋升">
    <h3 v-if="!q.duel && active === 'journey' && q.gates === 2">炼气道途 · 准备筑基</h3>

    <CultivationPanel v-if="active==='journey'" :game="game" :busy="busy" @act="emit('act',$event)" />
    <CultivationPanel v-if="active==='journey' && q.gates===2" purpose="pill" :game="game" :busy="busy" @act="emit('act',$event)" />
    <p v-if="active === 'journey' && game.qi < 120">
      先打坐积累修为，熟悉功法。中期再准备药谷历练；灵石留给研修、法器与补给。
    </p>
    <p v-if="q.last.includes('暂缓') && !q.duel" role="status" class="interruption-note">{{ q.last }}</p>
    <div v-if="active === 'prepare' && (game.qi < preparationThreshold || q.gates === 2)" class="qi-actions">
      <p v-if="q.gates === 2">淬脉、凝元已成。回洞府查看筑基筹备。</p>
      <p v-else-if="q.gates === 1">修为 {{ game.qi }} / {{ preparationThreshold }}。再修 {{ preparationThreshold - game.qi }} 点，便可挑一条凝元历练。</p>
      <p v-else>修为 {{ game.qi }} / {{ preparationThreshold }}。先在洞府积累灵息、贯通小周天，再从药谷、护送和古阵中择一条路。</p>
      <button :disabled="busy" @click="emit('facilities')">回洞府修行</button>
    </div>
    <QiPreparationPanel v-if="(active === 'prepare' && game.qi >= preparationThreshold) || choosingFirstPreparation"
      :game="game"
      :busy="busy"
      @act="prepare"
      @focus-route="focusRoute"
      @sect="openNarrative()"
    >
      <template v-if="active === 'prepare' && q.gates === 0 && prepared" #entry>
        <button :disabled="busy" @click="select('journey')">查看淬脉泉入谷办法</button>
      </template>
      <template v-else-if="active === 'prepare' && q.gates === 1 && prepared" #entry>
        <button :disabled="busy" @click="select('journey')">查看凝元内府条件</button>
      </template>
    </QiPreparationPanel>
    <QiSpringCurrent v-if="active === 'journey' && q.node === 2 && firstSpring"
      :game="game" :busy="busy" :reading="crossingReading" @choose="act" />
    <template v-else-if="active === 'journey' && q.node === 2">
      <p>{{ crossingReading }}</p>
      <h4>灵流逆涌 · 剩余气势 {{ q.vigor }}</h4>
      <p>守关者就在前方。护脉丹最多恢复 26 气势，灵瓶与熟练功法可省下耗材；看看哪种已够用，择一即可。</p>
      <div class="qi-actions">
        <button
          v-for="p in passages"
          :key="p.action"
          :disabled="busy || !!p.error"
          @click="act(p.action)"
        >
          {{ p.label }} · {{ p.cost
          }}<small
            >{{ p.error || `进入下一战气势 ${p.vigor}` }}</small
          >
        </button>
      </div>
    </template>
    <QiSpringRefinement v-else-if="active === 'journey' && q.essence && q.gates === 0"
      :game="game" :busy="busy" @refine="act" @prepare="emit('facilities')"
      @inspect-scales="select('scout')" @buy-herbs="buyHerbs" :herb-receipt="herbReceipt"
      @commission="act('commission:healing')" />
    <template v-else-if="active === 'journey' && q.essence">
      <h4>
        <img
          class="material-art"
          :src="`/art/qi-progression/${q.gates ? 'condensed-essence' : 'dew-herb'}.webp`"
          alt=""
        />炼化{{ site?.material }}
      </h4>
      <div class="qi-actions">
        <button
          v-for="a in ['refine', 'mentor', 'artisan'] as const"
          :disabled="locked(a)"
          @click="act(a)"
        >
          {{
            a === "refine"
              ? "自行炼化：灵石 24、灵草 4、心得 2"
              : a === "mentor"
                ? "师门护脉：灵石 12、贡献 4"
                : "请坊市匠师：灵石 48"
          }}<small>{{
            qiError(game, a) || "耗时一月，材料消耗后突破此段瓶颈"
          }}</small>
        </button>
      </div>
    </template>
    <QiSpringEntry v-else-if="active === 'journey' && q.gates === 0 && !q.node && prepared"
      :game="game" :busy="busy" @enter="act" :herb-receipt="herbReceipt" @buy-herbs="buyHerbs" />
    <QiVaultEntry v-else-if="active === 'journey' && q.gates === 1 && !q.node"
      :game="game" :busy="busy" @enter="act" @act="emit('act',$event)" @cultivate="emit('facilities')"
      @equip="emit('act', { type: 'equip', technique: $event })"
      @prepare="select('prepare')" @cave="openNarrative(true)" />
    <button v-if="q.node && !(q.node === 2 && firstSpring && active === 'journey')" :disabled="busy" @click="act('withdraw')">
      {{ firstSpring ? retreatLabel : '撤回山下 · 保留修为，已用补给不退' }}
    </button>
    <template v-else-if="active === 'caravan' && visit">
      <button v-if="stone" class="stone-invite" :disabled="busy" @click="atStone=true">
        {{ stone.title }} · 去涧边
        <small v-if="!stone.lesson">{{ stone.late ? '巩砚已取走听息石' : '巩砚取石前还余 ' + stone.remaining + ' 月' }}</small>
      </button>
      <button v-if="springReturn" class="stone-invite" :disabled="busy" @click="atSpring=springReturn">
        郁青捎话 · 泉口又见岩獾<small>踏勘补图 · 不耗月</small>
      </button>
      <CaravanOrders :game="game" :visit="visit" :busy="busy" @deliver="act" />
    </template>
    <template v-else-if="active === 'supplies' && game.qi >= 120">
      <div class="herb-offer">
        <img src="/art/items/herbs.webp" alt="" width="56" height="56" />
        <div><strong>灵草一束</strong><small>四株 · 八枚下品灵石</small></div>
        <button :disabled="busy || !!game.pending || game.stones < 8" @click="buyHerbs">买下四株</button>
        <small class="offer-balance">{{ game.pending ? "先处理眼前的事" : game.stones < 8 ? "还差 " + formatStones(8 - game.stones) + "灵石" : "买后余 " + formatStones(game.stones - 8) + "灵石" }} · 当场交付</small>
        <small v-if="herbReceipt" class="offer-receipt" role="status">{{ herbReceipt }}</small>
      </div>
      <MarketWares :game="game" :busy="busy" @buy="act" @inventory="emit('inventory')" />
      <details :open="openOrders">
        <summary>筹措物资 · 山下委托</summary>
        <CaravanOrders :game="game" :busy="busy" @deliver="act" />
      </details>
      <div class="qi-actions">
        <button :disabled="busy" @click="emit('facilities')">功法研修</button>
        <button :disabled="busy" @click="emit('gear')">
          丹药与法器 · 自制、采购、委托
        </button>
        <button :disabled="busy" @click="emit('sect')">
          师门差事 · 赚取灵石与护脉贡献
        </button>
        <button :disabled="busy" @click="emit('inventory')">
          储物袋 · 装配法器、服药疗伤
        </button>
        <button :disabled="busy" @click="emit('board')">
          听松试剑榜 · 试招与功法奖励
          <small v-if="flag">{{ flag }}</small>
        </button>
      </div>
    </template>
    <p v-else-if="active === 'supplies'">在「洞府修行」贯通小周天，修至炼气中期后，可在此采购补给、查看委托。</p>
  </section>
  <p v-if="returned && (active === 'scout' || active === 'smith') && returned.speaker === qiPeople[active].name">
    {{ returned.guidance }}
  </p>
  <QiPeoplePanel
    v-if="(active === 'scout' || active === 'smith') && !q.node"
    :who="active"
    :game="game"
    :busy="busy"
    @act="emit('act', $event)"
    @inventory="emit('inventory')"
    @facilities="emit('facilities')"
  />
  <button v-if="active === 'scout' && !q.gates && q.essence"
    :disabled="busy || !!game.pending" @click="select('journey')">回看凝露草与炼化用料</button>
  </NarrativeStage>
</template>
<style scoped>
.stone-invite { width:100%; display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; margin:0 0 6px; padding:7px 10px; color:#ffe0a1; }
.stone-invite small { color:#d7ead7; }
.herb-offer { display:grid; grid-template-columns:auto 1fr auto; align-items:center; gap:4px 12px; border-block:1px solid #9e946366; padding:10px 0; margin:8px 0 12px; }
.herb-offer img { object-fit:contain; }
.herb-offer small { display:block; color:#d6c9ac; }
.herb-offer .offer-balance, .herb-offer .offer-receipt { grid-column:2 / -1; }
.herb-offer .offer-receipt { color:#dce6ae; }

.harvest-bar {position:absolute;bottom:3%;left:50%;transform:translateX(-50%);z-index:6;display:flex;align-items:center;gap:12px;padding:8px;background:#142c25ed;pointer-events:auto}
.harvest-bar button {white-space:nowrap;padding:9px 14px;color:#ddd5bd;background:transparent;border:1px solid #9a895f;cursor:pointer}
.harvest-bar button:first-of-type {color:#fff1c4;background:#365840;border-color:#d5b371;font-weight:700}
.harvest-bar{flex-wrap:wrap;justify-content:center;width:max-content;max-width:94%}.spring-opening{width:100%;text-align:center;color:#e5d6ab;font-size:13px}
.harvest-bar small {font-weight:400}
.qi-stage :deep(.battle-inspector){display:none}
.qi-stage { --herb-trial-bank: max(56%, 340px); }
.qi-stage :deep([data-trial-opponent="herb-marten"] + .combat-bar) {
  max-height: calc(var(--herb-trial-bank) - 2% - 8px);
}
@media (min-width: 901px) {
  .qi-stage { --spring-bank-bottom: max(37%, 338px); --herb-trial-bank: max(46%, 337px); }
  .qi-stage :deep([data-trial-opponent="spring-python"] + .combat-bar) {
    box-sizing: border-box;
    max-height: calc(var(--spring-bank-bottom) - 2% - 14px);
    overflow-y: auto;
  }
}
.qi-battle-notes{position:absolute;left:24px;top:125px;max-width:300px;z-index:5;pointer-events:auto;color:#f3e7cb;background:#102720e8;padding:8px 12px;border:1px solid #b49d6a88}.qi-battle-notes p{font-size:13px;line-height:1.6}
@media(min-width:901px){
  .qi-stage :deep(.battle-inspector){width:330px;right:18px;top:90px;bottom:8px;padding:14px;}
  .qi-stage :deep(.battle-inspector .qi-actions){grid-template-columns:1fr;margin:8px 0;}
  .qi-stage :deep(.battle-inspector .qi-actions button){padding:8px 10px;}
}
.enemy-tell{border-left:2px solid #ddc387;padding-left:10px;color:#ffe7ad}
.herb-trial-feedback { margin: 0 0 6px; color: #f4dfaa; font-size: var(--scene-panel-detail, 14px); }

.material-art {
  width: 64px;
  height: 64px;
  object-fit: contain;
  vertical-align: middle;
}
.qi-journey {
  border: 0;
  padding: 0;
  margin: 0;
  border-radius: 8px;
  background: transparent;
  color: #f4ead3;
}
.qi-journey h3,
.qi-journey h4 {
  color: #f4dfaa;
}
.qi-journey p {
  line-height: 1.65;
}
.resources {
  font-variant-numeric: tabular-nums;
}
.qi-actions {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 210px), 1fr));
  gap: 8px;
  margin: 10px 0;
}
.qi-actions button {
  white-space: normal;
  text-align: left;
  padding: 10px;
  line-height: 1.5;
}
.qi-actions small {
  display: block;
}
label {
  display: block;
  margin: 8px 0;
}
progress {
  display: block;
  width: 100%;
  accent-color: #b8d393;
}
summary {
  cursor: pointer;
}
.qi-actions button:disabled {
  opacity: 1;
  background: #38483c;
  color: #d9e1d4;
  border: 1px solid #778571;
  cursor: not-allowed;
}
</style>

<style scoped>.market-steward{position:absolute;transform:translateX(-50%);pointer-events:none;left:19%;bottom:13%;width:195px;height:260px}@media(max-width:900px){.market-steward{width:143px;height:190px}}.qi-stage :deep(.scene-actor:is([data-hotspot="scout"],[data-hotspot="smith"])){height:34%;width:14%}</style>

<style scoped>
@media (min-width: 901px) {
  /* Keep the collapsed market list and the adjacent dialogue in view. */
  .qi-stage :deep(.narrative-inspector.conversation-actions) {
    max-height: min(70%, 610px);
  }
}
@media (min-width: 901px) {
  /* The merchant and player stand side by side. Put speech above the goods so
     its height can grow with the text without entering either portrait. */
  .qi-stage.market-conversation:has(> .speech-bubble) {
    display: grid;
    grid-template-columns: 1fr min(50%, 720px) 22px;
    grid-template-rows: 206px auto minmax(0, 1fr) 88px;
  }
  .market-conversation :deep(.speech-bubble[data-speaker="supplies"].speech-bubble.speech-bubble) {
    position: relative;
    inset: auto;
    transform: none;
    display: grid;
    grid-template-columns: auto 1fr;
    align-items: center;
    gap: 4px 12px;
    grid-area: 2 / 2;
    width: 100%;
    margin: 0 0 10px;
    padding: 12px 24px;
    border-image-width: 30px;
  }
  .market-conversation :deep(.speech-bubble[data-speaker="supplies"]::after) { content: none; }
  .market-conversation :deep(.speech-bubble .spoken-dialogue) { display: contents; }
  .market-conversation :deep(.speech-bubble .spoken-controls) { grid-area: 1 / 2; justify-self: end; margin: 0; }
  .market-conversation :deep(.speech-bubble[data-speaker="supplies"] .speech-content) { grid-area: 2 / 1 / 3 / -1; max-height: 100px; }
  .market-conversation :deep(.narrative-inspector.conversation-actions) {
    position: static;
    grid-area: 3 / 2;
    width: 100%;
    height: 100%;
    max-height: 100%;
    margin: 0;
    box-sizing: border-box;
  }
}
@media (min-width: 901px) and (max-height: 690px) {
  .qi-stage.market-conversation:has(> .speech-bubble) {
    grid-template-columns: 1fr min(46%, 720px) 18px;
    grid-template-rows: 104px auto minmax(0, 1fr) 76px;
  }
}
</style>
