<script setup lang="ts">
import {useActorPlayback} from "../presentation/actor-action/use-actor-playback";
import {roadSpeakerFoot} from './actor-anchors';
import {computed,ref,watch} from 'vue';
import type {State} from '../core';
import CharacterSprite from '../presentation/CharacterSprite.vue';
import PassWind from "./PassWind.vue";
import RoadMapPaper from "./RoadMapPaper.vue";
import MarketMapFolio from './MarketMapFolio.vue';
import PavilionDeskInk from "./PavilionDeskInk.vue";
import PassAftermath from "./PassAftermath.vue";
import WalkingActor from './WalkingActor.vue';
import {useSceneApproach} from './use-scene-approach';
import {heroArt} from '../presentation/art';
import {roadSceneSnapshot,roadSceneTransition,roadWorldState} from './road-performance';
const props=defineProps<{game:State}>();
const emit=defineEmits<{performed:[]}>();
const field=computed(()=>roadWorldState(props.game));
const playback=useActorPlayback<NonNullable<ReturnType<typeof roadSceneTransition>>>();
const cue=playback.frame, paused=playback.hidden;
const walkReady=ref(false);
const windApproach=ref(false);
const retreatPose = ref<"guard" | "hurt">();
const sheet=computed(()=>props.game.realm===1?'/art/scene2d/foundation-walk/hero-male-v1.png':'/art/scene2d/hero-qi-walk-v2.png');
function foot(target:string) {
  const stage=props.game.adventure.road.stage;
  if(target==='person'){const npc=roadSpeakerFoot(stage);return {x:npc.x+(stage==='market'?7:-9),y:npc.y};}
  // Reviewed foreground only: pass uses its central stair; cloud-frontier keeps the foreground stair visible.
  const places=stage==='market'
    ? {entry:[54,93],objects:[37,88],prepare:[50,92],work:[54,90],road:[64,86],forward:[68,83],back:[49,93]}
    : stage==='pass'
    ? {entry:[57,91],person:[53,85],objects:[55,81],prepare:[57,90],road:[53,77],forward:[52,73],back:[58,92],windShelf:[34,56]}
    : stage==='lookout' ? {entry:[66,86],objects:[35,79],road:[69,77],forward:[75,74],back:[70,81]}
    : stage==='beyond'
      ? {entry:[48,90],person:[50,87],objects:[46,85],prepare:[45,91],road:[51,84],forward:[53,81],back:[46,93]}
      : stage==='camp'
        ? {entry:[50,90],person:[42,88],objects:[55,85],prepare:[46,92],road:[68,91],forward:[72,92],back:[44,93]}
        : {entry:[40,88],person:[35,85],objects:[44,87],prepare:[30,91],work:[37,87],road:[62,88],forward:[68,88],back:[28,91]};
  const point=places[target as keyof typeof places]??places.entry;
  return {x:point[0]!,y:point[1]!};
}
const walk=useSceneApproach({animated:()=>walkReady.value && props.game.social.gender==='male' && props.game.realm<=1,initial:foot('entry')});
function approach(target:string,arrived?:()=>void){
  retreatPose.value=undefined;
  windApproach.value=target==='windShelf';
  skip();
  walk.walkTo(foot(target),arrived,target==='person'?roadSpeakerFoot(props.game.adventure.road.stage).x:target==='objects' && props.game.adventure.road.stage==='lookout'?28:target==='work'?59:target==='objects' && props.game.adventure.road.stage==='home'?52:undefined);
}
watch(sheet,()=>{walk.cancel();walkReady.value=false;});
const skip=playback.stop;
function showWindTrace() {
  if (!field.value.wind) return;
  const steady = [{value:{label:'',pose:'guard',windTrace:true} as const,durationMs:1500}];
  playback.play(steady, steady);
}
watch(()=>roadSceneSnapshot(props.game),(next,before)=>{
  skip();
  if (next.stage !== before.stage) walk.reset(foot('entry'));
  const nextCue = roadSceneTransition(before, next);
  const retreated = next.attempts > before.attempts && !next.passed;
  retreatPose.value = retreated ? (next.approach === 'sheltered' ? 'guard' : 'hurt') : undefined;
  if (!nextCue || document.hidden || playback.reduced.value) return;
  walk.cancel();
  playback.play([{ value:nextCue, durationMs:1800 }]);
  if (!retreated) emit('performed');
});
defineExpose({skip,approach,showWindTrace,cancel:walk.cancel});
</script>
<template>
  <div class="road-world" :class="{'world-paused':paused}" :data-route="field.route" :data-stage="game.adventure.road.stage">
    <PassWind v-if="field.wind" :obstacle="game.adventure.road.obstacle" :marks="game.adventure.road.discoveries.includes('marks')" />
    <span v-if="field.wind && (cue?.windTrace || (windApproach && walk.moving.value))" class="wind-trace" aria-hidden="true" />
    <PavilionDeskInk v-if="game.adventure.road.stage === 'lookout'" :signed="game.adventure.road.surveyed" />
    <img v-if="game.adventure.road.stage === 'lookout'" class="pavilion-keeper" :style="{left:roadSpeakerFoot('lookout').x+'%',bottom:(100-roadSpeakerFoot('lookout').y)+'%'}" src="/art/scene2d/cloud-pavilion-keeper-v1.webp" alt="在案旁等候的守簿人" />
    <PassAftermath v-if="field.route !== 'none' && field.route !== 'legacy'" :route="field.route" :stage="game.adventure.road.stage" />
    <img v-if="game.adventure.road.stage === 'pass' && !game.adventure.road.passed && game.expedition.cleared === 0" class="waiting-cart" :src="'/art/escort/cart.webp'" alt="待装货的药车" />
    <CharacterSprite v-if="field.wind && game.adventure.road.ally" class="pass-companion" character="yuqing" label="在药车旁等候的郁青" />
    <WalkingActor :key="sheet" :character="heroArt(game.social.gender,game.realm)" :pose="cue?.pose || retreatPose || 'idle'" :label="game.name" :position="walk.position.value" :moving="walk.moving.value" :frame="walk.frame.value" :facing="walk.facing.value" :sheet="sheet" @ready="walkReady=$event" />
    <template v-if="game.adventure.road.stage==='home'">
      <div class="map-bench" aria-hidden="true"><RoadMapPaper /></div>
      <img class="home-healer" src="/art/characters/wenheng.webp" alt="温蘅" />
      <span class="home-worker" role="img" aria-label="提着补好药篓的药工" :style="{left:roadSpeakerFoot('home').x+'%',bottom:(100-roadSpeakerFoot('home').y)+'%'}" />
    </template>
    <CharacterSprite v-if="field.person" class="road-npc" :style="{left:roadSpeakerFoot(game.adventure.road.stage).x+'%',bottom:(100-roadSpeakerFoot(game.adventure.road.stage).y)+'%'}" :class="{'pass-npc':game.adventure.road.stage==='pass'}" :character="field.person" :label="field.person==='yuqing'?'郁青':'青嶂'" />
    <img v-if="game.adventure.road.stage==='market'" class="market-steward" src="/art/characters/market-steward.webp" alt="坊市掌柜" />
    <MarketMapFolio v-if="game.adventure.road.stage === 'market'" display="stall" :joined="game.adventure.road.map" :met="game.adventure.road.met" />
    <div v-if="cue?.label" class="road-cue" role="status"><span>{{cue.label}}</span><button @click.stop="skip">跳过演出</button></div>
  </div>
</template>
<style scoped>
.map-bench{position:absolute;left:52%;bottom:17%;width:clamp(55px,7%,104px);height:4.5%;transform:translateX(-50%);border-top:6px solid #6d4a2d;border-left:5px solid #493523;border-right:5px solid #493523;box-sizing:border-box;filter:drop-shadow(0 4px 2px #100d0945)}
.map-bench .map-leaves{position:absolute;width:90%;left:5%;top:0;transform:translateY(-66%) rotate(-8deg) scaleY(.55)}
.home-healer,.home-worker{position:absolute;transform:translateX(-50%);filter:drop-shadow(0 5px 4px #17170c77)}
.home-worker{height:32%;aspect-ratio:1/2;background:url("/art/scene2d/opening-people-v1.png") right bottom / 200% 100% no-repeat}
.home-healer{left:14%;bottom:19%;height:28%;object-fit:contain}
.road-world[data-stage="home"] .walking-actor{height:32%;width:auto;aspect-ratio:3/4}
.road-world .pass-companion{position:absolute;left:23%;bottom:22%;height:22%;width:auto;aspect-ratio:2/3;filter:drop-shadow(0 5px 4px #18140e66)}
.pavilion-keeper{position:absolute;height:32%;width:auto;transform:translateX(-50%);filter:drop-shadow(0 4px 3px #201c1655)}
.waiting-cart{position:absolute;left:16%;bottom:13%;width:clamp(96px,20%,270px);filter:drop-shadow(0 5px 4px #0005)}
.road-world{position:absolute;inset:0;pointer-events:none}
.road-npc{position:absolute;transform:translateX(-50%);left:35%;bottom:17%;width:190px;height:270px;filter:drop-shadow(0 10px 8px #0009)}
.road-world[data-stage="pass"] .pass-npc{width:auto;height:30%;aspect-ratio:2/3;transform:translateX(-50%) scaleX(-1)}
.road-world[data-stage="pass"] .walking-actor{width:auto;height:32%;aspect-ratio:3/4}
.wind-trace{position:absolute;left:29%;top:51%;width:13%;height:4%;border-block:1px solid #e0d2a6;border-radius:50%;filter:drop-shadow(0 0 4px #dedac0);transform:rotate(-17deg);animation:wind-trace .45s ease-out both}
@keyframes wind-trace{from{opacity:0;transform:rotate(-17deg) scaleX(.45)}to{opacity:.8;transform:rotate(-17deg) scaleX(1)}}
@media(prefers-reduced-motion:reduce){.wind-trace{animation:none}}
.road-world[data-stage="beyond"] .walking-actor,.road-world[data-stage="lookout"] .walking-actor { height:31%; width:auto; aspect-ratio:3/4; }
.road-world[data-stage="beyond"] .road-npc { height:30%; width:auto; aspect-ratio:2/3; transform:translateX(-50%) scaleX(-1); }
.road-cue{position:absolute;left:31%;bottom:5%;display:flex;align-items:center;gap:15px;padding:10px 16px;background:#102b24ef;border:1px solid #bca26b99;color:#f4ead3}
.road-cue button{pointer-events:auto;background:transparent;color:inherit;border:1px solid #bca26b;padding:7px 12px;cursor:pointer}
.world-paused *{animation-play-state:paused!important}
@media(max-width:900px){.road-npc{left:40%;bottom:38%;height:200px;width:140px}.road-cue{left:10%;bottom:48%}}
</style>

<style scoped>
.road-world[data-stage="market"] .walking-actor { height: 26%; width: auto; aspect-ratio: 3 / 4; }
.road-world[data-stage="market"] .road-npc { height: 24%; width: auto; aspect-ratio: 2 / 3; }
.market-steward { position: absolute; left: 59%; bottom: 15%; height: 21%; transform: translateX(-50%) scaleX(-1); object-fit: contain; }
</style>
