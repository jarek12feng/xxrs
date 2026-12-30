<script setup lang="ts">
import { usePeerArt } from "../presentation/use-peer-art";
const outfit = usePeerArt();
import { suAttire } from "../presentation/su-attire";
import { friendDialogue } from "./dialogue";
import WalkingActor from "../scene2d/WalkingActor.vue";
import { computed, ref, watch, useId } from 'vue';
import type { State, Intent } from '../world';
import NarrativeStage from '../scene2d/NarrativeStage.vue';
import { heroArt } from '../presentation/art';
import { friendPresence } from './presence';
import { friendSiteText, sideDikeNote } from './visit';
import { useSceneApproach } from '../scene2d/use-scene-approach';
import { useVisitPerformance } from './use-visit-performance';
import { visitPose, visitPoseAtlas, visitPoseFrames } from './visit-poses';
import { correspondenceQuote } from '../correspondence/rules';
const dressed = computed(() => outfit("苏婉宁", "brush"));
const props=defineProps<{game:State;busy:boolean}>();
const emit=defineEmits<{act:[intent:Intent];close:[]}>();
const selected=ref('');
const presence=computed(()=>friendPresence(props.game));
const note=computed(()=>presence.value==='departed' ? sideDikeNote(props.game) : undefined);
const present=computed(()=>presence.value==='resting');
const walkReady=ref(false);
const approach=useSceneApproach({animated:()=>walkReady.value,initial:{x:28,y:82}});
const performance=useVisitPerformance(()=>props.game.friendJourney.visitedAt,()=>present.value);
const phase=performance.phase;
const pose=computed(()=>visitPose(phase.value,props.game.friendJourney,selected.value==='friend'));
const frame=computed(()=>visitPoseFrames[pose.value]);
const atlasReady=ref(false);
const atlasFailed=ref(false);
const poseClipId=useId();

const caption=computed(()=>phase.value==='unfold'?'她将卷起的测记展开。':phase.value==='trace'?(props.game.friendJourney.carried==='lamp'?'两页阵纹在灯下合拢。':props.game.friendJourney.carried==='seal'?'指尖沿暗槽穿过潮口。':props.game.friendJourney.suppliedAt!==null?'她指尖划过浅滩，停在最窄的一格。':'她翻过两页，指了指墨线断开的地方。'):phase.value==='acknowledge'?'你点头记下，她将测记收拢。':'');
function select(id:string){
 if(id==='exit'){approach.cancel();performance.skip();emit('close');return;}
 if(id!=='friend')return;
 selected.value=id;
 if(!present.value)return;
 approach.walkTo({x:43,y:82},undefined,57);
}
function visit(){
 if(!props.busy&&!quote.value)emit('act',{type:'correspondence',action:{kind:'visitFriend'}});
}
function skipPerformance(){approach.skip();performance.skip();}
watch(present,()=>{approach.cancel();performance.skip();});
const quote=computed(()=>correspondenceQuote(props.game,{kind:'visitFriend'}));
const goal=computed(()=>!present.value ? '沿旧记号查看去向，信路仍通。'
  : props.game.friendJourney.visitedAt === null ? '她已返渡，可到石台旁问候。' : '可请她再展开测记。');
const hotspots = computed(() => [
  present.value
    ? {id:'friend',kind:'person' as const,hitArea:{x:57,y:54,width:15,height:50},label:'苏婉宁',
      speaker:'苏婉宁',speechAnchor:{x:57,y:32},speechTurns:friendDialogue(props.game,true),x:57,y:78}
    : {id:'friend',label:'石台与旧信路',labelOnly:true,x:57,y:78},
  {id:'exit',label:'回古渡',labelOnly:true,x:85,y:82},
]);
</script>
<template>
 <NarrativeStage class="friend-journey-scene" image="/art/world-story/golden/tide-dike-council.webp" title="古渡侧堤 · 勘潮归处" stage-key="friend-journey" :goal="goal" :active="selected" :hotspots="hotspots" @select="select" @close="selected='';approach.cancel();performance.skip()">
  <template #world>
   <div class="friend-actors" :data-phase="phase" :class="{'visit-saved':game.friendJourney.visitedAt!==null,'has-loss':!game.friendJourney.carried && game.friendJourney.suppliedAt===null}">
<WalkingActor class="visit-hero" :character="heroArt(game)" :label="game.name" :position="approach.position.value" :moving="approach.moving.value" :frame="approach.frame.value" :facing="approach.facing.value" @ready="walkReady=$event" />
    <div v-if="present" class="visit-partner" :data-pose="pose">
     <img v-if="dressed || !atlasReady || atlasFailed" class="pose-fallback" :src="dressed ?? suAttire.tide" alt="苏婉宁在石台旁整理测记" />
     <svg v-if="!dressed" v-show="atlasReady && !atlasFailed" class="pose-frame" :viewBox="`${frame.x} 0 440 724`" preserveAspectRatio="xMidYMax meet" role="img" :aria-label="frame.label">
      <defs><clipPath :id="poseClipId"><rect :x="frame.x" y="0" width="440" height="724" /></clipPath></defs>
      <image :href="visitPoseAtlas" width="2172" height="724" :clip-path="`url(#${poseClipId})`" @load="atlasReady=true" @error="atlasFailed=true" />
     </svg>
    </div>
    <div v-else-if="presence === 'away' || presence === 'preparing'" class="visit-trace drying-rack" role="img"
      :aria-label="presence === 'away' ? '石台旁只剩空绳架' : '测潮绳已经重新结在架上'"><i v-if="presence === 'preparing'"></i></div>
    <img v-else-if="note" class="visit-trace left-note"
      :src="note.map ? '/art/items/route-map.webp' : '/art/items/family-letter.webp'"
      :alt="note.label"/>
   </div>
   <div v-if="caption" class="visit-caption" role="status">{{caption}} <button @click="skipPerformance">略过动作</button></div>
  </template>
  <template v-if="selected==='friend'">
   <details v-if="present && game.friendJourney.visitedAt!==null"><summary>这趟勘潮的经过</summary><p>{{friendSiteText(game)}}</p></details>
   <p v-else role="status">{{note?.text ?? friendSiteText(game)}}</p>
   <button v-if="present && game.friendJourney.visitedAt===null" :disabled="busy || !!quote" @click="visit">问起这趟勘潮</button>
   <button v-if="present && game.friendJourney.visitedAt!==null" :disabled="busy" @click="performance.replay()">再看测记</button>
   <p v-if="present && game.friendJourney.visitedAt===null && quote">{{quote}}</p>

  </template>
 </NarrativeStage>
</template>
<style scoped>
.friend-actors{position:absolute;inset:0;pointer-events:none}
.visit-trace { position:absolute;left:54%;bottom:20%;filter:drop-shadow(1px 3px 2px #24251888); }
.left-note {width:7%;transform:rotate(-8deg) scaleY(.6)}
.drying-rack {width:12%;height:13%;border-inline:5px solid #766449;transform:skewX(-6deg)}
.drying-rack::before {content:"";position:absolute;inset:8% -10% auto;height:7%;background:#947b57;box-shadow:0 2px #4d4334}
.drying-rack i {position:absolute;left:20%;top:8%;width:28%;height:69%;border:4px double #beaa7e;border-radius:50%}
.visit-hero,.visit-partner{position:absolute;width:20%;height:56%;transform:translate(-50%,-100%);filter:drop-shadow(0 10px 8px #0008)}
.visit-partner{left:57%;top:82%}
.visit-hero img,.visit-partner img{width:100%;height:100%;object-fit:contain;object-position:bottom;transform-origin:50% 90%}
.pose-frame{width:100%;height:100%;overflow:hidden;transform:scaleX(-1)}
.friend-actors[data-phase='acknowledge'] .visit-hero :deep(.character-sprite){animation:visit-nod .85s ease-in-out}
.visit-caption{position:absolute;bottom:18px;left:20%;max-width:58%;padding:8px 16px;background:#102720ec;border:1px solid #baa77d;border-radius:8px;color:#f3e7cc;z-index:9}
.visit-caption button{margin:0 0 0 12px}
@keyframes visit-nod{0%,100%{transform:rotate(0)}50%{transform:rotate(3deg) translateY(3px)}}
@media(prefers-reduced-motion:reduce){.friend-actors *{animation:none!important}}
.friend-journey-scene :deep(.narrative-inspector:not(.narrative-notes, .conversation-dock)){left:auto;right:24px;top:84px;bottom:auto;width:min(400px,32%);max-height:calc(100% - 110px);transform:none}
@media(max-width:900px){.friend-journey-scene :deep(.narrative-inspector:not(.narrative-notes, .conversation-dock)){left:16px;right:16px;top:auto;bottom:16px;width:auto;max-height:45%}}
p{line-height:1.8}button{padding:10px;margin:10px 0}small{display:block}
.visit-hero { bottom:auto; width:20%; height:56%; transform:translate(-50%,-100%); }
.visit-hero :deep(.character-sprite) { width:100%;height:100%;min-height:0; }
</style>
