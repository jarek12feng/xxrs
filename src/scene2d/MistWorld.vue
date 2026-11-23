<script setup lang="ts">
import {useActorPlayback} from "../presentation/actor-action/use-actor-playback";
import {mistMarketFoot, mistSpeakerFoot} from "./actor-anchors";
import { computed, ref, watch } from 'vue';
import type { State } from '../world';
import CharacterSprite from '../presentation/CharacterSprite.vue';
import PavilionDeskInk from "./PavilionDeskInk.vue";
import MistTrace from "./MistTrace.vue";
import MistReturnObjects from "./MistReturnObjects.vue";
import WalkingActor from './WalkingActor.vue';
import { useSceneApproach } from './use-scene-approach';
import type { Point } from './navigation';
import { mistPartner } from '../mist';
import { heroArt, itemArt, sceneSpeakerArt } from '../presentation/art';
import { travelWalkSheet } from '../presentation/movement/appearance';
import { mistCueText, mistSnapshot, mistTransition, mistWorld, type MistCue } from './mist-performance';
const props = defineProps<{ game: State }>();
const emit = defineEmits<{ performing: [] }>();
const world = computed(() => mistWorld(props.game));
const playback=useActorPlayback<MistCue>();
const cue=playback.frame;
const walkReady=ref(false);
// 雾海寻信只在筑基之后开放，不能用炼气的步态；沿用行旅统一的已审步态表。
const walkSheet=computed(()=>travelWalkSheet(props.game));
const entryPoint = () => ({x:world.value.stage === 'home' ? 40 : ['gate','archive','shrine'].includes(world.value.stage) ? 23 : 32,y:87});
const walk=useSceneApproach({animated:()=>walkReady.value && !!walkSheet.value,initial:entryPoint()});
watch(walkSheet,()=>{walk.cancel();walkReady.value=false;});
function approach(point:Point, arrived?:()=>void){stop();const speakerX=world.value.stage==="garden"?46:world.value.stage==="home"?mistMarketFoot.x:mistSpeakerFoot.x;walk.walkTo(point,arrived,point.x===speakerX-9?speakerX:undefined);}
const {hidden,reduced}=playback;
const stop=playback.stop;
defineExpose({ stop, approach, cancel:walk.cancel, reset:walk.reset });
watch(() => mistSnapshot(props.game.adventure.mist), (after, before) => {
  const next = mistTransition(before, after);
  stop();
  if(before.stage!==after.stage)walk.reset(entryPoint());
  if (!next || hidden.value || reduced.value) return;
  walk.cancel();
  playback.play([{value:next,durationMs:1800}]);
  emit('performing');

});
</script>
<template>
  <div class="mist-world" :class="[cue ? `cue-${cue}` : '', { quiet: hidden || reduced }]" :data-mist-state="world.stage">
    <template v-if="world.stage === 'letter'">
      <PavilionDeskInk :signed="game.adventure.road.surveyed" />
      <svg class="desk-letter" viewBox="0 0 1672 941" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <g transform="translate(442 447) skewX(-36) rotate(-4)" stroke="#705f47" stroke-width="1.5">
          <rect width="43" height="18" fill="#dfcdae"/><path d="m0 0 21 11L43 0" fill="none"/>
          <path d="m21 8 4 1-1 4-5-1z" fill="#934c3d" stroke="none"/>
        </g>
      </svg>
    </template>
    <WalkingActor :key="walkSheet ?? 'static'" :character="heroArt(game.social.gender,game.realm)" :label="game.name" :sheet="walkSheet" :position="walk.position.value" :moving="walk.moving.value" :frame="walk.frame.value" :facing="walk.facing.value" :pose="cue === 'station' || cue === 'ward' ? 'guard' : cue === 'garden' ? 'meditate' : 'idle'" @ready="walkReady=$event" />
    <CharacterSprite v-if="world.luchi" class="mist-luchi" :style="{left:(world.stage === 'garden' ? 24 : world.stage === 'home' ? mistMarketFoot.x : mistSpeakerFoot.x)+'%',bottom:(world.stage === 'home' ? 100-mistMarketFoot.y : 100-mistSpeakerFoot.y)+'%'}" character="luchi" label="陆迟" />
    <img v-if="world.stage === 'garden' && game.adventure.mist.partner === 'companion'" class="mist-luchi" :style="{left:'24%',bottom:(100-mistSpeakerFoot.y)+'%'}" :src="sceneSpeakerArt[mistPartner(game).name]" :alt="mistPartner(game).name" />
    <svg v-if="world.stage === 'garden'" class="mist-garden" viewBox="0 0 360 80" role="img" :aria-label="world.garden ? '石渠通水，引灯草恢复生机' : '石渠断水，引灯草枯萎'" :class="{ restored: world.garden }">
      <path v-if="world.garden" class="channel-water" d="M12 62 Q68 43 130 49 T274 40 L345 33" />
      <g v-for="x in [104, 173, 232]" :key="x" :transform="`translate(${x},43)`" class="plant">
        <path :d="world.garden ? 'M0 0 Q-2 -8 0 -15 M-1 -5 Q-9 -12 -12 -9 M-1 -8 Q5 -16 9 -13' : 'M0 0 Q-2 -7 -7 -5'" />
      </g>
    </svg>
    <MistTrace v-if="world.stage === 'station' || world.stage === 'garden'" :garden="world.stage === 'garden'" :mist="game.adventure.mist" />
    <svg v-if="world.stage === 'camp' && world.ward" class="mist-array" viewBox="0 0 340 220" role="img" :aria-label="world.passed ? '阵门已开' : world.station ? '归阵灵脉已接通' : '回声阵纹尚未辨清'" :class="{ aligned: world.station || world.ward, opened: world.passed }">
      <ellipse cx="170" cy="145" rx="145" ry="54" />
      <ellipse cx="170" cy="145" rx="106" ry="37" />
      <path :d="world.station || world.ward ? 'M25 145 L170 108 L315 145 L170 182 Z M64 145 L276 145' : 'M25 145 L110 126 M150 113 L230 129 M250 138 L315 145 M64 145 L118 145 M180 145 L276 145'" />
      <path v-if="!world.passed" class="gate-seam" d="M125 145 L125 30 Q170 0 215 30 L215 145 M170 15 L170 145" />
    </svg>
    <div v-if="world.lantern && world.stage === 'camp'" class="mist-lantern" :class="{ lit: world.lamp }"><img :src="itemArt('lamp')" :alt="world.lamp ? '探灵灯' : '等待带回的探灵灯'" /></div>
    <CharacterSprite v-if="world.stage === 'home' && game.adventure.mist.partner === 'companion' && game.journey.maps.sea !== 3" class="market-luchi" character="luchi" label="在茶摊等你带回记录的陆迟" />
    <MistReturnObjects v-if="['gate','archive','home','shrine'].includes(world.stage)" :mist="game.adventure.mist" />
    <div v-if="cue" class="mist-performance" role="status"><span>{{ mistCueText[cue] }}</span></div>
  </div>
</template>
<style scoped>
.desk-letter { position:absolute; inset:0; width:100%; height:100%; }
.mist-world { position:absolute; inset:0; pointer-events:none; }
.market-luchi { position:absolute; left:80%; bottom:14%; height:24%; width:auto; aspect-ratio:2/3; transform:translateX(-50%); }
.mist-luchi { position:absolute;transform:translateX(-50%); bottom:10%; width:190px; height:250px; filter:drop-shadow(0 10px 8px #0009); }
.mist-luchi { left:17%; height:220px; }
/* Integrate a few highlights into the existing painted terrace, not a new oversized garden. */
.mist-garden { position:absolute; left:46%; bottom:29%; width:18%; max-width:250px; overflow:visible; opacity:.55; }
.channel-water { fill:none; stroke:#b7bdb0; stroke-width:2; stroke-linecap:round; filter:drop-shadow(0 1px 2px #344641); }
.plant { fill:none; stroke:#777d65; stroke-width:1.5; stroke-linecap:round; }
.restored .plant { stroke:#9aa68b; }
.mist-array { position:absolute; left:42%; bottom:13%; width:33%; max-width:470px; fill:none; stroke:#b6b5a1; stroke-width:3; filter:drop-shadow(0 2px 6px #000); }
.mist-array.aligned { stroke:#b8dfc5; } .mist-array.opened { stroke:#f8d891; opacity:.7; }
.gate-seam { stroke:#a2bbbd; stroke-width:6; }
.mist-lantern { position:absolute; left:52%; bottom:20%; width:95px; height:120px; }
.mist-lantern img { width:100%; height:100%; object-fit:contain; }
.mist-lantern.lit { filter:drop-shadow(0 0 20px #f2d089); }
.mist-world:is([data-mist-state="gate"],[data-mist-state="archive"],[data-mist-state="home"],[data-mist-state="shrine"]) :is(.walking-actor,.mist-luchi) { height:31%; width:auto; aspect-ratio:3/4; }
.mist-performance { position:absolute; left:50%; bottom:58px; transform:translateX(-50%); display:flex; align-items:center; gap:18px; max-width:80%; padding:12px 18px; color:#fff0ca; background:#102820ed; border:1px solid #c7ae7c; pointer-events:none; }
.cue-garden .channel-water { stroke-dasharray:450; animation:mist-water 1.5s ease-out; }
.cue-station .mist-array,.cue-passed .mist-array,.cue-ward .mist-array,.cue-revisited .inscription,.cue-lamp .mist-lantern { animation:mist-reveal 1.5s ease-out; }
.cue-retreat .mist-array { animation:mist-retreat .65s ease-in-out; }
@keyframes mist-water { from { stroke-dashoffset:450; } to { stroke-dashoffset:0; } }
@keyframes mist-reveal { from { opacity:.1; filter:drop-shadow(0 0 25px #ffe9a6); } to { opacity:1; } }
@keyframes mist-retreat { 50% { opacity:.2; } }
.quiet * { animation:none!important; }
@media(prefers-reduced-motion:reduce) { * { animation:none!important; } }
@media(max-width:900px) { .mist-luchi { width:130px; height:190px; } .mist-performance { font-size:13px; bottom:65px; } }
</style>
