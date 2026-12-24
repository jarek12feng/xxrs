<script setup lang="ts">
import { computed,onMounted,ref,watch } from "vue";
import type { State } from "../world";
import NarrativeStage from "../scene2d/NarrativeStage.vue";
import WalkingActor from "../scene2d/WalkingActor.vue";
import { useSceneApproach } from "../scene2d/use-scene-approach";
import { heroArt } from "../presentation/art";
import { tideHint } from "./tide-inheritance";
import { pupilAt } from "./pupils";
import { ferryInsight } from "./lesson-effects";
import { isLessonMove, lessonAt, lessons, rememberedLesson, scaleAt } from "./field-lessons";
import { atReflection, fieldMove, oldSiteScene, oldSiteTrialReceipt, type OldSite } from "./old-sites";
import type { NascentJourneyAction } from "./rules";
import { nascentJourneyView } from "./view";
const props=defineProps<{game:State;site:OldSite;busy:boolean}>();
const emit=defineEmits<{act:[intent:{type:"nascentJourney";action:NascentJourneyAction}];exit:[]}>();
const j=computed(()=>props.game.nascentJourney);
const data=computed(()=>oldSiteScene(j.value, props.site, props.game));
const shedLeft = computed(() => props.site === "shed" && j.value.oldSites?.shedLeft);
const read=computed(()=>j.value.oldSites?.readings[props.site]);
const lesson=computed(()=>lessonAt(props.game));
const pupil = computed(() => {
 const student = pupilAt(props.game);
 return student && lessons[student.form].site === props.site ? student : undefined;
});
const selection=ref("");
const stage = ref<InstanceType<typeof NarrativeStage>>();
onMounted(() => {
  const scene = stage.value?.$el as HTMLElement | undefined;
  scene?.querySelector<HTMLButtonElement>('[data-hotspot="old-object"]')?.focus({ preventScroll: true });
});
const insight=computed(()=>{
  const q=lesson.value;
  if(!q?.ready || q.site!=="ruler" || props.site!=="ruler" || !read.value?.proved || !q.form || !j.value.oldSites?.readings[lessons[q.form].site]?.proved)return;
  return lessons[q.form];
});
const beyond = computed(() => atReflection(j.value, props.site));
const fieldGoal = computed(() => {
  if (pupil.value) return pupil.value.text;
  if (beyond.value && !j.value.oldSites?.lessons?.last && j.value.growth.cultivation >= 2400)
    return "两岸的水痕已合在一处。归一时分念尽收，如今水中只余钟声，已不能续招。";
  return rememberedLesson(j.value, props.site) || data.value.opening;
});
const echoHint=computed(()=>{
  const offer=lesson.value;
  if(offer?.site!=="ruler"||!offer.ready||!offer.form)return "";
  const f=offer.form,first=j.value.oldSites?.lessons?.first;
  if(!j.value.oldSites?.readings[lessons[f].site]?.proved)return lessons[f].clue+" 可先循此线索前去，回来再悟本门功法。";
  if(first?.choice==="teach" && first.form===f) {
    const student = pupilAt(props.game);
    if (student?.canLearn) return student.place+"的后辈另有一式，尚可回去看看。";
    if (student && j.value.oldSites?.lessons?.revisedAt !== undefined) return student.name+"留下的那一式，在水里重现了。";
    return lessons[f].answer;
  }
  return "";
});
const lessonReady=computed(()=>lesson.value?.ready && lesson.value.site===props.site && read.value?.proved);
const teaching = computed(() => lessonReady.value && props.site !== "ruler");
const receipt=ref(oldSiteTrialReceipt(j.value, props.site, props.game) ||
  (lessonReady.value ? data.value.proved : ""));
const trialReceipt = computed(() => oldSiteTrialReceipt(j.value, props.site, props.game));
watch(()=>j.value.note, note=>{receipt.value=note;});
const actor=useSceneApproach({animated:()=>true,initial:{x:shedLeft.value ? 44 : 29,y:86}});
const {position,moving,frame,facing}=actor;
const after=computed(()=>props.site==="shed"?["leaveSnakeSkin"]:props.site==="snow"?["rescueSnowBird","restOnPlatform"]:[]);
const watched = computed(() => j.value.people?.memories?.includes("watch"));
const canSend = computed(() => j.value.voyage.returned && j.value.growth.cultivation >= 1200 && !j.value.gate.opened);
const bank = computed(() => j.value.oldSites?.bank);
const trialLabel = computed(() => {
  if (pupil.value) return pupil.value.sign;
  if (teaching.value) return props.site === "lamp" ? "桩前传剑" : props.site === "pear" ? "梨下传艺" : "泉边传息";
  if (beyond.value) return j.value.oldSites?.lessons?.last ? "钟声散处" : read.value?.proved ? "静观余音" : "合拢分念";
  if (shedLeft.value) return "当日借影处";
  if (j.value.confluence && j.value.growth.cultivation >= 1200) {
    if (props.site === "pear") return "试封炽脉";
    if (props.site === "lamp") return "试展剑域";
  }
  return {lamp:"移步试桩",shed:"借影过泉",snow:"试落背风坡",pear:"推板分水",ruler:"实船校尺"}[props.site];
});
const points=computed(()=>[
  ...(insight.value?[{id:"insight",label:insight.value.prop,x:60,y:47,actions:["applyLesson","chartFerry","listenTide"]}]:[]),
  ...(props.site === "lamp" ? [{id:"night-watch",label:"值夜弟子",x:87,y:38,actions:watched.value ? ["teachLampWatch"] : ["readJiWatch"]}] : []),
  {id:"old-object",label:data.value.inspectLabel,x:shedLeft.value ? 12 : props.site==="ruler" ? 27 : 37,y:shedLeft.value ? 58 : props.site==="ruler" ? 54 : 63,actions:[fieldMove(props.site,"inspect")]},
  {id:"old-reference",label:data.value.measureLabel,x:74,y:51,actions:[fieldMove(props.site,"measure")]},
  {id:"old-trial",labelOnly:props.site==="lamp",label:trialLabel.value,x:55,y:72,actions:[fieldMove(props.site,"first"),fieldMove(props.site,"second"),...after.value,"learnFromPupil","keepLesson","teachLesson","chartFerry","applyLesson","listenTide"]},
  {id:"old-exit",labelOnly:props.site==="lamp",label:beyond.value?"收念回古渡":"沿原路返回",x:13,y:73,actions:[]}
]);
const rows=computed(()=>nascentJourneyView(props.game).actions.filter(a=>points.value.find(p=>p.id===selection.value)?.actions.includes(a.kind)));
const reading=computed(()=>{
 const r=read.value,d=data.value;
 if((selection.value==="insight" || selection.value==="old-trial") && insight.value)return insight.value.trouble;
 if(selection.value==="night-watch"){
   if(teaching.value) return j.value.oldSites?.ward
     ? "弟子把副索挂回灯钩。「背人过桩，师弟们都会了。前辈，您能在桩上留半道剑痕，让我们自己接下去么？」"
     : "弟子用木剑在歪桩上比画。「前辈，这一剑到灯下，余下半道让我自己走，成么？」";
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
 if(selection.value==="old-trial"&&pupil.value)return pupil.value.text;
 if(selection.value==="old-trial"&&r.proved)return beyond.value && j.value.growth.cultivation >= 2400 ? fieldGoal.value : rememberedLesson(j.value,props.site)||d.proved;
 return d.opening;
});
function select(id:string) {
 const point=points.value.find(p=>p.id===id);
 if(!point)return;
 if(id==="old-exit"){emit("exit");return;}
 receipt.value="";
 selection.value=id;
 const footX = props.site === "ruler" && (id === "insight" || id === "old-trial") ? 39 : id === "night-watch" ? 59 : id === "old-object" && shedLeft.value ? 42 : Math.min(75,point.x-3);
 actor.walkTo({x:footX,y:86},undefined,point.x);
}
function perform(a:NascentJourneyAction["kind"]){
 if(props.busy||!rows.value.some(r=>r.kind===a&&!r.error))return;
 actor.skip();selection.value="";emit("act",{type:"nascentJourney",action:{kind:a}});
}
</script>
<template>
 <NarrativeStage ref="stage" class="old-site-field" :stage-key="'old-'+site" :image="data.image" :title="data.name" :body="fieldGoal" :goal="receipt ? '' : fieldGoal" :hotspots="points" :active="selection" compact-inspector @select="select" @close="selection='';actor.cancel()">
  <template v-if="shedLeft" #prop-old-object>
    <span class="prop-art drying-line" aria-hidden="true"><i/><i/><i/></span>
  </template>
  <template #world>
   <div class="field-objects" :class="[site,{measured:read?.measure, proved:read?.proved, reverse:read?.side, 'skins-hung':shedLeft, cracked:site==='snow'&&j.oldSites?.platform}]" aria-hidden="true">
    <template v-if="!beyond"><i class="left"/><i class="right"/><i class="mark"/><i class="glint"/></template>
    <div v-if="beyond" class="echo" :class="{heard:read?.inspect,answered:read?.measure,quiet:j.oldSites?.lessons?.last}">
      <span/><span/>
    </div>
    <div v-else-if="site==='ruler'" class="skiff">
      <img class="hull" src="/art/review-fixes/survey-boat.webp" alt=""/>
    </div>
   </div>
   <div v-if="site==='lamp'" class="night-pupil" :class="{showing:watched, blackened:bank==='dark', raised:bank==='both'}">
     <img src="/art/hero-male/foundation-guard.webp" alt="值夜弟子"/>
     <span v-if="read?.measure || bank" class="low-lamp"></span>
   </div>
   <WalkingActor :character="heroArt(game)" label="你" :position="position" :pose="read?.proved?'guard':'idle'" :moving="moving" :frame="frame" :facing="facing"/>
  </template>
  <template #foreground>
   <aside v-if="!selection&&receipt" class="field-note" role="status">{{receipt}}
     <button v-if="lessonReady && lesson" class="try-lesson" @click="select(insight?'insight':'old-trial')">{{teaching ? trialLabel : insight ? '凝神看'+insight.prop : '静观 · 天门倒影'}}</button>
   </aside>
  </template>
  <p v-if="selection==='night-watch' && rows.some(row=>row.kind==='teachLampWatch' && !row.error)">合练一月，岸工照图架副索。到时你可先抢救伤员。</p>
  <p v-if="selection!=='old-trial' || (site==='snow' && j.oldSites?.bird) || read?.proved || (!read?.inspect && !read?.measure && !trialReceipt)">{{reading}}</p>
  <button v-if="teaching && ['night-watch','old-object','old-reference'].includes(selection)" class="try-lesson" @click="select('old-trial')">{{trialLabel}}</button>
  <template v-if="selection==='old-trial' && !read?.proved">
    <p v-if="trialReceipt" class="trial-response" role="status">{{trialReceipt}}</p>
    <p v-if="read?.inspect">{{data.inspection[read.side]}}</p>
    <p v-if="read?.measure">{{data.measurement[read.side]}}</p>
  </template>
  <p v-if="site==='snow'&&j.oldSites?.platform">无人台的雪从旧落脚处一直裂到了背风线外，药圃仍然完整。</p>
  <p v-if="site==='ruler' && selection==='old-trial' && read?.proved && lesson?.ready && !rows.length" class="trial-response">
    {{echoHint}} {{tideHint(game)}} 可先收念回古渡，钟声还在。
  </p>
  <div v-if="rows.some(r=>isLessonMove(r.kind))" class="trial-response">
    <template v-if="j.growth.cultivation===2399">婴元已满，钟声只容一悟。归一收念前仍能悟一招。{{j.people?.tide ? "" : tideHint(game)}}{{echoHint}}</template>
    <template v-else-if="site==='ruler'"><template v-if="j.people?.tide">旧尺的拓痕浮上水面。</template><template v-else>{{tideHint(game)}}</template>{{echoHint}} <template v-if="insight || j.people?.tide">钟声只容一悟。劫云破两重收功，最多另得 {{ferryInsight}} 婴元。</template><template v-else>此刻收念，便不再有参悟本门功法的机会。</template></template>
    <template v-else-if="pupil">若照此改练，劫云中的本门招式也会随之改变。也可保留原式，径往古渡。</template>
    <template v-else-if="j.growth.cultivation===1799">婴元已满。还可传艺，一年后再来看后辈如何用它。</template>
    <template v-else>传艺一年后，重访此处可看后辈改招。归一实测完成、婴元达 {{scaleAt}}，在天门倒影中续招最多另得 60 婴元。</template>
  </div>
  <div v-if="rows.length" :class="{ 'trial-choices': selection === 'old-trial' && !read?.proved }">
    <article v-for="row in rows" :key="row.kind"><button :data-journey-action="row.kind" :disabled="busy||!!row.error" @click="perform(row.kind)">{{row.label}}<small v-if="isLessonMove(row.kind)" style="display:block">{{row.detail}}</small><small v-if="row.months"> · {{row.months}}月</small></button><p v-if="row.error">{{row.error}}</p></article>
  </div>
 </NarrativeStage>
</template>
<style scoped>
.try-lesson{pointer-events:auto;display:block;margin-top:6px;color:#ffe1a4;background:#294338;border:1px solid #b1a072;padding:7px 15px}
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
.ruler .left,.ruler .right{width:.9%;height:21%;background:repeating-linear-gradient(0deg,#89734e 0 14%,#513b29 15% 17%);transform:rotate(4deg)}
.skiff {position:absolute;width:16%;aspect-ratio:3/2;left:42%;top:56%;transition:transform 1.2s}
.measured .skiff {transform:translateX(28%)}
.proved .skiff {transform:translateX(66%)}
.hull {position:absolute;inset:0;width:100%}
.echo{position:absolute;inset:0;background:linear-gradient(0deg,#16344080,transparent 50%);color:#fff4b5}
.echo span{position:absolute;top:39%;width:26%;height:19%;border:2px solid;border-radius:50%;transform:rotate(-12deg);box-shadow:0 0 13px currentColor,inset 0 0 22px currentColor;opacity:.35;transition:all 1s ease}
.echo span:first-child{left:14%}
.echo span:last-child{right:13%;transform:rotate(12deg)}
.echo span::before,.echo span::after{content:"";position:absolute;border:1px solid;border-radius:50%;inset:8%}
.echo span::after{inset:22%}
:not(.reverse)>.echo.heard span:first-child,.reverse>.echo.heard span:last-child{opacity:1}
:not(.reverse)>.echo.answered span:last-child,.reverse>.echo.answered span:first-child{color:#bceaff;opacity:.8}
.proved .echo span:first-child{left:38%}
.proved .echo span:last-child{right:36%}
.proved .echo.quiet span:nth-child(n){opacity:0;transform:scale(1.5)}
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
