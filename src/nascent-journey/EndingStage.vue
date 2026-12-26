<script setup lang="ts">
import RoadMemories from "./RoadMemories.vue";
import { publicChartsOnly } from "../ties/record";
import { computed, onBeforeUnmount, onMounted, ref, shallowRef, watch } from "vue";
import type { State, Intent } from "../core";
import HeartImages from "../proof-chronicle/HeartImages.vue";
import { proofGate } from "../proof-chronicle/reflection";
import NarrativeStage, { type SceneHotspot } from "../scene2d/NarrativeStage.vue";
import WalkingActor from "../scene2d/WalkingActor.vue";
import { heroArt, characterArt } from "../presentation/art";
import { useSceneApproach } from "../scene2d/use-scene-approach";
import { nascentJourneyQuote, type NascentJourneyMove } from "./rules";
import { choseToTeach } from "./ending-resolution";
import { endingTrialView, gateLifeNotice, trialPoints } from "./ending-trials";
import { lineageBonus, trialBonus, type EndingState } from "./ending-state";
import { legacyView, legacyCopy } from "./ending-legacy";
import { atSuWater, suPublicExchange } from "./su-return";
import { pulseInBody } from "./guard-pulse";
import { mooringTool } from "./sky-mooring";
import { endingScene } from "./ending-scene";
import { afterPage } from "./su-afterword";
import SuReturnBoat from "./SuReturnBoat.vue";
import SuChartFigure from "./SuChartFigure.vue";
import StayEndingMoment from "./StayEndingMoment.vue";
import TeachEndingMoment from "./TeachEndingMoment.vue";
import { useEndingStageAudio } from "./ending-audio";
import { useCurrentFilm } from "../presentation/cinema";
import EndingPreview from "./EndingPreview.vue";
import ReverseChart from "./ReverseChart.vue";
import SkyRift from "./SkyRift.vue";
import { formatLifeMonths } from "../progression/cultivation";
import { useActorPlayback } from '../presentation/actor-action/use-actor-playback';

const breachArt = {flow:"vial-refined",edge:"sword-refined",vial:"vial",sword:"sword",bare:""} as const;
const props = defineProps<{game:State;busy:boolean}>();
const emit = defineEmits<{act:[intent:Intent];close:[];outcomeHold:[active:boolean]}>();
useEndingStageAudio();
const j = computed(()=>props.game.nascentJourney);
const ending = computed(()=>j.value.ending);
const gatePlayback = useActorPlayback<boolean>();
const gateAftermath = shallowRef<State>();
watch(() => !!gateAftermath.value, active => emit('outcomeHold', active), { flush: 'sync' });
onBeforeUnmount(() => emit('outcomeHold', false));
const submittedRound = shallowRef<State>();
let gateStart = props.game;
let resumedGate = !!ending.value.snapshot;
const bodyShakes=computed(()=>{
  const {snapshot,rounds}=ending.value;
  return !!(snapshot?.guardPulse && rounds[0] && rounds.length===1 && pulseInBody(snapshot,rounds[0]));
});
const proof = computed(() => proofGate(props.game));
const trial = computed(()=>endingTrialView(props.game));
const legacy = computed(()=>legacyView(props.game));
const preview = computed(()=>!ending.value.snapshot && ending.value.outcome === "none");
const reflecting = computed(() => preview.value && proof.value.byIntent && proof.value.images.length > 0);
const atHome = computed(()=>j.value.location === "home");
const scene = computed(()=>endingScene(gateAftermath.value ?? props.game));
const stayReplay = ref(0);
const film = useCurrentFilm();
const gateResult = computed(() => !!gateAftermath.value && !gatePlayback.frame.value && film?.value?.kind !== "ascend");
const crossingButton = ref<HTMLButtonElement>();
watch(gateResult, visible => {
  if (visible) crossingButton.value?.focus({ preventScroll: true });
}, { flush: "post" });
const water = computed(() => scene.value.pressure === "star" && ["near", "far"].includes(ending.value.snapshot?.projectAnchor ?? ""));
const impact = useActorPlayback<boolean>();
const filmedStay = ref(false);
const openedOnStay = ending.value.outcome === "stay";
const returnedOnMount = ending.value.outcome === "teach";
const arrivedOnMount = ending.value.legacy.landed;
const mailedOnMount = ending.value.legacy.gift !== "none";
const receivedOnMount = ending.value.legacy.recipient !== "none";
const selected = ref(preview.value ? "ending-focus" : "");
const confirm = ref<NascentJourneyMove|null>(null);
const character = computed(()=>heroArt(props.game));
const atBeacon = computed(() => ending.value.outcome === "stay" && j.value.works.plan === "beacon");
const entrance = computed(() => ({x:atBeacon.value ? 20 : 37, y:85}));
const actor = useSceneApproach({animated:()=>true,initial:entrance.value});
const {position,moving,frame,facing} = actor;
const locked = computed(()=>ending.value.outcome === "teach" || ending.value.outcome === "ascend" || !!ending.value.snapshot);
const stage = ref<InstanceType<typeof NarrativeStage>>();
onMounted(() => {
  if (locked.value) return;
  const scene = stage.value?.$el as HTMLElement | undefined;
  scene?.querySelector<HTMLButtonElement>('[data-hotspot="ending-focus"]')?.focus({ preventScroll: true });
});
function leaveOnEscape(event: KeyboardEvent) {
  if (locked.value || selected.value) return;
  event.preventDefault();
  event.stopPropagation();
  emit("close");
}
const humanReply = computed(() => ending.value.outcome === "ascend" && ending.value.legacy.witnessed);
const showHero = computed(()=>!humanReply.value && !(ending.value.outcome === "teach" && ending.value.legacy.recipient !== "none"));
const suPresent = computed(() => atSuWater(props.game));
const suScene = computed(() => {
  if (!suPresent.value) return null;
  const e = ending.value, l = e.legacy;
  if (l.suAfter && e.outcome==="teach" && l.pilot!=="returned" && !l.witnessed) return "desk";
  if (e.outcome === "ascend") {
    if (l.gift !== "none") return null;
    if (l.pact === "together") return "crossing";
  }
  if (preview.value && atHome.value && l.pilot === "returned" && l.chart) return "desk";
  return null;
});
const choosingRecipient = computed(() => ending.value.outcome === "teach" && ending.value.legacy.recipient === "none");
const teachingHandoff = computed(() => ending.value.outcome === "teach" && !ending.value.legacy.witnessed && ending.value.legacy.recipient !== "none" && !ending.value.legacy.suAfter);
const skyOpened = computed(() => ending.value.outcome === "ascend" && !ending.value.legacy.landed);
const openingGate = computed(() => skyOpened.value && !!gatePlayback.frame.value);
const shore = computed(() => ending.value.outcome === "ascend" && ending.value.legacy.landed && !humanReply.value);
const stay = computed(() => ending.value.outcome === "stay");
const stageTitle = computed(()=>gateAftermath.value ? endingTrialView(gateAftermath.value).title : preview.value ? atHome.value ? "古渡静室 · 去留案" : "旧界闸 · 门前勘尺" :
  ending.value.outcome === "none" ? trial.value.title :
  ending.value.outcome === "ascend" && !ending.value.legacy.witnessed ? (shore.value ? (ending.value.legacy.gift === "none" ? "天外江岸 · 第一处渡头" : "回舟离岸") : "门外第一阶") :
  teachingHandoff.value ? "交出去的手稿" : legacy.value.title);
const suAtDesk = computed(() => {
  const l = ending.value.legacy;
  if (!suPresent.value || !preview.value || !atHome.value || !l.chart || l.pilot !== "returned") return "";
  if (publicChartsOnly(props.game)) return l.pact === "map" ? "公印已落，往后的图交给轮值的渡工。" : "过门的事，各走各的。图上还缺个收件的公印，古渡药驿可好？";
  if (suPublicExchange(props.game)) {
    if (l.pact === "map") return "收图的公印已盖好。下趟船到，渡工自会来取。";
    if (l.pact === "together") return "两舟各守一道水。到岸后，请把水深记在公簿上。";
    if (l.pact === "later") return "你先过门。我交完班，循渡标走。";
    return l.chart.handoff === "ready"
      ? "学徒接得了班了。你我各领一舟，同潮起行，还是前后分开走？"
      : "这班船我还得带。天外量得的水深，请交古渡药驿。";
  }
  if (l.pact === "map") return "记得把信寄到古渡药驿啊。等你见着那边的潮，也画一段给我看看。";
  if (l.pact === "together") return "好，一人掌一舟。等都靠了岸，咱们再把图摊到一起。";
  if (l.pact === "later") return "我领完这班船就去。你先找个能靠岸的地方，给我留个记号。";
  return l.chart.handoff === "ready"
    ? "他已经能自己接船了。我想亲眼看看门外第一道潮。你愿意同我去么？"
    : "这一班我还放不下。你过了门，往古渡捎封信吧。我也想知道那边是什么样。";
});
const pactReplies: Partial<Record<NascentJourneyMove,string>> = {
  agreeSuTogether:"一人一舟，同去。",
  agreeSuLater:"我先行，渡头见。",
  agreeSuMap:"好，信就寄到古渡。",
};
const description = computed(() => {
  if (!preview.value) return ending.value.outcome === 'none' ? trial.value.description : legacy.value.description;
  if (reflecting.value && proof.value.next) return '翻到这些旧事，想想还有哪一件愿意亲自做。';
  if (proof.value.direction === 'stay') return '你合上旧卷。再落一笔，便留在此岸。';
  if (atHome.value) return '案上留着巡游带回的物件。可在这里看清此刻的底子，留界立传，或再赴天门。';
  return '门外仍有一步退路。你能在勘尺上预演三关，也能回去更换行装。';
});
const hotspots = computed<SceneHotspot[]>(()=>{
  if (gateAftermath.value || submittedRound.value) return [];
  const focus = ending.value.legacy.suAfter && ending.value.legacy.gift==="none" && !ending.value.legacy.witnessed
    ? afterPage(j.value)?.focus ?? scene.value.focus : scene.value.focus;
  const points: SceneHotspot[] = [teachingHandoff.value
    ? {id:"ending-focus",label:focus,labelOnly:true,x:56,y:68}
    : {id:"ending-focus",label:focus,x:scene.value.x,y:scene.value.y,
       hitArea: (scene.value.prop && !stay.value) || (shore.value && ending.value.legacy.gift === "none")
         ? {x:scene.value.x, y:scene.value.y+8, width:9, height:12}
         : undefined}];
  if (suAtDesk.value) points.push({id:"su-desk",kind:"person",label:"苏婉宁",speech:suAtDesk.value,x:64.5,y:81,hitArea:{x:64.5,y:68.5,width:11,height:25}});
  return points;
});
const rows = computed(()=>[...trial.value.moves,...legacy.value.moves.map(kind=>{
  const [label,detail] = legacyCopy(props.game,kind);return {kind,label,detail};
})].map(row=>({...row,...nascentJourneyQuote(props.game,row.kind)})));
const sceneRows = computed(() => {
  if (selected.value === "su-desk") return reflecting.value && proof.value.next ? [] : rows.value.filter(row => pactReplies[row.kind]);
  const deskRows = suAtDesk.value ? rows.value.filter(row => !pactReplies[row.kind]) : rows.value;
  if (!reflecting.value) return deskRows;
  if (proof.value.next) return [];
  const stay = proof.value.direction === 'stay';
  const available = deskRows.filter(row => !stay || (row.kind !== 'startKnock' && row.kind !== 'proveReturnLine'));
  // Read the decision and its next action before optional preparations.
  const decisive = available.find(row => row.kind === (stay ? 'leaveChronicle' : 'startKnock'));
  return decisive ? [decisive, ...available.filter(row => row !== decisive)] : available;
});
const sceneNote = computed(() => {
  const {snapshot, rounds} = ending.value;
  const last = rounds.at(-1);
  return snapshot && last ? j.value.note.replace(trialPoints(snapshot, rounds.length-1, last.operation, last.score), "") : j.value.note;
});
const receipt = computed(() => {
  if (preview.value || skyOpened.value && suScene.value === "crossing") return "";
  const note = sceneNote.value;
  const clue = description.value;
  return clue && note.endsWith(clue) ? note.slice(0, -clue.length).trim() : note;
});
const lastRound = computed(()=>ending.value.rounds.at(-1));
const phaseNames = ["裂界","护婴","定标"];
function bonusNote(e: EndingState, index: number) {
  if (!e.snapshot) return "";
  const extra = trialBonus(e.snapshot, index, e.rounds[index].operation);
  const lineage = lineageBonus(e.snapshot,index,e.rounds[index].operation);
  const round=e.rounds[index];
  if (!round.operation && e.snapshot.knockRules===2) return "（舍去此关，留在人间）";
  return (extra > 0 ? "（含争渡 " + extra.toFixed(1) + "）" : "") +
    (lineage > 0 ? "（含金丹传承 " + lineage.toFixed(1) + "）" : "") +
    (round.relicAid ? " · 本命器接应" : "") +
    (round.lifeAid ? " · 折寿百年" : "");
}
const key = computed(()=>[ending.value.outcome,ending.value.rounds.length,ending.value.misstep,ending.value.legacy.suAfter,ending.value.legacy.landed,ending.value.legacy.recipient,ending.value.legacy.gift].join("-"));
function choose(id:string){
  confirm.value=null;
  selected.value=id;
  if(id==="su-desk"){actor.walkTo({x:55,y:85},undefined,64.5);return;}
  if (scene.value.pressure === "guard" || skyOpened.value) return;
  actor.walkTo(atBeacon.value ? {x:35,y:67} : {x:Math.min(scene.value.x-13,64),y:85},undefined,scene.value.x);
}
function close(){
  actor.cancel();confirm.value=null; selected.value="";
}
function perform(kind:NascentJourneyMove){
  if (props.busy || !sceneRows.value.some(row=>row.kind===kind && !row.error)) return;
  if ((kind==="startKnock" || kind==="leaveChronicle" || kind==="burnGateLife") && confirm.value!==kind) {confirm.value=kind;return;}
  if (ending.value.snapshot && ending.value.outcome === 'none') submittedRound.value = props.game;
  actor.skip();
  if (selected.value !== "su-desk") close();
  emit("act",{type:"nascentJourney",action:{kind}});
}
watch(() => props.game, (next, before) => {
  const trial = before.nascentJourney.ending;
  const outcome = next.nascentJourney.ending;
  if (film?.value?.kind === "stay") filmedStay.value = true;
  const submitted = submittedRound.value === before;
  submittedRound.value = undefined;
  if (!trial.snapshot && outcome.snapshot) {
    gateStart = before;
    resumedGate = false;
  }
  if (submitted && outcome.outcome === "none" && outcome.rounds.length > trial.rounds.length)
    impact.play([{ value: true, durationMs: 900 }]);
  if (!submitted || !trial.snapshot || trial.outcome !== 'none' || (outcome.outcome !== 'ascend' && outcome.outcome !== 'teach')) return;
  const won = outcome.outcome === 'ascend';
  gateAftermath.value = before;
  if (film?.value?.kind !== "ascend") gatePlayback.play([{ value: true, durationMs: won ? 2800 : 650 }]);
});
watch(() => props.busy, busy => { if (!busy) submittedRound.value = undefined; }, { flush: 'post' });
watch(key,()=>{close();actor.reset(entrance.value);});
</script>
<template>
  <NarrativeStage ref="stage" class="ending-stage" :class="{evaluating:preview, reflecting, reversed: water && !gateAftermath && ending.snapshot?.projectAnchor === 'far', passage: !!gateAftermath}" :stage-key="'ending-'+j.location" @keydown.esc="leaveOnEscape"
    :eyebrow="humanReply ? '人界 · 开信' : shore ? (ending.legacy.gift === 'none' ? '灵界 · 初临异岸' : '灵界 · 送舟') : undefined" :image="gateAftermath ? '/art/nascent-journey/sky-breach.webp' : scene.image" :title="stageTitle" :body="description" :goal="stay || teachingHandoff || receipt || ending.misstep ? '' : description" :hotspots="hotspots"
    :active="selected" :inspector-key="confirm ?? undefined" compact-inspector @select="choose" @close="close">
    <template #world>
      <div class="ending-field" :data-final-exchange="gatePlayback.frame.value || undefined" :data-ascension-flight="openingGate || undefined" :class="[scene.pressure,{misstep:ending.misstep, guided:skyOpened, footfall:shore && !arrivedOnMount && ending.legacy.gift==='none'}]">
        <i v-if="impact.frame.value" :key="ending.rounds.length" class="gate-impact" aria-hidden="true"/>
        <SkyRift v-if="scene.pressure === 'seam' || skyOpened" :beam="skyOpened" :opening="openingGate" :unstable="ending.misstep" />
        <button v-if="openingGate" class="skip-guidance" @click="gatePlayback.stop()">略过接引演出</button>
        <img v-if="scene.pressure==='seam' && ending.snapshot?.breach && breachArt[ending.snapshot.breach.tool]" class="moor-relic breach-relic" :src="'/art/items/'+breachArt[ending.snapshot.breach.tool]+'.webp'" :alt="trial.description">
        <i v-if="scene.pressure==='seam' && ending.snapshot?.breach?.tied" class="seam-line" role="img" aria-label="副绳从手腕牵回旧岸"/>
        <img v-if="scene.pressure==='guard'" class="loose-spirit" :class="{settled:bodyShakes}" :src="characterArt(character,'guard')" :alt="trial.description">
        <i v-if="scene.pressure==='guard' && bodyShakes" class="guard-dust" role="img" aria-label="婴影贴身，靴底石粉向外震出两圈"/>
        <div v-if="scene.pressure==='star' && !gateAftermath && !ending.snapshot?.projectAnchor" class="gate-stars" role="img" aria-label="门前两点反光一明一暗，暗处的归星仍系着旧路"><i/><i/></div>
        <div v-if="scene.pressure==='star' && !gateAftermath && ending.snapshot?.tideWindow" class="shore-echo" :class="{late:ending.snapshot.tideWindow===4}" role="img" :aria-label="trial.description">
          <span>三<i/></span><span>四<i/></span>
        </div>
        <div v-if="suPresent && scene.pressure==='star' && !gateAftermath && ending.legacy.chart && ending.legacy.pact!=='none' && !ending.misstep"
          class="pilot-signal" :class="{across:ending.legacy.pact==='together', high:j.voyage.bank==='orchard'}"
          role="img" :aria-label="(ending.legacy.pact==='together'?'门外侧的测舟':'古渡归航台')+'正送来独航时用过的灯讯'"><i/></div>
        <div v-if="water && !gateAftermath" class="anchor-reading" :class="ending.snapshot?.projectAnchor" aria-hidden="true">
          <span>近渠<i/></span><span>远渠<i/></span>
        </div>
        <ReverseChart :missed="ending.misstep" v-if="scene.pressure==='star' && !gateAftermath && ending.snapshot?.projectAnchor==='mirror'"/>
        <img v-if="scene.pressure==='star' && !gateAftermath && ending.snapshot?.tideWindow && mooringTool(game)" class="moor-relic" :src="mooringTool(game)==='sword'?'/art/items/sword-refined.webp':'/art/items/vial-refined.webp'" alt="出战主器映着岸上的钟声">
        <SuReturnBoat v-if="suPresent && ending.legacy.suAfter && !ending.legacy.witnessed && ending.legacy.gift==='none'" :journey="j"/>
        <SuChartFigure v-if="suScene" class="su-ending-figure" :class="suScene"
          pose="trace"
          :label="suScene==='desk' ? '苏婉宁摊开航图' : '苏婉宁独立校准天外归向'"/>
        <i v-if="!gateAftermath && ending.outcome==='teach' && !returnedOnMount && ending.legacy.recipient==='none'" class="closing-seam" aria-hidden="true"></i>
        <StayEndingMoment v-if="stay" :plan="j.works.plan" :key="stayReplay" :play="(!openedOnStay && !filmedStay) || stayReplay > 0"/>
        <TeachEndingMoment v-if="teachingHandoff" :journey="j" :animate="!receivedOnMount"/>
        <div v-if="shore && ending.legacy.gift === 'none' && !arrivedOnMount" class="landing-ripple" aria-hidden="true"></div>
        <div v-if="shore && ending.legacy.gift !== 'none'" class="outbound-skiff" :class="{departing:!mailedOnMount}">
          <img src="/art/nascent-journey/empty-skiff.webp" alt="归舟载着封好的信匣驶离天外江岸">
          <i aria-hidden="true"></i>
        </div>
        <img v-if="scene.prop && !stay && !teachingHandoff" class="legacy-object" :style="{left:scene.x+'%',top:(scene.y+6)+'%'}" :src="scene.prop" :alt="scene.focus">
        <WalkingActor v-if="showHero" :character="character" :label="game.name" class="ending-hero"
          :position="skyOpened && !openingGate ? { x: 51, y: 41 } : position" :moving="moving" :frame="frame" :facing="facing" :pose="skyOpened ? 'idle' : scene.pressure ? 'guard' : 'idle'"/>

        <aside v-if="!gateAftermath && !submittedRound && !stay && !selected && (receipt || ending.misstep || lastRound && ending.outcome==='none')" class="field-receipt" role="status">
          <strong v-if="lastRound && ending.outcome==='none' && !ending.misstep">{{phaseNames[ending.rounds.length-1]}}已定 · 处置 {{lastRound.operation}} · 关分 {{lastRound.score.toFixed(1)}} / 100</strong>
          {{ending.misstep ? trial.description : receipt}}
        </aside>
        <section v-if="gateResult" class="gate-crossing" aria-labelledby="gate-outcome">
          <small>{{ game.name }}　·　修行 {{ formatLifeMonths(game.month) }}</small>
          <h2 id="gate-outcome">{{ skyOpened ? '三关已过 · 天门开启' : choseToTeach(ending) ? '三关已过 · 循索归来' : '天门合拢 · 携记归来' }}</h2>
          <p>{{ sceneNote }}</p>
          <small v-if="game.injury > gateStart.injury">伤势 +{{ game.injury - gateStart.injury }}</small>
          <small v-if="gateStart.growth.medicines.spirit > game.growth.medicines.spirit">{{ resumedGate ? '续档后' : '叩门期间' }}养神丹 −{{ gateStart.growth.medicines.spirit - game.growth.medicines.spirit }}</small>
          <details>
            <summary>叩门得失 · {{ phaseNames.slice(0, ending.rounds.length).join('、') }}</summary>
            <p v-for="(round,index) in ending.rounds" :key="index">{{ phaseNames[index] }} · 关分 {{ round.score.toFixed(1) }} / 100{{ bonusNote(ending,index) }}</p>
          </details>
          <button ref="crossingButton" @click="gateAftermath = undefined">{{ skyOpened ? '走向门外第一阶' : '回到人间' }}</button>
        </section>
      </div>
      <button v-if="!locked" class="out-of-ending" @click="emit('close')">{{preview?'再游历一程':'回到人间继续游历'}}</button>
    </template>
    <template #notes><p v-for="line in legacy.review" :key="line">{{line}}</p></template>
    <template v-if="confirm">
      <p v-if="confirm==='burnGateLife'">腕上血光只够引路一次。{{gateLifeNotice(game)}}放手便可保住余寿，退回人间传法。</p>
      <p v-else>{{confirm==='startKnock'?'跨过门槛会另存一份「正式叩门前」存档。三关沿用入门时的装配、伤势和准备。' + (proof.direction === 'teach' ? '你已决意循原路回人间亲授所学。' : '失手退回人界后，将亲自传法。'):'将此生正式记为留界立传。结卷后仍可回人间自由游历，此生的去留决定就此写定。'}}</p>
      <button :disabled="busy" :data-journey-action="confirm" data-confirm-ending @click="perform(confirm)">{{confirm==='burnGateLife'?'折寿百年 · 接回真岸':confirm==='startKnock'?'封存门前档 · 正式叩门':'落印 · 留界立传'}}</button>
      <button @click="confirm=null">收手再想想</button>
    </template>
    <template v-else>
      <HeartImages v-if="preview && selected!=='su-desk'" :game="game" :busy="busy" @act="emit('act', $event)" />
      <button v-if="selected!=='su-desk' && suAtDesk && !(reflecting && proof.next)" @click="choose('su-desk')">{{ suPublicExchange(game) ? "与苏婉宁交接公图" : "与苏婉宁商量去留" }}</button>
      <button v-if="selected==='su-desk' && !sceneRows.length" @click="choose('ending-focus')">回到书案</button>
      <p v-if="!preview && ending.outcome==='none'" class="field-tell">{{trial.description}}</p>
      <p v-if="ending.outcome!=='none'" class="field-tell">{{legacy.description}}</p>
      <RoadMemories v-if="stay" :key="stayReplay" :game="game" />
      <button v-if="stay" @click="close(); stayReplay++">重看少年这一幕</button>
      <component v-if="sceneRows.length" :is="preview && !reflecting && selected!=='su-desk' ? EndingPreview : 'div'" v-bind="preview && !reflecting && selected!=='su-desk' ? { game } : undefined">
        <div class="ending-options" :class="{ 'gift-options': shore && ending.legacy.gift==='none', 'knock-options': preview && !atHome, 'trial-options': !preview && ending.outcome==='none', 'recipient-options': choosingRecipient, 'pact-replies': selected==='su-desk' }">
          <article v-for="row in sceneRows" :key="row.kind">
            <button :data-journey-action="row.kind" :disabled="busy || !!row.error" @click="perform(row.kind)">{{selected==='su-desk' && !publicChartsOnly(game) ? pactReplies[row.kind] : row.label}}<small v-if="row.months"> · {{row.months}}月</small></button>
            <p v-if="row.detail && selected!=='su-desk'">{{row.detail}}</p><p v-if="row.error" class="blocked">{{row.error}}</p>
          </article>
        </div>
      </component>
      <p v-if="preview && atHome && selected!=='su-desk' && (!reflecting || (!proof.next && proof.direction !== 'stay'))">从古渡沿旧界闸云路去门前勘尺。</p>
      <details v-if="selected!=='su-desk' && reflecting && !proof.next && proof.direction !== 'stay'" class="knock-preparations">
        <summary>查看行装与三关推演</summary>
        <EndingPreview :game="game" />
      </details>
      <details v-if="ending.rounds.length"><summary>三关得分</summary><p v-for="(round,i) in ending.rounds" :key="i">{{phaseNames[i]}} · 临场 {{round.operation}} · 此关 {{round.score.toFixed(1)}}{{bonusNote(ending,i)}}</p></details>

    </template>
  </NarrativeStage>
</template>
<style scoped src="./ending-stage.css"></style>
