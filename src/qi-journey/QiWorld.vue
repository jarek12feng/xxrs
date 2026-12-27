<script setup lang="ts">
import {useActorPlayback} from "../presentation/actor-action/use-actor-playback";
import { computed, ref, watch } from 'vue';
import type { State } from '../core';
import VaultResponse from './VaultResponse.vue';
import { learnedSign } from "./vault-trail";
import { vaultBeat } from './vault-bell';
import ValleySpring from './ValleySpring.vue';
import CombatField from '../scene2d/combat/CombatField.vue';
import WalkingActor from '../scene2d/WalkingActor.vue';
import { useSceneApproach } from '../scene2d/use-scene-approach';
import type { Point } from '../scene2d/navigation';
import { heroArt, heroBattlePose, heroActionSheet } from '../presentation/art';
import { qiBattleSnapshot, type QiBattleClosing } from './battle-presentation';
import { qiEnemy } from './rules';
import { ledToShallows, pythonDives } from './tactics';
import { struckWeir } from './spring-weir';
import { qiSceneSnapshot, qiSceneTransition, qiActionBeats, type QiSceneCue } from './scene-performance';
const props=defineProps<{game:State;materialSelected?:boolean;harvestDisabled?:boolean;art?:import("../combat").CombatArt;healing?:number;closing?:QiBattleClosing|null;battleField?:State|null}>();
const field=ref<HTMLElement>();
const emit=defineEmits<{performed:[];inspectMaterial:[];harvest:[];skip:[]}>();
const playback=useActorPlayback<{cue:QiSceneCue;index:number}>();
const cue=computed(()=>playback.frame.value?.cue);
const beatIndex=computed(()=>playback.frame.value?.index ?? 0);
const walkReady=ref(false), actionFailed=ref(false);
const walk=useSceneApproach({animated:()=>props.game.realm===0 && props.game.social.gender==='male' && walkReady.value,initial:{x:props.game.qiJourney.node?18:55,y:87}});
const beat=computed(()=>cue.value ? qiActionBeats(cue.value)[beatIndex.value] : undefined);
const actionSheet=computed(()=>heroActionSheet(heroArt(props.game)));
watch(actionSheet, () => { actionFailed.value = false; });
const actionFrame=computed(()=>actionSheet.value && !actionFailed.value ? beat.value?.frame : undefined);
const actionStyle=computed(()=>({backgroundPosition:`${((actionFrame.value??0)%4)*100/3}% ${Math.floor((actionFrame.value??0)/4)*100}%`}));
const approach=(point:Point,arrived?:()=>void,faceX?:number)=>{
  stop();
  // Market figures use pixel-sized art: keep their hands within reach at every desktop width.
  const width=field.value?.getBoundingClientRect().width;
  const target=faceX===19 && width ? {...point,x:19+(width<=900?76:104)/width*100} : point;
  walk.walkTo(target,arrived,faceX);
};
const hidden=playback.hidden;
const visibleGame=computed(()=>props.closing?.game ?? props.battleField ?? props.game);
const enemy=computed(()=>qiEnemy(visibleGame.value));
const q=computed(()=>visibleGame.value.qiJourney);
const terrain = computed(() => {
  if (q.value.trial === "medicine") return enemy.value?.identity === "spring-python" ? "shallows" : "dust";
  if (q.value.trial === "wander") return "bronze";
  if (q.value.trial === "sect") return "sword";
  if (q.value.node === 1) return q.value.gates === 0 ? "dust" : "mirror";
  return q.value.gates === 0 ? "shallows" : "bronze";
});
const combat=computed(()=>props.closing?.snapshot ?? qiBattleSnapshot(props.game));
const springOpponent = computed(() => combat.value && q.value.gates === 0 && !q.value.trial
  ? enemy.value?.identity : undefined);
const pose=computed(()=>beat.value?.pose ?? (combat.value ? heroBattlePose(combat.value.effect) : 'idle'));
const material=computed(()=>`/art/qi-progression/${(cue.value?.kind==='refine' ? q.value.gates-1 : q.value.gates) ? 'condensed-essence' : 'dew-herb'}.webp`);
const materialName = computed(() => material.value.includes('condensed') ? '凝元晶髓' : '凝露草');
const materialLabel = computed(() => materialName.value + (cue.value?.kind === 'refine' ? ' · 化入灵息' : ' · 待炼化'));
const stop=playback.stop;
watch(()=>qiSceneSnapshot(visibleGame.value),(next,previous)=>{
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
  <div ref="field" class="qi-field" :style="{ '--hero-action-sheet': actionSheet && !actionFailed ? 'url(' + actionSheet + ')' : undefined }" :data-vault="combat && !q.trial && q.gates === 1 && q.node === 3 ? '' : undefined" :data-trial-opponent="combat && q.trial ? enemy?.identity : undefined" :data-spring-opponent="springOpponent" :class="{'is-fighting':combat,'qi-paused':hidden,'python-lured':q.valleyTrial?.lured}" :data-cue="cue?.kind || ''" :data-beat="beatIndex">
    <div v-if="cue?.kind==='refine'" class="refine-current" :style="{left:walk.position.value.x+'%',top:walk.position.value.y+'%'}" aria-hidden="true"><i></i><i></i><i></i></div>
    <WalkingActor v-if="!combat && actionFrame===undefined" :character="heroArt(game)" :label="game.name" :position="walk.position.value" :moving="walk.moving.value" :frame="walk.frame.value" :facing="walk.facing.value" :pose="pose" @ready="walkReady=$event" />
    <div v-if="!combat && actionFrame!==undefined" class="qi-action-actor" :style="{left:walk.position.value.x+'%',top:walk.position.value.y+'%',...actionStyle}" role="img" :aria-label="beat?.label"><img :src="actionSheet" alt="" @error="actionFailed=true" /></div>
    <ValleySpring :disabled="harvestDisabled || !!closing || !!battleField" @harvest="emit('harvest')" v-if="q.valleyTrial" :game="visibleGame" :closing-bait="closing?.baitDrifts" @skip="emit('skip')" />
    <svg v-if="springOpponent === 'spring-python' && struckWeir(visibleGame)" class="ice-trail"
      viewBox="0 0 440 80" fill="none" aria-hidden="true">
      <path d="M430 17C305 98 117 -12 18 64Q57 28 221 37T430 17" fill="#f0ffff" />
      <path d="M432 9C315 75 160 0 25 53M381 43Q285 70 118 43" stroke="#ccfbff" stroke-width="1.6"/>
      <path d="M263 29l17 8-14 2ZM123 31l-6 6-11-5ZM361 29l-14 10-9-5Z" fill="#ecffff" />
    </svg>
    <svg v-if="springOpponent === 'spring-python' && ledToShallows(visibleGame)" aria-hidden="true"
      class="shallow-current" viewBox="0 0 460 112" fill="none" preserveAspectRatio="none">
      <path d="M445 45 C356 4 285 23 232 55 S83 107 8 48 C81 98 164 92 227 53 S365 5 445 45" fill="#abf9f3" />
      <path d="M374 44 Q320 23 245 67 T60 83 M170 62 Q91 85 34 47 M315 28 Q254 31 202 62" stroke="#edfff0" stroke-width="1.7" />
    </svg>
    <svg v-if="springOpponent === 'spring-python' && pythonDives(visibleGame)" aria-hidden="true"
      class="diving-trail" viewBox="0 0 370 80" fill="none" preserveAspectRatio="none">
      <g stroke="#dcfbff" stroke-width="1.45">
        <ellipse cx="43" cy="30" rx="25" ry="6" /><ellipse cx="43" cy="30" rx="14" ry="3" />
        <ellipse cx="116" cy="52" rx="19" ry="5" /><ellipse cx="194" cy="45" rx="26" ry="4" />
        <ellipse cx="262" cy="31" rx="15" ry="3" />
      </g>
      <g fill="#b6e7ed" stroke="white">
        <circle cx="44" cy="21" r="5"/><circle cx="57" cy="13" r="2.4"/>
        <circle cx="114" cy="46" r="4"/><circle cx="130" cy="42" r="2"/>
        <circle cx="196" cy="39" r="3"/><circle cx="266" cy="26" r="2"/>
      </g>
    </svg>
    <CombatField :terrain="terrain" :equipment="game" :realm="game.realm" :art="art" :healing="healing" :snapshot="combat" :hero="heroArt(game)" :hero-name="game.name" @skip="emit('skip')">
      <template #enemy-cue>
        <svg v-if="q.duel && learnedSign(visibleGame)" class="known-trace" :key="q.duel.turn" aria-hidden="true" viewBox="0 0 160 40">
          <path d="M6 23Q54 37 139 19M28 12Q88 28 154 7" fill="none" stroke="#ffe2a1" stroke-width="2" stroke-linecap="round" />
          <path d="M32 12l-5 11 11 -7M133 12l-6 10 12 -7" fill="#fff4c9"/>
        </svg>
        <VaultResponse v-if="q.duel && enemy && vaultBeat(visibleGame, enemy.identity)" :turn="q.duel.turn" :effect="q.duel.effect" />
      </template>
    </CombatField>
    <component :is="q.essence ? 'button' : 'div'" v-if="q.essence || (cue?.kind==='refine' && beat?.material)"
      :type="q.essence ? 'button' : undefined" :data-hotspot="q.essence ? 'journey' : undefined"
      :aria-label="q.essence ? materialLabel + '，晋升灵材' : undefined" :aria-pressed="q.essence ? !!materialSelected : undefined"
      @click="q.essence && emit('inspectMaterial')" class="field-material" :class="{'material-arrives':cue?.kind==='material'}">
      <img :src="material" alt="" />
      <span>{{ materialLabel }}</span>
    </component>
    <div v-if="cue" class="field-caption" role="status"><span>{{beat?.label}}</span><button v-if="cue.kind !== 'exchange' && cue.kind !== 'retreat'" @click.stop="stop">跳过演出</button></div>
  </div>
</template>
<style scoped>
.refine-current{position:absolute;width:150px;height:220px;transform:translate(-50%,-100%)}.refine-current i{position:absolute;inset:30% -10% 0;border:1px solid #a7cbb280;border-radius:50%;animation:qi-breathe 1.4s ease-out both}.refine-current i:nth-child(2){inset:10% 8% 8%;animation-delay:.2s}.refine-current i:nth-child(3){inset:0 20% 20%;animation-delay:.4s}
.qi-action-actor{position:absolute;width:195px;height:260px;transform:translate(-50%,-100%);background-image:var(--hero-action-sheet);background-size:400% 200%;filter:drop-shadow(0 10px 8px #0008)}.qi-action-actor img{width:1px;height:1px;opacity:0}
.qi-field{position:absolute;inset:0;pointer-events:none;--qi-glow:#9ee6cb}
button.field-material { pointer-events:auto; background:transparent; border:0; padding:0; }
.qi-field button.field-material:focus-visible { outline:none; }
button.field-material:focus-visible span { text-decoration:underline; }
.field-material span{white-space:nowrap;background:#102b24db;color:#fff0c7;padding:5px 12px;border-bottom:1px solid #c2a974;font-size:14px}
.field-material{position:absolute;left:49%;bottom:24%;display:flex;flex-direction:column;align-items:center;gap:8px}
.field-material img{width:100px;height:100px;object-fit:contain;filter:drop-shadow(0 0 16px #acdabd88)}
.material-arrives{animation:qi-material 1.2s ease-out}
.field-caption{position:absolute;bottom:7%;left:38%;transform:translateX(-50%);display:flex;align-items:center;gap:16px;padding:10px 16px;background:#102b24ee;border:1px solid #bca26b99;color:#f4ead3;white-space:nowrap}
.field-caption button{pointer-events:auto;background:transparent;color:inherit;border:1px solid #bca26b;padding:7px 12px;cursor:pointer}
@keyframes qi-breathe{from{opacity:0;transform:scale(.6)}to{opacity:1;transform:scale(1)}}
@keyframes qi-material{from{opacity:0;transform:translateY(24px)}to{opacity:1;transform:translateY(0)}}
.qi-paused *{animation-play-state:paused!important}
@media(prefers-reduced-motion:reduce){.qi-field *{animation:none!important}}
@media(max-width:900px){.qi-action-actor{width:143px;height:190px}.field-material{bottom:48%}.field-caption{bottom:46%;left:45%;max-width:85%;white-space:normal}}
</style>

<style scoped>
.known-trace {position:absolute;left:-10%;bottom:-3%;width:120%;filter:drop-shadow(0 0 4px #d99437);pointer-events:none}
@media(prefers-reduced-motion:no-preference){
  .known-trace {stroke-dasharray:170;animation:engrave .62s ease-out}
  @keyframes engrave {from{stroke-dashoffset:170;opacity:.3}}
}
.qi-field[data-vault] :deep(.combat-player),
.qi-field[data-vault] :deep(.combat-enemy) {
  bottom: 36%;
  height: 38%;
}
.qi-field[data-vault] :deep(.combat-name) { bottom: 100%; }
.qi-field[data-spring-opponent] :deep(.combat-player),
.qi-field[data-spring-opponent] :deep(.combat-enemy) {
  bottom: var(--first-spring-floor);
  height: 35%;
}
.qi-field[data-spring-opponent] :deep(.combat-enemy .combat-name) {
  bottom: 0;
}
.qi-field[data-spring-opponent] :deep(.combat-enemy img) {
  margin-bottom: 28px;
}
.qi-field[data-spring-opponent="spring-python"] :deep(.combat-enemy img) {
  mask-image: linear-gradient(to bottom, black 77%, #000b 100%);
}
.ice-trail {
  position:absolute; width:37%; left:29%; bottom:calc(var(--first-spring-floor) - 2%);
  pointer-events:none; filter:drop-shadow(0 0 4px #5bd0ef);
}
.ice-trail + :deep(.combat-field .combat-enemy img) {
  filter:saturate(.5) drop-shadow(0 0 5px #b2faff) drop-shadow(0 0 12px #61e4ff);
}
.shallow-current {
  position: absolute;
  pointer-events: none;
  left: 37%;
  bottom: calc(var(--first-spring-floor) - 3%);
  width: 36%;
  height: 15%;
  filter: drop-shadow(0 0 5px #3adfc9);
}
.shallow-current + :deep(.combat-field .combat-enemy) {
  right: 28%;
}
.diving-trail {
  position: absolute;
  pointer-events: none;
  left: 43%;
  bottom: calc(var(--first-spring-floor) - 2.5%);
  width: 26%;
  height: 11%;
  filter: drop-shadow(0 2px 3px #083132);
}
.diving-trail + :deep(.combat-field .combat-enemy img) {
  opacity: .72;
  mask-image: linear-gradient(to bottom, black 23%, transparent 93%);
}
@media (prefers-reduced-motion:no-preference) {
  .diving-trail { animation: trace-shallow-current .86s ease-out; }
  .shallow-current { animation: trace-shallow-current .72s ease-out; }
  .shallow-current + :deep(.combat-field .combat-enemy) { animation: follow-current .84s ease-in-out; }
  @keyframes trace-shallow-current { from { clip-path: inset(0 0 0 100%); } to { clip-path: inset(0); } }
  @keyframes follow-current { from { right:21%; } 62% { right:29%; } }
}
.qi-field[data-trial-opponent="herb-marten"] :deep(.combat-player),
.qi-field[data-trial-opponent="herb-marten"] :deep(.combat-enemy) {
  bottom: var(--herb-trial-bank);
  height: 35%;
}
.qi-field[data-trial-opponent="herb-marten"] :deep(.combat-enemy .combat-name) {
  bottom: 0;
}
.qi-field[data-trial-opponent="herb-marten"] :deep(.combat-enemy img) {
  margin-bottom: 30px;
}
@media (min-width: 901px) {
  /* The pool sits below the left ledge. Only the submerged part of the coils fades. */
  .qi-field[data-spring-opponent="spring-python"] :deep(.combat-enemy) {
    bottom: 40%;
    height: 32%;
  }
  .qi-field[data-spring-opponent="spring-python"] :deep(.combat-enemy img) {
    mask-image: linear-gradient(black 68%, #000b 82%, transparent 99%);
    margin-bottom: 10px;
  }
  .qi-field[data-spring-opponent="spring-python"] :deep(.combat-enemy::before) {
    content: "";
    position: absolute;
    width: 75%;
    height: 9%;
    bottom: 17%;
    border: 2px solid #b3ffe5a6;
    border-radius: 50%;
    box-shadow: 0 0 8px #83fee68a, inset 0 0 8px #61e8d882;
  }
  .qi-field[data-spring-opponent="spring-python"] :deep(.combat-enemy .combat-name) { bottom: -3%; }
  .qi-field:not([data-spring-opponent]) :deep(.combat-player .combat-name),
  .qi-field:not([data-spring-opponent],[data-trial-opponent="herb-marten"]) :deep(.combat-enemy .combat-name) {
    bottom: 100%;
  }
  .qi-field[data-trial-opponent="herb-marten"] :deep(.combat-enemy) {
    bottom: 32%;
  }
  .qi-field[data-spring-opponent="redback-badger"] :deep(.combat-enemy) {
    right: 5%;
    width: 21%;
    bottom: max(32%, 230px);
  }
  /* The den opens onto level ground. Line up both feet and the pursuit arc. */
  .qi-field[data-spring-opponent="redback-badger"] :deep(.combat-player) {
    bottom: calc(max(32%, 230px) + 28px);
  }
  .qi-field[data-spring-opponent="redback-badger"] :deep(.terrain-response),
  .qi-field[data-trial-opponent="herb-marten"] :deep(.terrain-response) { bottom: 28px; }
  .qi-field[data-spring-opponent="redback-badger"] :deep(.combat-enemy::before) {
    content: "";
    position: absolute;
    bottom: 24px;
    width: 89%;
    height: 11%;
    background: radial-gradient(ellipse, #0c1716cc, transparent 70%);
  }
  .qi-field[data-spring-opponent] :deep(.combat-player .combat-name) {
    bottom: -29px;
  }
  .qi-field[data-spring-opponent]:has(+ .combat-bar .combat-help[open]) :deep(.combat-player .combat-name) {
    bottom: 0;
  }
  .qi-field[data-spring-opponent] :deep(.combat-player::before) {
    content: "";
    position: absolute;
    width: 66%;
    height: 10%;
    bottom: -2%;
    background: radial-gradient(ellipse, #080e0ce0, transparent 71%);
  }
  .qi-field[data-trial-opponent="herb-marten"] :deep(.combat-enemy) {
    right: 12%;
    width: 18%;
  }
  .qi-field[data-trial-opponent="spring-python"] :deep(.combat-player) {
    bottom: var(--spring-bank-bottom);
    height: 34%;
    left: 25%;
  }
}
/* Set the coil into the shallows; leave room below the tail for field commands. */
.qi-field[data-trial-opponent="spring-python"] :deep(.combat-enemy) {
  right: 14%;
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
.qi-field:has([data-lure="cast"]) :deep(.combat-player :is([data-character="hero-male-qi"],[data-character="hero-male-youth"])) {
  background: var(--hero-action-sheet) 100% 0 / 400% 200% no-repeat;
  width: auto; aspect-ratio: 3/4;
}
.qi-field:has([data-lure="cast"]) :deep(.combat-player :is([data-character="hero-male-qi"],[data-character="hero-male-youth"]) img) {visibility:hidden;}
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
