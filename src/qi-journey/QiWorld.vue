<script setup lang="ts">
import {useActorPlayback} from "../presentation/actor-action/use-actor-playback";
import { computed, ref, watch } from 'vue';
import type { State } from '../core';
import ValleySpring from './ValleySpring.vue';
import CombatField from '../scene2d/combat/CombatField.vue';
import WalkingActor from '../scene2d/WalkingActor.vue';
import { useSceneApproach } from '../scene2d/use-scene-approach';
import type { Point } from '../scene2d/navigation';
import { heroArt, heroBattlePose } from '../presentation/art';
import { qiExpectedMove } from './tactics';
import { qiEnemy } from './rules';
import { qiSceneSnapshot, qiSceneTransition, qiActionBeats, type QiSceneCue } from './scene-performance';
const props=defineProps<{game:State;harvestDisabled?:boolean;art?:import("../combat").CombatArt}>();
const field=ref<HTMLElement>();
const emit=defineEmits<{performed:[];harvest:[]}>();
const playback=useActorPlayback<{cue:QiSceneCue;index:number}>();
const cue=computed(()=>playback.frame.value?.cue);
const beatIndex=computed(()=>playback.frame.value?.index ?? 0);
const walkReady=ref(false), actionFailed=ref(false);
const walk=useSceneApproach({animated:()=>props.game.realm===0 && props.game.social.gender==='male' && walkReady.value,initial:{x:30,y:87}});
const beat=computed(()=>cue.value ? qiActionBeats(cue.value)[beatIndex.value] : undefined);
const actionFrame=computed(()=>props.game.social.gender==='male' && props.game.realm===0 && !actionFailed.value ? beat.value?.frame : undefined);
const actionStyle=computed(()=>({backgroundPosition:`${((actionFrame.value??0)%4)*100/3}% ${Math.floor((actionFrame.value??0)/4)*100}%`}));
const approach=(point:Point,arrived?:()=>void,faceX?:number)=>{
  stop();
  // Market figures use pixel-sized art: keep their hands within reach at every desktop width.
  const width=field.value?.getBoundingClientRect().width;
  const target=faceX===19 && width ? {...point,x:19+(width<=900?76:104)/width*100} : point;
  walk.walkTo(target,arrived,faceX);
};
const hidden=playback.hidden;
const enemy=computed(()=>qiEnemy(props.game));
const q=computed(()=>props.game.qiJourney);
const pose=computed(()=>beat.value?.pose ?? (q.value.duel ? heroBattlePose(q.value.duel.effect) : 'idle'));
const combat=computed(()=>q.value.duel && enemy.value ? {id:`qi-${q.value.gates}-${q.value.node}-${enemy.value.identity}`,turn:q.value.duel.turn,player:q.value.duel.hp,enemy:q.value.duel.enemy,enemyName:enemy.value.name,tell:qiExpectedMove(props.game,enemy.value.identity,enemy.value.pattern),enemyImage:q.value.trial?enemy.value.image:`/art/scene2d/${enemy.value.identity}-v1.png`,effect:q.value.duel.effect,fieldwork:!!q.value.valleyTrial && q.value.duel.effect==='none'} : null);
const material=computed(()=>`/art/qi-progression/${(cue.value?.kind==='refine' ? q.value.gates-1 : q.value.gates) ? 'condensed-essence' : 'dew-herb'}.webp`);
const stop=playback.stop;
watch(()=>qiSceneSnapshot(props.game),(next,previous)=>{
  const transition=qiSceneTransition(previous,next);
  stop();
  if(!transition || transition.kind==='exchange' || document.hidden || playback.reduced.value)return;
  walk.cancel();
  const beats=qiActionBeats(transition);
  playback.play(beats.map((_,index)=>({value:{cue:transition,index},durationMs:beats.length>1?700:1800})));
  if(['material','refine','retreat','victory'].includes(transition.kind))emit('performed');

});
defineExpose({stop,approach,cancel:walk.cancel,skip:walk.skip,reset:walk.reset});
</script>
<template>
  <div ref="field" class="qi-field" :data-trial-opponent="q.duel && q.trial ? enemy?.identity : undefined" :class="{'is-fighting':q.duel, 'has-current':q.node===2,'qi-paused':hidden,'python-lured':q.valleyTrial?.lured}" :data-cue="cue?.kind || ''" :data-beat="beatIndex">
    <div v-if="cue?.kind==='refine'" class="refine-current" :style="{left:walk.position.value.x+'%',top:walk.position.value.y+'%'}" aria-hidden="true"><i></i><i></i><i></i></div>
    <div v-if="q.node===2" class="spirit-current" aria-hidden="true"><i></i><i></i><i></i></div>
    <WalkingActor v-if="!q.duel && actionFrame===undefined" :character="heroArt(game.social.gender,game.realm)" :label="game.name" :position="walk.position.value" :moving="walk.moving.value" :frame="walk.frame.value" :facing="walk.facing.value" :pose="pose" @ready="walkReady=$event" />
    <div v-if="!q.duel && actionFrame!==undefined" class="qi-action-actor" :style="{left:walk.position.value.x+'%',top:walk.position.value.y+'%',...actionStyle}" role="img" :aria-label="beat?.label"><img src="/art/scene2d/hero-actions-v1.png" alt="" @error="actionFailed=true" /></div>
    <ValleySpring :disabled="harvestDisabled" @harvest="emit('harvest')" v-if="q.valleyTrial" :game="game" />
    <CombatField :realm="game.realm" :art="art" :snapshot="combat" :hero="heroArt(game.social.gender,game.realm)" :hero-name="game.name" />
    <div v-if="q.essence || (cue?.kind==='refine' && beat?.material)" class="field-material" :class="{'material-arrives':cue?.kind==='material'}">
      <img :src="material" :alt="material.includes('condensed') ? '凝元晶髓' : '凝露草'" />
      <span>{{material.includes('condensed') ? '凝元晶髓' : '凝露草'}} · {{cue?.kind==='refine' ? '化入灵息' : '待炼化'}}</span>
    </div>
    <div v-if="walk.moving.value" class="field-caption" role="status"><span>沿山道走近</span><button @click.stop="walk.skip">略过走近</button></div>
    <div v-if="cue" class="field-caption" role="status"><span>{{beat?.label}}</span><button v-if="cue.kind!=='exchange'" @click.stop="stop">跳过演出</button></div>
  </div>
</template>
<style scoped>
.refine-current{position:absolute;width:150px;height:220px;transform:translate(-50%,-100%)}.refine-current i{position:absolute;inset:30% -10% 0;border:1px solid #a7cbb280;border-radius:50%;animation:qi-breathe 1.4s ease-out both}.refine-current i:nth-child(2){inset:10% 8% 8%;animation-delay:.2s}.refine-current i:nth-child(3){inset:0 20% 20%;animation-delay:.4s}
.qi-action-actor{position:absolute;width:195px;height:260px;transform:translate(-50%,-100%);background-image:url(/art/scene2d/hero-actions-v1.png);background-size:400% 200%;filter:drop-shadow(0 10px 8px #0008)}.qi-action-actor img{width:1px;height:1px;opacity:0}
.qi-field{position:absolute;inset:0;pointer-events:none;--qi-glow:#9ee6cb}
.field-material span{white-space:nowrap;background:#102b24db;color:#fff0c7;padding:5px 12px;border-bottom:1px solid #c2a974;font-size:14px}
.field-material{position:absolute;left:49%;bottom:24%;display:flex;flex-direction:column;align-items:center;gap:8px}
.field-material img{width:100px;height:100px;object-fit:contain;filter:drop-shadow(0 0 16px #acdabd88)}
.material-arrives{animation:qi-material 1.2s ease-out}
.field-caption{position:absolute;bottom:7%;left:38%;transform:translateX(-50%);display:flex;align-items:center;gap:16px;padding:10px 16px;background:#102b24ee;border:1px solid #bca26b99;color:#f4ead3;white-space:nowrap}
.field-caption button{pointer-events:auto;background:transparent;color:inherit;border:1px solid #bca26b;padding:7px 12px;cursor:pointer}
.spirit-current{position:absolute;left:42%;top:35%;width:23%;height:39%;transform:rotate(-15deg)}
.spirit-current i{position:absolute;inset:0;border:2px solid #b6e9d477;border-radius:50%;box-shadow:0 0 20px #9ee6cb22;animation:qi-current 3s ease-in-out infinite}.spirit-current i:nth-child(2){inset:12%;animation-delay:-1s}.spirit-current i:nth-child(3){inset:24%;animation-delay:-2s}
@keyframes qi-breathe{from{opacity:0;transform:scale(.6)}to{opacity:1;transform:scale(1)}}
@keyframes qi-material{from{opacity:0;transform:translateY(24px)}to{opacity:1;transform:translateY(0)}}@keyframes qi-current{50%{opacity:.35;transform:scale(.9)}}
.qi-paused *{animation-play-state:paused!important}
@media(prefers-reduced-motion:reduce){.qi-field *{animation:none!important}}
@media(max-width:900px){.qi-action-actor{width:143px;height:190px}.field-material{bottom:48%}.field-caption{bottom:46%;left:45%;max-width:85%;white-space:normal}}
</style>

<style scoped>
@media (min-width: 901px) {
  .qi-field[data-trial-opponent="spring-python"] :deep(.combat-player) {
    bottom: var(--spring-bank-bottom);
    height: 34%;
    left: 25%;
  }
}
/* Set the coil into the shallows; leave room below the tail for field commands. */
.qi-field[data-trial-opponent="spring-python"] :deep(.combat-enemy) {
  right: 20%;
  bottom: var(--spring-bank-bottom, max(36%, 324px));
  height: 24%;
  width: 19%;
  filter: drop-shadow(1px 3px 2px #16282180);
  transition:right .45s ease-out;
}
.qi-field[data-trial-opponent="spring-python"] :deep(.enemy-hit[data-phase="impact"] .combat-enemy) {
  filter: brightness(1.3) drop-shadow(1px 3px 2px #16282180);
}
.qi-field[data-trial-opponent="spring-python"] :deep(.combat-enemy::before) {
  content: "";
  position: absolute;
  bottom: 24%;
  width: min(65%, 18vh);
  height: 8%;
  background: radial-gradient(ellipse, #183d3799 15%, #5f948c55 56%, #cbede470 65%, transparent 72%);
}
.qi-field[data-trial-opponent="spring-python"] :deep(.combat-enemy img) {
  /* The leading coil breaks the surface while the lower tail shows through water. */
  mask-image: linear-gradient(to bottom, black 64%, #000e 70%, #0009 83%, #0005 100%);
}
.qi-field[data-trial-opponent="spring-python"] :deep(.combat-enemy .combat-name) {
  bottom: 100%;
}
.python-lured:has([data-lure="swim"],[data-lure="downstream"]) :deep(.combat-enemy) {
  translate: 10vw 1vh;
  scale: .8;
  transition: translate .8s ease-in-out, scale .8s;
}
.python-lured:has([data-lure="swim"],[data-lure="downstream"]) :deep(.combat-enemy img) {scale: -1 1;}
.qi-field:has([data-lure="cast"]) :deep(.combat-player [data-character="hero-male-qi"]) {
  background: url(/art/scene2d/hero-actions-v1.png) 100% 0 / 400% 200% no-repeat;
  width: auto; aspect-ratio: 3/4;
}
.qi-field:has([data-lure="cast"]) :deep(.combat-player [data-character="hero-male-qi"] img) {visibility:hidden;}
.python-lured:has([data-lure="swim"]) :deep(.combat-enemy img) { animation: follow-bait .82s ease-in-out; transform-origin:55% 76%; }
.qi-field:has([data-lure="eddy"]) :deep(.combat-enemy img) {rotate:-5deg;transform-origin:75% 82%;transition:rotate .32s ease-out;}
.qi-field:has([data-lure="snap"],[data-lure="bank"]) :deep(.combat-enemy) {
  right:44%; transition:right .42s cubic-bezier(.28,.7,.2,1);
}
.qi-field:has([data-lure="snap"],[data-lure="bank"]) :deep(.combat-enemy img) {
  translate:-6% 17%; rotate:-28deg; scale:1 .78; transform-origin:75% 84%;
}
@keyframes follow-bait { 0% {scale:1 1} 32% {scale:-.74 .92;rotate:3deg} 66% {scale:-1.06 .9;rotate:-3deg} 100% {scale:-1 1} }
@media(prefers-reduced-motion:reduce){.qi-field :deep(.combat-enemy),.qi-field :deep(.combat-enemy img){transition:none!important}}
</style>
