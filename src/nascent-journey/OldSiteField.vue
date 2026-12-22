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
const watched = computed(() => j.value.people?.memories?.includes("watch"));
const canSend = computed(() => j.value.voyage.returned && j.value.growth.cultivation >= 1200 && !j.value.gate.opened);
const bank = computed(() => j.value.oldSites?.bank);
const points=computed(()=>[
  ...(props.site === "lamp" ? [{id:"night-watch",label:"值夜弟子",x:87,y:38,actions:watched.value ? ["teachLampWatch"] : ["readJiWatch"]}] : []),
  {id:"old-object",label:data.value.inspectLabel,x:shedLeft.value ? 12 : 37,y:shedLeft.value ? 58 : 63,actions:[fieldMove(props.site,"inspect")]},
  {id:"old-reference",label:data.value.measureLabel,x:74,y:51,actions:[fieldMove(props.site,"measure")]},
  {id:"old-trial",label:shedLeft.value ? "当日借影处" : ["移步试桩","借影过泉","试落背风坡","推板分水","实船校尺"][["lamp","shed","snow","pear","ruler"].indexOf(props.site)],x:55,y:72,actions:[fieldMove(props.site,"first"),fieldMove(props.site,"second"),...after.value]},
  {id:"old-exit",label:"沿原路返回",x:13,y:73,actions:[]}
]);
const rows=computed(()=>nascentJourneyView(props.game).actions.filter(a=>points.value.find(p=>p.id===selection.value)?.actions.includes(a.kind)));
const reading=computed(()=>{
 const r=read.value,d=data.value;
 if(selection.value==="night-watch"){
   if(bank.value==="both") return j.value.oldSites?.ward
     ? "弟子把一根湿绳摊在桩头。「岸工捎回来的。您看这块磨白的，担架从这儿过，灯还亮着。」"
     : "弟子背着同门，侧身让过灯钩。「前辈，旧闸上您一步就护住了人和灯。我走到这儿，怎么还得换一回脚？」";
   if(bank.value==="dark") return j.value.oldSites?.darkLanding
     ? "弟子闭了眼，拿木剑在桩上笃笃敲了两声。「听见第二声再落脚。旧闸那夜，他们就是这样把人接回来的。」"
     : "弟子把灯吹灭，扶住身边的同门。「听我报步。旧闸灯架断了，咱们也摸黑走一趟。」";
   if(bank.value==="lamp") return "弟子解下腰带，把同门牢牢缚在背上。「旧闸的灯保住了，可伤员又挨了一道浪。今夜咱们带人过桩。」";
   if(j.value.oldSites?.ward) return "弟子把绳结往肩后推了半掌。「旧闸来信，副索系好了。前辈，我再背师弟走一趟。」";
   if(!watched.value) return "值夜弟子捧着一册发黄的簿子。「前辈，换灯怎么还要记脚印？您替我看看？」";
   if(!r?.inspect || !r.measure) return "「这根桩上，剑痕怎么总偏半掌？我挂灯给您看，您瞧瞧我肩后。」";
   if(j.value.gate.opened) return "「山下说旧闸已经开过了。今夜轮我护送新来的师弟下山。」";
   return canSend.value ? "「前辈，岸工来借我们这副灯索，说是旧闸有一段石阶太窄。您能教我带人过一趟么？」" : "「等两岸试过船，我也想去旧闸守一回夜。到时候您再教我一趟，可好？」";
 }
 if(props.site==="snow" && selection.value==="old-trial") {
   if(j.value.oldSites?.bird==="rescued") return "背风石后留下几根白翎。你踏上石阶，岭外应了一声清唳。";
   if(j.value.oldSites?.bird==="rested") return "旧日那堆彩石旁添了几道新刻痕。又有药船在这里落过帆。";
 }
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
 const footX = id === "night-watch" ? 59 : id === "old-object" && shedLeft.value ? 42 : Math.min(75,point.x-3);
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
   <div v-if="site==='lamp'" class="night-pupil" :class="{showing:watched, blackened:bank==='dark', raised:bank==='both'}">
     <img src="/art/hero-male/foundation-guard.webp" alt="值夜弟子"/>
     <span v-if="read?.measure || bank" class="low-lamp"></span>
   </div>
   <WalkingActor :character="heroArt(game)" label="你" :position="position" :pose="read?.proved?'guard':'idle'" :moving="moving" :frame="frame" :facing="facing"/>
   <aside v-if="!selection&&receipt" class="field-note" role="status">{{receipt}}</aside>
  </template>
  <p v-if="selection==='night-watch' && rows.some(row=>row.kind==='teachLampWatch' && !row.error)">合练一月，岸工照图架副索。到时你可先抢救伤员。</p>
  <p v-if="selection!=='old-trial' || (site==='snow' && j.oldSites?.bird) || read?.proved || (!read?.inspect && !read?.measure && !trialReceipt)">{{reading}}</p>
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
.night-pupil{position:absolute;right:3%;bottom:18%;width:19%;height:36%;pointer-events:none}
.night-pupil img{width:100%;height:100%;object-fit:contain;object-position:center bottom;filter:drop-shadow(0 6px 5px #152d2d73)}
.low-lamp,.lamp .right {background:url("/art/items/spirit-lantern.webp") center/contain no-repeat;filter:drop-shadow(0 0 5px #ffba58);transform-origin:45% 0}
.low-lamp {position:absolute;left:7%;top:28%;width:25%;height:24%}
@media(prefers-reduced-motion:no-preference){.showing .low-lamp{animation:lift-lamp 1.3s ease-out}@keyframes lift-lamp{0%{transform:translate(-90%,120%) rotate(20deg)}70%{transform:rotate(-14deg)}}}

.field-objects{position:absolute;inset:0;pointer-events:none}.field-objects i,.field-objects img{position:absolute;display:block}.left{left:34%;top:52%}.right{left:71%;top:47%}.mark{left:52%;top:69%}.glint{left:71%;top:52%}
.lamp .left,.lamp .mark {height:25%;width:3%;background:linear-gradient(90deg,#291b16,#86583c 29%,#a87951 42%,#60402c 71%,#33231b);border-radius:14% 14% 8% 8%;box-shadow:3px 5px 5px #19182163}
.lamp .left{transform:rotate(-8deg)}
.lamp .left::before,.lamp .mark::before {content:"";position:absolute;inset:-2% 0 auto;height:6%;background:#b7956b;border-radius:50%;box-shadow:0 3px 0 #442d1c}
.lamp .left::after{content:"";position:absolute;inset:23% 0 auto;height:2%;background:#f0cd94;transform:skewY(-29deg);box-shadow:1px 4px 0 #3c281d,0 9px 0 #b99974}
.lamp .mark {left:65%;top:40%;height:38%;width:2.3%}
.lamp .mark::after {content:"";position:absolute;top:5%;left:-40%;width:410%;height:3.5%;background:linear-gradient(#cf9063,#633d23 58%,#261913);border-radius:10%;box-shadow:1px 2px 2px #281812a6}
.lamp .right {left:69.5%;top:42.6%;height:12%;width:7%}
.lamp.measured .right{animation:sway 2s ease-in-out infinite alternate}
.lamp.proved .right{animation:none;filter:drop-shadow(0 0 12px #ffe99c)}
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

<style scoped>
.night-pupil.blackened .low-lamp{filter:brightness(.45) saturate(.45) drop-shadow(0 2px 3px #15121388);animation:none}
.night-pupil.raised .low-lamp{filter:drop-shadow(0 0 7px #ffd788) drop-shadow(0 0 14px #ffe4a2ba)}
</style>
