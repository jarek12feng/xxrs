<script setup lang="ts">
import {useActorPlayback} from "../presentation/actor-action/use-actor-playback";
import {campMapPosition,campPouchPosition,marketPositions,passPositions,roadHomePositions,roadSpeakerFoot} from './actor-anchors';
import {pavilionRoad} from './pavilion-road';
import {computed,ref,watch} from 'vue';
import type {State} from '../core';
import CharacterSprite from '../presentation/CharacterSprite.vue';
import { guideActor, roadGuide } from "../expedition/road-guide";
import PassWind from "./PassWind.vue";
import PavilionDeskInk from "./PavilionDeskInk.vue";
import { swordOverArray } from "../expedition/array-current";
import PassAftermath from "./PassAftermath.vue";
import WalkingActor from './WalkingActor.vue';
import {useSceneApproach} from './use-scene-approach';
import {heroArt,heroWalkSheet} from '../presentation/art';
import {roadSceneSnapshot,roadSceneTransition,roadWorldState} from './road-performance';
const props=defineProps<{game:State}>();
const emit=defineEmits<{performed:[]}>();
const field=computed(()=>roadWorldState(props.game));
const playback=useActorPlayback<NonNullable<ReturnType<typeof roadSceneTransition>>>();
const cue=playback.frame, paused=playback.hidden;
const walkReady=ref(false);
const windApproach=ref(false);
const retreatPose = ref<"guard" | "hurt">();
const sheet=computed(()=>heroWalkSheet(heroArt(props.game)));
function foot(target:string) {
  const stage=props.game.adventure.road.stage;
  if(stage==='home' && target==='healer')return {x:29,y:83};
  if(stage==='home' && (target==='basket' || target==='person'))return {x:33,y:87};
  if(target==='person' && stage!=='pass'){const npc=roadSpeakerFoot(stage);return {x:stage==='market'?54:npc.x-9,y:npc.y};}
  if(target==='objects' && stage==='beyond'){
    const mark = pavilionRoad(props.game.adventure.road.solution).mark;
    if (mark) {
      const approach = mark.x < 50 ? mark.x + 15 : mark.x - 15;
      // Qingzhang stands between the traveller and the medicine cart.
      return { x: Math.min(approach, roadSpeakerFoot(stage).x - 11), y: 91 };
    }
  }
  // Reviewed foreground only: pass uses its central stair; cloud-frontier keeps the foreground stair visible.
  const places=stage==='market'
    ? {entry:[56,93],objects:[54,91],prepare:[55,92],work:[61,90],road:[60,83],forward:[60,74],back:[55,93]}
    : stage==='pass'
    ? {entry:[57,91],person:[58,87],objects:[55,81],driver:[46,87],prepare:[52,91],road:[53,77],forward:[52,73],back:[58,92],windShelf:[34,56]}
    : stage==='lookout' ? {entry:[66,86],objects:[35,79],road:[69,77],forward:[75,74],back:[70,81]}
    : stage==='beyond'
      ? {entry:[48,90],person:[50,87],objects:[46,85],prepare:[45,91],road:[51,84],forward:[53,81],back:[46,93]}
      : stage==='camp'
        ? {entry:[14,90],person:[42,88],objects:[campMapPosition.x+15,90],prepare:[18,92],road:[61,91],forward:[72,92],back:[44,93]}
        : {entry:[31,88],objects:[32,92],road:[34,79],back:[33,72]};
  const point=places[target as keyof typeof places]??places.entry;
  return {x:point[0]!,y:point[1]!};
}
const walk=useSceneApproach({animated:()=>walkReady.value && props.game.social.gender==='male' && props.game.realm<=1,initial:foot('entry')});
function approach(target:string,arrived?:()=>void){
  retreatPose.value=undefined;
  windApproach.value=target==='windShelf';
  skip();
  const stage = props.game.adventure.road.stage;
  let faceX: number | undefined;
  if (target === "person" || target === "basket") faceX = roadSpeakerFoot(stage).x;
  else if (stage === "pass" && (target === "driver" || target === "prepare")) faceX = passPositions.cartGrip.x;
  else if (stage === "camp" && target === "prepare") faceX = campPouchPosition.x;
  else if (stage === "camp" && target === "objects") faceX = campMapPosition.x;
  else if (stage === "beyond" && target === "objects") faceX = pavilionRoad(props.game.adventure.road.solution).mark?.x;
  else if (target === "healer") faceX = roadHomePositions.healer.x;
  else if (target === "work") faceX = marketPositions.steward.x;
  else if (target === "objects" && stage === "pass") faceX = passPositions.inscription.x;
  else if (target === "objects" && stage === "market") faceX = marketPositions.chart.x;
  else if (target === "objects" && stage === "lookout") faceX = 28;
  else if (target === "objects" && stage === "home") faceX = roadHomePositions.chart.x;
  walk.walkTo(foot(target), arrived, faceX);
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
    <div v-if="field.wind && swordOverArray(game)" class="sealed-road" role="img" aria-label="药队停在石阶前，左边的石影下隐约透出阶纹">
      <i class="waiting-porter"></i>
      <img class="load" src="/art/items/herbs.webp" alt="" />
      <img class="hollow" src="/art/characters/golem.webp" alt="" />
      <img class="solid" src="/art/characters/golem.webp" alt="" />
    </div>
    <div v-else-if="field.wind && game.expedition.cleared === 3 && field.route === 'none'" class="sealed-road beyond-array" role="img" aria-label="石影已散，脚夫将药担挑上了石阶">
      <i class="waiting-porter"></i>
      <img class="load" src="/art/items/herbs.webp" alt="" />
    </div>
    <PassAftermath v-if="field.route !== 'none' && field.route !== 'legacy'" :route="field.route" :stage="game.adventure.road.stage" />
    <img v-if="field.wind && game.adventure.road.ally && guideActor(game)" class="pass-companion" :src="guideActor(game)" :alt="roadGuide(game)" />
    <CharacterSprite v-else-if="field.wind && game.adventure.road.ally" class="pass-companion" character="yuqing" label="在药车旁等候的郁青" />
    <WalkingActor :key="sheet" :character="heroArt(game)" :pose="cue?.pose || retreatPose || 'idle'" :label="game.name" :position="walk.position.value" :moving="walk.moving.value" :frame="walk.frame.value" :facing="walk.facing.value" :sheet="sheet" @ready="walkReady=$event" />
    <img v-if="field.person === 'yuqing' && game.adventure.road.stage === 'camp' && guideActor(game)" class="road-npc" :style="{left:roadSpeakerFoot('camp').x+'%',bottom:(100-roadSpeakerFoot('camp').y)+'%'}" :src="guideActor(game)" :alt="roadGuide(game)" />
    <CharacterSprite v-else-if="field.person && !['pass','market'].includes(game.adventure.road.stage)" class="road-npc" :style="{left:roadSpeakerFoot(game.adventure.road.stage).x+'%',bottom:(100-roadSpeakerFoot(game.adventure.road.stage).y)+'%'}" :character="field.person" :label="field.person==='yuqing'?'郁青':'青嶂'" />
    <div v-if="cue?.label" class="road-cue" role="status"><span>{{cue.label}}</span><button @click.stop="skip">跳过演出</button></div>
  </div>
</template>
<style scoped>
.road-world[data-stage="home"] {container-type:inline-size}
.road-world[data-stage="home"] .walking-actor{height:min(32%,25cqw);width:auto;aspect-ratio:3/4}
.sealed-road > * { position:absolute; transform:translateX(-50%); }
.sealed-road .waiting-porter { left:21%; bottom:25%; height:21%; aspect-ratio:1; background:url("/art/escort/snow-porter.webp") left bottom/200% 100% no-repeat; }
.sealed-road .load { left:25%; bottom:24%; width:5%; filter:brightness(.84) drop-shadow(0 3px 2px #1f1717aa); }
.beyond-array .waiting-porter { left:32%; bottom:48%; height:16%; }
.beyond-array .load { left:35%; bottom:48%; width:3.5%; }
.sealed-road :is(.solid,.hollow) { height:26%; bottom:42%; filter:brightness(.8) drop-shadow(0 4px 3px #1c1816cc); }
.sealed-road .solid { left:61%; bottom:41%; }
.sealed-road .hollow { left:34%; opacity:.63; filter:sepia(.5) hue-rotate(135deg) brightness(.76) drop-shadow(0 0 6px #c2f9f5); }
.road-world .pass-companion{position:absolute;left:6%;bottom:13%;height:min(22%,16cqw);width:auto;aspect-ratio:2/3;filter:drop-shadow(0 5px 4px #18140e66)}
.pavilion-keeper{position:absolute;height:32%;width:auto;transform:translateX(-50%);filter:drop-shadow(0 4px 3px #201c1655)}
.road-world{position:absolute;inset:0;pointer-events:none}
.road-npc{position:absolute;transform:translateX(-50%);left:35%;bottom:17%;width:190px;height:270px;filter:drop-shadow(0 10px 8px #0009)}
.road-world[data-stage="pass"] {container-type:inline-size}
.road-world[data-stage="camp"] {container-type:inline-size}
.road-world[data-stage="camp"] .walking-actor { height:min(31%,25cqw); width:auto; aspect-ratio:3/4; }
.road-world[data-stage="camp"] .road-npc { height:min(28%,23cqw); width:auto; aspect-ratio:2/3; }
.road-world[data-stage="pass"] .walking-actor{width:auto;height:min(32%,24cqw);aspect-ratio:3/4}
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
.road-world[data-stage="market"] {container-type:inline-size}
.road-world[data-stage="market"] .walking-actor { height: min(26%,22cqw); width: auto; aspect-ratio: 3 / 4; }
</style>
