<script setup lang="ts">
import { computed,onMounted,ref,watch } from "vue";
import type { State } from "../world";
import NarrativeStage from "../scene2d/NarrativeStage.vue";
import WalkingActor from "../scene2d/WalkingActor.vue";
import { useSceneApproach } from "../scene2d/use-scene-approach";
import { heroArt } from "../presentation/art";
import { fieldMove, oldSiteScene, oldSiteTrialReceipt, type OldSite } from "./old-sites";
import type { NascentJourneyAction } from "./rules";
import { nascentJourneyView } from "./view";
const props=defineProps<{game:State;site:OldSite;busy:boolean}>();
const emit=defineEmits<{act:[intent:{type:"nascentJourney";action:NascentJourneyAction}];exit:[]}>();
const j=computed(()=>props.game.nascentJourney);
const data=computed(()=>oldSiteScene(j.value, props.site));
const shedLeft = computed(() => props.site === "shed" && j.value.oldSites?.shedLeft);
const read=computed(()=>j.value.oldSites?.readings[props.site]);
const selection=ref("");
const stage = ref<InstanceType<typeof NarrativeStage>>();
onMounted(() => {
  const scene = stage.value?.$el as HTMLElement | undefined;
  scene?.querySelector<HTMLButtonElement>('[data-hotspot="old-object"]')?.focus({ preventScroll: true });
});
const receipt=ref(oldSiteTrialReceipt(j.value, props.site));
const trialReceipt = computed(() => oldSiteTrialReceipt(j.value, props.site));
watch(()=>j.value.note, note=>{receipt.value=note;});
const actor=useSceneApproach({animated:()=>true,initial:{x:shedLeft.value ? 44 : 29,y:86}});
const {position,moving,frame,facing}=actor;
const after=computed(()=>props.site==="shed"?["leaveSnakeSkin"]:props.site==="snow"?["rescueSnowBird","restOnPlatform"]:[]);
const points=computed(()=>[
  {id:"old-object",label:data.value.inspectLabel,x:shedLeft.value ? 12 : 37,y:shedLeft.value ? 58 : 63,actions:[fieldMove(props.site,"inspect")]},
  {id:"old-reference",label:data.value.measureLabel,x:74,y:51,actions:[fieldMove(props.site,"measure")]},
  {id:"old-trial",label:shedLeft.value ? "当日借影处" : ["移步试桩","借影过泉","试落背风坡","推板分水","实船校尺"][["lamp","shed","snow","pear","ruler"].indexOf(props.site)],x:55,y:72,actions:[fieldMove(props.site,"first"),fieldMove(props.site,"second"),...after.value]},
  {id:"old-exit",label:"沿原路返回",x:13,y:73,actions:[]}
]);
const rows=computed(()=>nascentJourneyView(props.game).actions.filter(a=>points.value.find(p=>p.id===selection.value)?.actions.includes(a.kind)));
const reading=computed(()=>{
 const r=read.value,d=data.value;
 if(!r)return d.opening;
 if(selection.value==="old-object"&&r.inspect)return d.inspection[r.side];
 if(selection.value==="old-reference"&&r.measure)return d.measurement[r.side];
 if(selection.value==="old-trial"&&r.proved)return d.proved;
 return d.opening;
});
function select(id:string) {
 const point=points.value.find(p=>p.id===id);
 if(!point)return;
 if(id==="old-exit"){emit("exit");return;}
 receipt.value="";
 selection.value=id;
 const footX = id === "old-object" && shedLeft.value ? 42 : Math.min(75,point.x-3);
 actor.walkTo({x:footX,y:86},undefined,point.x);
}
function perform(a:NascentJourneyAction["kind"]){
 if(props.busy||!rows.value.some(r=>r.kind===a&&!r.error))return;
 actor.skip();selection.value="";emit("act",{type:"nascentJourney",action:{kind:a}});
}
</script>
<template>
 <NarrativeStage ref="stage" class="old-site-field" :stage-key="'old-'+site" :image="data.image" :title="data.name" :body="data.opening" :goal="receipt ? '' : data.opening" :hotspots="points" :active="selection" compact-inspector @select="select" @close="selection='';actor.cancel()">
  <template v-if="shedLeft" #prop-old-object>
    <span class="prop-art drying-line" aria-hidden="true"><i/><i/><i/></span>
  </template>
  <template #world>
   <div class="field-objects" :class="[site,{measured:read?.measure, proved:read?.proved, reverse:read?.side, 'skins-hung':shedLeft, cracked:site==='snow'&&j.oldSites?.platform}]" aria-hidden="true">
    <i class="left"/><i class="right"/><i class="mark"/><i class="glint"/>
    <img v-if="site==='ruler'" src="/art/review-fixes/survey-boat.webp" alt=""/>
   </div>
   <WalkingActor :character="heroArt(game.social.gender,game.realm)" label="你" :position="position" :pose="read?.proved?'guard':'idle'" :moving="moving" :frame="frame" :facing="facing"/>
   <aside v-if="!selection&&receipt" class="field-note" role="status">{{receipt}}</aside>
  </template>
  <p v-if="selection!=='old-trial' || read?.proved || (!read?.inspect && !read?.measure && !trialReceipt)">{{reading}}</p>
  <template v-if="selection==='old-trial' && !read?.proved">
    <p v-if="trialReceipt" class="trial-response" role="status">{{trialReceipt}}</p>
    <p v-if="read?.inspect">{{data.inspection[read.side]}}</p>
    <p v-if="read?.measure">{{data.measurement[read.side]}}</p>
  </template>
  <p v-if="site==='snow'&&j.oldSites?.platform">无人台的雪从旧落脚处一直裂到了背风线外，药圃仍然完整。</p>
  <div v-if="rows.length" :class="{ 'trial-choices': selection === 'old-trial' && !read?.proved }">
    <article v-for="row in rows" :key="row.kind"><button :data-journey-action="row.kind" :disabled="busy||!!row.error" @click="perform(row.kind)">{{row.label}}<small v-if="row.months"> · {{row.months}}月</small></button><p v-if="row.error">{{row.error}}</p></article>
  </div>
 </NarrativeStage>
</template>
<style scoped>
.field-objects{position:absolute;inset:0;pointer-events:none}.field-objects i,.field-objects img{position:absolute;display:block}.left{left:34%;top:52%}.right{left:71%;top:47%}.mark{left:52%;top:69%}.glint{left:71%;top:52%}
.lamp .left{height:23%;width:3%;background:repeating-linear-gradient(84deg,#493022,#67442c 22%,#977151 40%);border-radius:25% 24% 9% 12%;transform:rotate(-8deg)}.lamp .right{height:8%;width:3%;background:radial-gradient(#fff1ab,#d79c43 35%,#643e28 65%);border-radius:45%;box-shadow:0 0 14px #f2b55a;transform-origin:top}.lamp.measured .right{animation:sway 2s ease-in-out infinite alternate}.lamp.proved .right{animation:none;box-shadow:0 0 22px #ffe99c}
.shed .left,.shed .mark{width:11%;height:5%;border:5px dashed #a59d7c;border-radius:50%;transform:rotate(-19deg);opacity:.85}.shed .mark{width:7%;opacity:.7}.shed.measured .right,.pear.measured .right,.pear.measured .left{width:.6%;height:12%;background:linear-gradient(#da765d,#e5d9ab 40%,#6a5736);transform:rotate(9deg)}
.snow .left,.snow .right{width:24%;height:12%;background:#4353629c;clip-path:polygon(0 79%,58% 20%,71% 69%,100% 83%,49% 79%);transform:rotate(-12deg)}.snow .right{left:51%;transform:scaleX(-1)}.snow.measured .right{filter:brightness(1.65)}.snow.reverse.measured .left{filter:brightness(1.8)}.snow.cracked .mark{width:28%;height:7%;background:#37464c;clip-path:polygon(0 70%,39% 48%,50% 62%,71% 24%,100% 15%,69% 39%,51% 76%,34% 62%)}
.pear .mark{width:21%;height:4%;border-bottom:4px solid #c0ab74;border-radius:50%;transform:rotate(-12deg)}.pear.measured .left{background:linear-gradient(#c56149,#ae7956 35%,#695836)}.pear.measured .right{background:linear-gradient(#e6e2cc,#968d70 35%,#514d41)}.pear.reverse .right{filter:sepia(.8) saturate(3)}
.ruler .left,.ruler .right{width:.9%;height:21%;background:repeating-linear-gradient(0deg,#89734e 0 14%,#513b29 15% 17%);transform:rotate(4deg)}.ruler img{width:16%;left:42%;top:56%;transition:transform 1.2s}.ruler.measured img{transform:translateX(28%)}.ruler.proved img{transform:translateX(66%)}
.field-note{z-index:3;position:absolute;bottom:max(9%,64px);left:3%;max-width:min(65%,620px);padding:.55rem .8rem;background:#172426e8;color:#fff4d4;border-left:2px solid #cbb27d;font-size:.88rem;line-height:1.5;pointer-events:none}@keyframes sway{to{transform:rotate(13deg)}}@media(prefers-reduced-motion:reduce){.field-objects *{animation:none!important;transition:none!important}}
.old-site-field.scene-paused .field-objects *{animation-play-state:paused!important}
.shed.skins-hung :is(.left,.mark,.glint) {display:none}
.drying-line {display:flex;justify-content:space-around;align-items:flex-start;width:clamp(48px,6vw,96px);height:clamp(23px,3.2vw,48px);border-top:3px solid #735b40;transform:rotate(-3deg)}
.drying-line i {height:80%;width:17%;border:2px dashed #cdc2a0;border-radius:18% 11% 60% 44%;background:repeating-linear-gradient(35deg,#968b6fe3 0 4px,#b6aa8be6 4px 6px);transform:rotate(7deg)}
.drying-line i:first-child {height:53%}.drying-line i:last-child {height:97%}
.trial-response { border-left:2px solid #cbb27d; padding-left:10px; }
.old-site-field { --story-inspector-max-height: max(240px, 60dvh); }
.trial-choices { display:grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap:8px; }
.trial-choices button { width:100%; height:100%; }
</style>
