<script setup lang="ts">
import {yuArchive} from "../timeline/cultivators";
import FrontierStones from "./FrontierStones.vue";
import FerryPassageProps from "./FerryPassageProps.vue";
import CompletionWorld from "../nascent-journey/CompletionWorld.vue";
import SideClosureProps from "./SideClosureProps.vue";
import { foundationCompanionArt } from "./companion-art";
import { routeCompanionPresent } from "./presence";
import {useActorPlayback} from "../presentation/actor-action/use-actor-playback";
import {foundationSpeakerFoot} from "../scene2d/actor-anchors";
import { computed, ref, watch } from 'vue';
import type { State } from '../world';
import LongwindCurrents from "./LongwindCurrents.vue";
import { expectedMove } from "./tactics";
import { challenges, formationOpponent } from './content';
import WalkingActor from '../scene2d/WalkingActor.vue';
import { useSceneApproach } from '../scene2d/use-scene-approach';
import { foundationArrivalPoint, wellSideFoot } from './scene-approach';
import type { Destination } from './state';
import type { Point } from '../scene2d/navigation';
import { characterArt, heroArt, itemArt } from '../presentation/art';
import { foundationSiteState, foundationCompanionPresent, foundationSceneSnapshot, foundationSceneTransition, foundationPerformanceFrames, type FoundationPerformance } from './scene-performance';
const props=defineProps<{game:State;mode:string;arrivalFrom?:Destination;showRescueSignal?:boolean;estatePose?:"work"|"travel";atEstateChannel?:boolean;innAtGate?:boolean;atFerrySide?:boolean;inInfirmary?:boolean;inWellRoom?:boolean;frontierLeaf?:boolean;companionTarget?:string;companionSelected?:boolean;packVisible?:boolean;packOpen?:boolean;busy?:boolean}>();
const emit=defineEmits<{start:[]; talk:[]; pack:[]}>();
const walkReady=ref(false);
function arrivalPoint(from: Destination, to: Destination) {
  return to === "ferry" && props.game.foundationJourney.ferry === 1
    ? { ...wellSideFoot }
    : from === to && to !== "home" && to !== "snow" ? {x:24,y:88} : foundationArrivalPoint(from, to);
}
const approach=useSceneApproach({animated:()=>walkReady.value && props.game.social.gender==='male',initial:arrivalPoint(props.arrivalFrom ?? 'home',props.game.foundationJourney.location)});
const {position,moving,frame:walkFrame,facing}=approach;
function approachObject(point: Point, arrived?: () => void, faceX?: number) {
  skip();
  approach.walkTo(point, arrived, faceX);
}
function cancelMovement(){approach.cancel();}
watch(()=>props.game,()=>approach.cancel());
watch([()=>props.game.foundationJourney.location,()=>props.mode],([next],[previous])=>approach.reset(arrivalPoint(previous,next)));
const playback=useActorPlayback<{kind:FoundationPerformance;index:number}>();
const sequence=computed(()=>playback.frame.value?.kind);
const index=computed(()=>playback.frame.value?.index ?? 0);
const frame=computed(()=>sequence.value ? foundationPerformanceFrames[sequence.value][index.value] : undefined);
const pulseContact = computed(() => sequence.value === 'estatePulse' && index.value > 0 && props.game.social.gender === 'male');
const arrayBattle=computed(()=>{const id=props.game.foundationJourney.duel?.id;return id && id !== 'application' && formationOpponent(id) ? challenges[id].foe : '';});
const site=computed(()=>foundationSiteState(props.game,props.mode));
const companion=computed(()=>foundationCompanionPresent(props.game,props.mode));
const companionFoot = computed(() => {
  const q = props.game.foundationJourney;
  if (q.location === "estate" && !props.atEstateChannel) return props.estatePose === "travel" ? { x: 83, y: 93 } : { x: 85, y: 90 };
  if (q.location === "ferry" && q.ferry === 1) return { x: 75, y: 87 };
  if (q.location === "frontier" && q.rescue === 4) return { x: 68, y: 86 };
  if (!routeCompanionPresent(props.game) || q.location === "snow") return foundationSpeakerFoot;
  // Resuming the outer fight returns the player to the left bank at x=24.
  return q.location === "frontier" ? { x: 10, y: 86 } : { x: 28, y: 88 };
});
const companionArt=computed(()=>foundationCompanionArt(props.game, frame.value?.companion ?? props.estatePose));
const propArt=computed(()=> {
  const key=frame.value?.prop;
  return key ? itemArt(key==='manual' ? props.game.foundationJourney.inheritance : key) : undefined;
});
const skip=playback.stop;
function play(kind:FoundationPerformance){
 skip();approach.cancel();
 if(playback.reduced.value || document.hidden)return;
 playback.play(foundationPerformanceFrames[kind].map((_,index)=>({value:{kind,index},durationMs:850})));
 emit('start');
}
let saved=foundationSceneSnapshot(props.game);
watch(()=>foundationSceneSnapshot(props.game), next=>{
  const kind=foundationSceneTransition(saved,next);saved=next;
  if(next.duel){skip();return;}
  if(kind && props.mode==='journey')play(kind);else skip();
});
watch(()=>props.mode,skip);
defineExpose({skip,approachObject,cancelMovement});
</script>
<template>
  <div  class="foundation-world" :data-performance="sequence" :data-phase="index">
    <img v-if="inInfirmary && !yuArchive(game)" class="infirmary-brother" :src="characterArt('yuqing')" alt="郁青在药案旁陪着姐姐" />
    <img v-else-if="inInfirmary" class="infirmary-letter" src="/art/items/family-letter.webp" alt="郁家两封旧信" />
    <FrontierStones v-if="mode === 'journey' && game.secretPact.site === 'away' && game.foundationJourney.location === 'frontier' && game.foundationJourney.rescue < 2 && !game.foundationJourney.duel" :route="game.foundationJourney.growth.routes.frontier" :floating-leaf="frontierLeaf" />
    <FerryPassageProps v-if="mode === 'journey' && game.secretPact.site === 'away' && !inInfirmary && !inWellRoom && game.foundationJourney.location === 'ferry' && game.foundationJourney.ferry >= 3 && !game.foundationJourney.duel" :outcome="game.foundationJourney.ferryOutcome" :game="game" />
    <SideClosureProps v-if="mode==='journey' && !atEstateChannel && (game.foundationJourney.location!=='inn' || (innAtGate && game.foundationJourney.sides.inn.outcome==='leave'))" :game="game" />
    <CompletionWorld v-if="mode === 'journey' && game.foundationJourney.location === 'estate' && !game.foundationJourney.duel && game.secretPact.site === 'away' && game.nascentJourney.works.plan === 'lamp' && game.nascentJourney.fullWorks.phase === 3" :j="game.nascentJourney" site="estate" :near-forge="false" :at-quay="false" />
    <div v-if="game.secretPact.site === 'away' && site.estate && !atEstateChannel" class="estate-channel site-result" role="img" aria-label="老根下已露出的育苗细渠与木签"><i></i><i></i><i></i><b></b><b></b></div>
    <div v-if="game.secretPact.site === 'away' && site.snow" class="snow-guide site-result" role="img" aria-label="已经试通的西门绳槽留引"><i></i><i></i><i></i><span></span></div>
    <div v-if="game.secretPact.site === 'away' && site.well && !atFerrySide && !inWellRoom" class="well-opening site-result" role="img" aria-label="石偶身后亮起的传承室入口"><span></span></div>
    <div v-if="game.secretPact.site === 'away' && site.circulation" class="settled-circulation site-result" role="img" aria-label="归于平稳的古道周天灵流"><i></i><i></i><i></i></div>
    <LongwindCurrents v-if="game.foundationJourney.duel?.id === 'culmination' && game.foundationJourney.duel.ruleset === 2" :current="expectedMove(game)" />
    <div v-else-if="arrayBattle" class="battle-array" role="img" :aria-label="arrayBattle+'的阵纹'"><i></i><i></i><i></i><span></span></div>
    <template v-if="!game.foundationJourney.duel">
    <img v-if="pulseContact" class="estate-pulse-contact" src="/art/foundation-growth/cen-ji-pulse.webp" alt="岑霁以两指搭在你的腕脉上" />
    <WalkingActor v-show="!pulseContact" class="foundation-player" :character="heroArt(game)" :pose="frame?.pose || 'idle'" :label="game.name" :position="position" :moving="moving" :frame="walkFrame" :facing="facing" @ready="walkReady=$event" />
    <button v-if="packVisible && !pulseContact" class="traveller-pack" type="button" data-hotspot="prepare"
      :style="{left:position.x+'%',top:position.y+'%', '--belt-side': facing < 0 ? 1 : -1}"
      aria-label="随身行囊" :aria-pressed="!!packOpen" :disabled="busy" @click="emit('pack')">
      <img src="/art/initiation/ferry-herb-pouch.webp" alt="" /><span>随身行囊</span>
    </button>
    <component v-if="companion" :is="companionTarget ? 'button' : 'div'" class="companion-figure"
      :style="{left:companionFoot.x+'%',bottom:(100-companionFoot.y)+'%'}"
      :type="companionTarget ? 'button' : undefined" :data-hotspot="companionTarget ? 'encounter' : undefined"
      :aria-label="companionTarget" :aria-pressed="companionTarget ? companionSelected : undefined"
      :disabled="companionTarget && busy || undefined" @click="companionTarget && emit('talk')">
      <img class="foundation-companion" :style="{transform:position.x < companionFoot.x ? 'scaleX(-1)' : undefined}" :src="companionArt" :alt="game.social.gender === 'female' ? '尹照川在现场' : game.foundationJourney.heroine.meeting==='none' ? '青嶂勘路人正在测路' : '苏婉宁在现场'" />
      <span v-if="companionTarget" class="companion-name">{{ companionTarget }}</span>
    </component>
    <div v-if="sequence && frame?.prop" class="performance-prop" :style="{left:(position.x+8)+'%'}" :class="[`prop-${frame?.prop}`,`phase-${index}`]" aria-hidden="true">
      <span class="prop-halo"></span><img v-if="propArt" :src="propArt" alt="" />
    </div>
    <div v-if="sequence==='supply' || (mode==='journey' && game.foundationJourney.location==='frontier' && game.foundationJourney.heroine.supplied && game.foundationJourney.rescue<4 && !showRescueSignal)" class="rescue-line" aria-label="已送达补给的归绳"><span></span></div>
    <div v-if="frame" class="performance-caption" role="status"><span>{{frame.label}}</span><button v-if="sequence!=='snowLine'" @click="skip">跳过演出</button></div>
    </template>
  </div>
</template>
<style scoped>
.foundation-world {position:absolute;inset:0;pointer-events:none;--field-actor-height:clamp(260px,32vh,380px);}
.site-result {position:absolute;pointer-events:none;}
.infirmary-brother {position:absolute;left:63%;bottom:20%;height:calc(var(--field-actor-height) * .82);width:18%;object-fit:contain;object-position:bottom;transform:translateX(-50%);filter:drop-shadow(0 5px 5px #30271e60);}
.estate-channel {left:61%;bottom:12%;width:14%;height:5%;transform:rotate(9deg);background:radial-gradient(ellipse,#bbd7cc28,transparent 70%);}
.estate-channel i {position:absolute;left:10%;top:50%;width:30%;height:2px;background:linear-gradient(90deg,transparent,#d1e4d348,transparent);border-radius:50%;}
.estate-channel i:nth-child(2){left:40%;top:64%;width:32%;}.estate-channel i:nth-child(3){left:55%;top:34%;width:20%;}
.estate-channel b {position:absolute;left:-12%;bottom:90%;width:5px;height:12px;background:linear-gradient(90deg,#685a3e,#a9966e,#706044);transform:rotate(-14deg);box-shadow:1px 2px 2px #161f1999;}
.estate-channel b:last-child {left:-3%;bottom:110%;height:9px;transform:rotate(8deg);}
.snow-guide {left:35%;bottom:20%;width:8%;height:3%;transform:rotate(-12deg);filter:drop-shadow(0 2px 1px #17201b99);}
.snow-guide span {position:absolute;left:3%;right:2%;bottom:30%;height:2px;background:linear-gradient(90deg,#8b7960,#b3a184,#8c7b62);border-radius:50%;transform:rotate(2deg);}
.snow-guide i {position:absolute;bottom:0;left:0;width:4px;height:12px;background:linear-gradient(90deg,#665b4c,#9e9076,#645a4b);transform:rotate(-9deg);}
.snow-guide i:nth-child(2){left:50%;height:9px;}.snow-guide i:nth-child(3){left:100%;height:11px;}
.well-opening {left:56%;bottom:22%;width:13%;height:31%;border:10px ridge #7d827b;border-bottom:0;border-radius:45% 45% 0 0;background:radial-gradient(ellipse at bottom,#e8d9a7bb,#52665d99 48%,#11211cf0 85%);box-shadow:0 0 36px #bce9bd35,inset 0 0 22px #000a;}
.well-opening span {position:absolute;left:-20%;right:-20%;bottom:-20%;height:20%;background:repeating-linear-gradient(#8d978b 0 4px,#363d34 5px 10px);transform:perspective(80px) rotateX(35deg);}
.settled-circulation {left:42%;bottom:18%;width:31%;height:16%;}
.settled-circulation i {position:absolute;inset:0;border:2px solid #c4d7b08c;border-radius:50%;box-shadow:0 0 12px #afc9ac33;}
.settled-circulation i:nth-child(2){inset:18%;}.settled-circulation i:nth-child(3){inset:36%;}
.battle-array {position:absolute;left:58%;top:47%;width:20%;height:17%;filter:drop-shadow(0 0 10px #bdddc33b);pointer-events:none;}
.battle-array i {position:absolute;inset:0;border:2px solid #c1d5acb8;border-radius:50%;background:radial-gradient(ellipse,#b1d2b51a,transparent 70%);}
.battle-array i:nth-child(2){inset:18%;border-style:dashed;transform:rotate(-8deg);}
.battle-array i:nth-child(3){inset:34%;border-color:#d8d9b9a8;}
.battle-array span {position:absolute;left:34%;top:29%;width:32%;height:42%;border:1px solid #d5e0bb99;transform:rotate(12deg);}
.battle-array b {position:absolute;left:50%;top:-24%;transform:translateX(-50%);white-space:nowrap;font-weight:400;font-size:14px;color:#f0e5c7;text-shadow:0 2px 4px #07150d;background:#12281cbb;padding:3px 9px;border-bottom:1px solid #baaa7e88;}
.estate-pulse-contact {position:absolute;left:42%;bottom:12%;height:var(--field-actor-height);max-width:34%;object-fit:contain;object-position:bottom;transform:translateX(-50%);filter:drop-shadow(0 9px 7px #18221f66);}
.traveller-pack { position:absolute; z-index:3; width:calc(var(--field-actor-height) * .15); height:calc(var(--field-actor-height) * .16);
  padding:0; border:0; background:transparent; box-shadow:none; pointer-events:auto;
  transform:translate(calc(-50% + var(--belt-side) * var(--field-actor-height) * .05), calc(-1 * var(--field-actor-height) * .65)); }
.traveller-pack img { width:100%; height:100%; object-fit:contain; filter:drop-shadow(1px 2px 1px #322c23aa); }
.traveller-pack span { position:absolute; left:50%; top:100%; transform:translateX(-50%); white-space:nowrap; visibility:hidden; color:#fff1cc; background:#142a20ee; padding:2px 6px; }
.foundation-world .traveller-pack:focus-visible { outline:none; }
.traveller-pack:is(:hover,:focus-visible) span { visibility:visible; }
.traveller-pack:focus-visible span { text-decoration:underline; text-underline-offset:3px; }
.traveller-pack:focus-visible img { filter:drop-shadow(0 0 2px #fff3ca); }
.foundation-player {z-index:2;width:calc(var(--field-actor-height) * .75);height:var(--field-actor-height);}
.companion-figure {position:absolute;transform:translateX(-50%);width:calc(var(--field-actor-height) * .75);height:var(--field-actor-height);padding:0;margin:0;border:0;background:transparent;box-shadow:none;}
.foundation-world button.companion-figure:focus-visible { outline:none; }
.companion-figure:focus-visible .companion-name { text-decoration:underline; text-underline-offset:3px; }
button.companion-figure {pointer-events:auto;cursor:pointer;}
.foundation-companion {display:block;width:100%;height:100%;object-fit:contain;object-position:bottom;filter:drop-shadow(0 14px 12px #0009);}
.companion-name {visibility:hidden;position:absolute;left:50%;bottom:0;transform:translateX(-50%);white-space:nowrap;color:#f7e9ca;background:#17271fe6;padding:2px 8px;}
.companion-figure:is(:hover,:focus-visible) .companion-name {visibility:visible;}
.performance-prop {position:absolute;left:29%;bottom:24%;width:90px;height:90px;display:grid;place-items:center;}
.performance-prop img {position:relative;width:100%;height:100%;object-fit:contain;filter:drop-shadow(0 4px 6px #000a);}
.prop-halo {position:absolute;inset:-15px;border:1px solid #dfd5a3aa;border-radius:50%;background:radial-gradient(ellipse,#d7d6a02e,transparent 70%);animation:light-breathe 850ms ease-in-out alternate infinite;}
.prop-map {bottom:32%;width:100px;height:100px;transition:transform 350ms ease,opacity 350ms ease;}
.prop-map.phase-0 {transform:rotate(-12deg) scale(.85);}
.prop-map.phase-1 {transform:rotate(0) scale(1.05);}
.prop-map.phase-2 {transform:translateY(16px) rotate(8deg) scale(.7);opacity:.75;}
.rescue-line {position:absolute;left:32%;right:22%;bottom:19%;height:30px;border-bottom:3px solid #af9160;transform:rotate(-7deg);filter:drop-shadow(0 3px 2px #000);}
.rescue-line span {display:block;width:20px;height:20px;background:#e5d3a6;border:3px double #5c452a;transform:rotate(45deg);margin:15px 0 0 65%;}
.performance-caption {position:absolute;left:25%;bottom:4%;display:flex;align-items:center;gap:24px;padding:10px 18px;background:#0b231eee;border:1px solid #bfa673;color:#f4e7ca;pointer-events:auto;z-index:4;}
.performance-caption button {background:transparent;color:inherit;border:1px solid #a99770;padding:8px 12px;min-height:40px;cursor:pointer;}
@keyframes light-breathe {from {opacity:.35;transform:scale(.9);}to {opacity:1;transform:scale(1.1);}}
@media(prefers-reduced-motion:reduce){.prop-halo {animation:none;}.prop-map {transition:none;}}
@media(max-width:900px){.foundation-world {--field-actor-height:190px;}}
</style>
<style scoped>
.infirmary-letter{position:absolute;left:61%;bottom:43%;width:8%;pointer-events:none;filter:drop-shadow(0 6px 4px #21170e88)}
@media(prefers-reduced-motion:no-preference){
.infirmary-letter{animation:lay-letter .65s ease-out}
@keyframes lay-letter{from{opacity:0;transform:translateY(-40%) rotate(-14deg)}}
}
</style>
