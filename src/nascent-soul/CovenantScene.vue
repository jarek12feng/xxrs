<script setup lang="ts">
import { usePeerArt } from "../presentation/use-peer-art";
const outfit = usePeerArt();
import { guestName } from "./guest-name";
import { pendingSuNews } from "../golden-story/companion";
import { goldenStoryQuote } from "../golden-story/rules";
import { companionIntimacy } from "../companion-voice";
import { withdrew } from "../nascent-journey/fourth/consequence";
import { formalSuExchange } from "../ties/record";
import { suAttire } from "../presentation/su-attire";
import { formatStones } from "../economy";
import OccasionScene from "../presentation/OccasionScene.vue";
import {covenantMeal} from "./occasion-conversations";
import WalkingActor from "../scene2d/WalkingActor.vue";
import { useSceneApproach } from "../scene2d/use-scene-approach";
import {computed,ref,watch} from 'vue';
import type {State,Intent} from '../world';
import NarrativeStage from '../scene2d/NarrativeStage.vue';
import {heroArt} from '../presentation/art';
import {nascentQuote,type NascentAction} from './rules';
import {companionContact} from './contact';
import {partnerName,covenantKeepsake,covenantMemory,covenantReady,covenantRenewalChoices} from './covenant';
const props=defineProps<{game:State;busy:boolean}>();
const emit=defineEmits<{act:[intent:Intent];close:[]}>();
const selected=ref('companion');
const mealOpen=ref(false);
const justMarried=ref(false);
const reply=ref("");
const meal=computed(()=>covenantMeal(props.game,justMarried.value));
watch(()=>props.game.nascentSoul.ceremony,(next,old)=>{if(next==='married' && old==='witnessed'){justMarried.value=true;mealOpen.value=true;}});
// The last entry also covers trials, cultivation and thunder. Only this visit's
// actual exchanges belong beside the courtyard choices.
watch(()=>props.game.nascentSoul,(next,old)=>{
 if (next.last === old.last) return;
 const exchanged = next.ceremony !== old.ceremony || next.contactedAt !== old.contactedAt ||
   (['meeting','form','token','promise'] as const).some(key => next.covenant[key] !== old.covenant[key]);
 reply.value = exchanged ? next.last : "";
 readHere.value = "";
});
watch(()=>!!meal.value,available=>{if(!available)mealOpen.value=false;});
const n=computed(()=>props.game.nascentSoul);
const c=computed(()=>n.value.covenant);
const weddingNight=computed(()=>props.game.social.gender==='male' &&
  (n.value.ceremony==='witnessed' || (n.value.ceremony==='married' && justMarried.value)));
const partnerArt=computed(()=>{
 if(props.game.social.gender==='female')
   return `/art/companionship/yinzhaochuan-${n.value.ceremony==='discussed'?'work':'travel'}.webp`;
 if(weddingNight.value) return suAttire.ceremony;
 return outfit("苏婉宁", "tea") ?? (props.game.realm >= 3 ? suAttire.jade : suAttire.tide);
});
const partner=computed(()=>partnerName(props.game));
const contact=computed(()=>companionContact(props.game));
const present=computed(()=>contact.value.availableForMeeting && contact.value.reliable && (contact.value.present || contact.value.invitationCurrent));
const lover=computed(()=>props.game.social.bonded||props.game.foundationJourney.bond==='promised'||props.game.foundationJourney.bond==='covenant');
const suLetter = computed(() => pendingSuNews(props.game) && !goldenStoryQuote(props.game, { kind: "companion" }).error);
const friend = computed(() => props.game.social.gender === "male" && !lover.value);
const readHere = ref("");
watch(() => props.game.goldenStory.companionConfirmedAt, (at, before) => {
 if (before === null && at !== null) readHere.value = props.game.goldenStory.last;
});
const renewing=computed(()=>props.game.foundationJourney.bond==='covenant' && ['none','deferred','solitary'].includes(n.value.ceremony));
const phase=computed(()=>!present.value?'古渡小院 · 灯下候信':n.value.ceremony==='witnessed'?'同心之约 · 灯下待席':n.value.ceremony==='married'||n.value.ceremony==='renewed'?'旧约新灯':n.value.ceremony==='discussed'?'同心之约 · 筹备':'古渡小院 · 重逢');
const preparing = computed(() => present.value && lover.value && n.value.ceremony === 'discussed');
const speech = computed(() => {
 if (!present.value) return "";
 const su = props.game.social.gender === "male";
 const emerged = props.game.realm === 3 && n.value.emerged;
 if (su && formalSuExchange(props.game)) {
   if (withdrew(props.game.nascentJourney?.fourth) && lover.value)
     return "你回来了。家里的灯给你留着。船上的事，明日去渡房交接吧。";
   return "道友请坐。新量的水线在这张图上。对过了数，劳你在渡簿上留个名。";
 }
 switch (n.value.ceremony) {
  case 'married': {
   if (justMarried.value) return su
     ? '夫君，我今日真高兴。再坐一会儿吧，我还想多叫你几声。'
     : '娘子。……嗯，叫得还有点生。娘子，茶要凉了。';
   if (emerged) return su
     ? '夫君，别忙着给我讲天劫。先让我抱一会儿，好不好？'
     : '娘子，回来啦。外头都在贺你结婴，我只盼着你能早些回家吃饭。';
   return su ? '夫君，路上还好么？过来坐，我替你揉揉肩。'
     : '娘子，路上还好么？给你留的茶都换过两回了。';
  }
  case 'witnessed': return su ? '来，坐我身边。手给我，怎么比我抖得还厉害呀？' : '来，坐我身边。方才落笔时，我差点连自己的名字都写歪了。';
  case 'discussed': {
   if (!su) {
     if (c.value.promise === 'return') return '等你的信一到，我就去淘米。你说，光煮一锅粥够不够？';
     if (c.value.promise === 'letters') return '我把两处驿名抄在灯谱后头了。你那份要不要我也抄一遍？';
     return emerged ? '那阵雷声过去，我在渡口等了好久。下回出关，能不能先捎句话给我？' : '我想给你留盏灯。你闭关时，信托谁转交才好？';
   }
   return c.value.promise === 'none'
   ? emerged ? '往后你若再闭长关，我该往哪儿寄信？' : '等你闭关了，我该往哪儿寄信？'
   : c.value.promise === 'return' ? '说好了啊，出关就给我捎个平安信。哪怕只写两个字呢。'
     : '等我换了住处，头一封信就寄给你。你可也得记着告诉我呀。';
  }
  case 'renewed': return props.game.social.gender === 'male'
   ? '夫君，往哪边走？我也想跟你多走一段。'
   : '娘子，先别忙着走。我陪你走到渡口吧。';
  default:
   if (renewing.value) return props.game.social.gender === 'male'
     ? '夫君，你瞧，这道折痕还在呢。咱们把旧约摊开看看吧。'
     : '娘子，坐近些。还记得咱们当年写下的那几句话么？';
   if (companionIntimacy(props.game) === 'beloved') {
     if (n.value.ceremony === 'deferred') return su ? '纸笔都在案上。你若想聊，就坐下来慢慢说吧。' : '上回送你回去，路上有好几回想开口。今儿……还是你先说吧。'
     if (su && c.value.meeting === 'listen') return '你要是也有空，咱们就一道去。来，把你那张图也摊开。';
     if (su && c.value.meeting === 'remember') return '坐这儿就好。你方才说到哪儿了？';
     if (emerged) return su ? '隔着那么多人，我哪看得清你呀。过来些，让我好好瞧瞧。'
       : '我在渡口见着你就想喊你。可一开口，嗓子竟哑了。';
     return su ? '你来啦！我方才还在想，见了你，头一句该怎么说呢。'
       : '我听见脚步声，便出来了。还好这回没认错。';
   }
   if (su && props.game.goldenStory.reunion.stage === "departed") {
     if (emerged) return "那晚雷响，侧堤的绳结都震松了。今日见你亲自过来，我就把那封问安的信收起来了。";
     return props.game.goldenStory.reunion.sharing === "public"
       ? "还记得咱们标的那个落脚处么？昨日又有两人循着那张图，在潮隙底下找到了灵脉。"
       : "你看，侧堤那页图，我还夹在这本旧册里。潮水又往东挪了半尺。";
   }
   return su ? '来，坐这边吧。沿途的水路还好走么？' : '路上还顺当么？我正想问你渡口那几盏灯亮不亮。';
 }
});
const hotspots=computed(()=>[
 {id:'companion',kind:present.value?'person' as const:undefined,hitArea:present.value?{x:55,y:62,width:14,height:50}:undefined,label:present.value?partner.value:'约见与来信',speaker:partner.value,speechAnchor:{x:55,y:39},speech:speech.value,x:52,y:50},
 ...(present.value && (preparing.value || renewing.value || n.value.ceremony === 'witnessed')
  ? [{id:'table',label:n.value.ceremony==='witnessed'?'灯下饭桌':'信物与约书',labelOnly:true,x:67,y:59}] : []),
 ...(preparing.value ? [{id:'lantern',label:'院中灯火',labelOnly:true,x:30,y:28}] : []),
 {id:'exit',label:props.game.realm===3?'回出关礼庭':'回古渡静室',labelOnly:true,x:17,y:83},
]);
watch(hotspots, points => {
 if(selected.value && !points.some(point => point.id === selected.value)) selected.value='companion';
});
const walkReady=ref(false);
const besideSu={x:44,y:90};
const approach=useSceneApproach({animated:()=>walkReady.value,initial:weddingNight.value?besideSu:{x:36.5,y:90}});
watch(weddingNight,active=>{
 if(active && present.value) approach.walkTo(besideSu,undefined,54);
});
function select(id:string) {
 approach.cancel();
 if (id !== selected.value) reply.value = readHere.value = "";
 if(id==='exit'){emit('close');return;}
 selected.value=id;
 if(weddingNight.value && present.value){approach.walkTo(besideSu,undefined,54);return;}
 const target=id==='lantern'?{x:33,y:90,face:25}:id==='table'?{x:38,y:90,face:46}:{x:39,y:90,face:55.5};
 approach.walkTo({x:target.x,y:target.y},undefined,target.face);
}
watch(present,available=>{approach.cancel();if(!available){selected.value='companion';reply.value='';}});
const rows=computed(()=>{
 const rows:{label:string;action:NascentAction}[]=[];
 const add=(label:string,action:NascentAction)=>rows.push({label,action});
 const stage=n.value.ceremony;
 if(!present.value && !suLetter.value) add(props.game.social.gender === 'male' && formalSuExchange(props.game)
   ? '托渡房传信，约期核图' : '沿信路约见，等候回音',{kind:'contact'});
 if(present.value&&lover.value){
 if(['none','deferred','solitary'].includes(stage)){
  if(renewing.value) {
   if(selected.value==='companion' || selected.value==='table') rows.push(...covenantRenewalChoices(props.game));
  }
  else {
   add('说起我们曾一起走过的险路',{kind:'covenant',topic:'meeting',choice:'remember'});
   add('先问你，这些年过得如何',{kind:'covenant',topic:'meeting',choice:'listen'});
   if(c.value.meeting!=='none') add(stage==='deferred'?'再点院中灯，续议结契':'把心意说清，一同商议结契',{kind:'ceremony',choice:'discuss'});
  }
 }
 if(stage==='discussed'){
  if(selected.value==='lantern'){
   add('只留两盏灯，在院中行简礼',{kind:'covenant',topic:'form',choice:'quiet'});
   add('请能赴约的旧友来喝一盏茶',{kind:'covenant',topic:'form',choice:'friends'});
  }else if(selected.value==='table'){
   add('从旧图上描出两份归路',{kind:'covenant',topic:'token',choice:'map'});
   add('取两截素绳，一人系一结',{kind:'covenant',topic:'token',choice:'cord'});
  }else{
   add('约定长关出关后，先报平安，再回来吃饭',{kind:'covenant',topic:'promise',choice:'return'});
   add('约定各自远行时，留下新的信路',{kind:'covenant',topic:'promise',choice:'letters'});
  }
  if(covenantReady(c.value))add('点灯行礼，互换信物',{kind:'ceremony',choice:'witness'});
 }
 if(stage==='witnessed')add(props.game.social.gender === 'male' ? '收好约书，与苏婉宁坐下来吃饭' : '收好约书，与对方坐下来吃饭',{kind:'ceremony',choice:'meal'});
 }
 if(['none','discussed'].includes(stage))add(friend.value ? '独自立愿，留下行踪' : renewing.value ? '改日再续旧约' : '这一回先不行礼',{kind:'ceremony',choice:lover.value?'defer':'solitary'});
 return rows.map(r=>({...r,quote:nascentQuote(props.game,r.action)}));
});
const goal=computed(()=>{
 if (!present.value) {
  if (suLetter.value) return '案上压着一封药路来的信。封口那一笔，是苏婉宁的字。';
  if (!contact.value.known) return '灯下的信笺还是空的。你可以写下行踪，独自立愿。';
  if (!contact.value.reliable) return '驿中还没有回音。你可以先办自己的事。';
  if (!contact.value.availableForMeeting) return partner.value+'还在忙这趟勘潮的事，等得了空再约。';
  return '要在古渡相见，须先托驿使送一封信。';
 }
 if (n.value.ceremony === 'witnessed') return '约书上已落了两人的名字。还差最后一礼，一起到檐下吃顿饭。';
 if (!preparing.value) return '';
 if (c.value.promise === 'none') return '先和'+partner.value+'说好，往后远行或闭关怎样报平安。';
 if (c.value.form === 'none') return '到院中灯火旁，商量是否请旧友来见证。';
 if (c.value.token === 'none') return '到案前看看信物与约书，挑一件信物。';
 return '信物、礼式和往后的约定都已商定，可以点灯行礼了。';
});
</script>
<template>
 <OccasionScene v-if="mealOpen && meal" v-bind="meal" :busy="busy" @close="mealOpen=false"/>
 <NarrativeStage class="covenant-scene" image="/art/important-scenes/covenant-courtyard.webp" :title="phase" stage-key="covenant" :goal="goal" :body="reply" :hotspots="hotspots" :active="selected" @select="select" @close="selected='';approach.cancel()">
  <template #world>
<WalkingActor class="covenant-hero" :character="heroArt(game)" :label="game.name" :position="approach.position.value" :moving="approach.moving.value" :frame="approach.frame.value" :facing="approach.facing.value" @ready="walkReady=$event" />

   <img v-if="present" class="covenant-partner" :class="{'vow-complete':['witnessed','married','renewed'].includes(n.ceremony)}" :src="partnerArt" :alt="partner" />
   <div class="vow-lights" :class="{'lit':['witnessed','married','renewed'].includes(n.ceremony)}" aria-hidden="true"><i></i><i></i></div>
   <div v-if="preparing && c.token!=='none'" class="covenant-keepsake" role="img" :aria-label="c.token==='map'?'你们选定的两份归路图':'你们选定的两截素绳'">
     <img v-for="side in 2" :key="side" :src="'/art/oath-cinema/'+c.token+'.webp'" alt="" />
   </div>
   <div v-if="n.ceremony==='witnessed'&&c.witnesses.length" class="covenant-witnesses">{{c.witnesses.map(guestName).join(' · ')}}<small>在院中见证</small></div>
  </template>
  <template #status><p v-if="n.ceremony==='discussed'">{{c.form==='none'?'行礼未定':c.form==='quiet'?'两人简礼':'邀友相见'}} · {{c.token==='none'?'信物未选':c.token==='map'?'两份归路图':'一对素绳'}} · {{c.promise==='none'?'旧约待续':c.promise==='return'?'出关报平安':'远行留信路'}}</p></template>
  <p v-if="present && renewing && selected==='table'" class="covenant-prologue">旧约的纸角翘着，{{partner}}用{{covenantKeepsake(game)}}将它压平。</p>
  <p v-else-if="present && lover && !renewing && !reply && ['none','deferred','solitary'].includes(n.ceremony) && c.meeting==='none'" class="covenant-prologue">{{partner}}把茶推近了些，给你腾出半张桌子。</p>
  <p v-if="reply" :key="reply" class="covenant-dialogue" role="status">{{reply}}</p>
  <button v-if="meal" :disabled="busy" @click="justMarried=false;mealOpen=true">在灯下坐一会儿</button>
  <p v-if="readHere" class="covenant-dialogue" role="status">{{readHere}}</p>
  <p v-if="readHere && game.realm===2 && game.goldenStory.reunion.stage==='none' && contact.reliable" class="covenant-prologue">信纸背面画着古渡侧堤。若想一同去量水，可在传讯里回信相约。</p>
  <div class="covenant-actions">
   <button v-if="suLetter" :disabled="busy" @click="emit('act',{type:'goldenStory',action:{kind:'companion'}})">拆阅并核验苏婉宁的报喜信</button>
   <button v-for="r in rows" :key="JSON.stringify(r.action)" :disabled="busy||!!r.quote.error" @click="emit('act',{type:'nascentSoul',action:r.action})">{{r.label}}<small v-if="r.quote.months">{{r.quote.months}}月 · 灵石 {{formatStones(r.quote.stones)}}</small><small v-if="r.quote.error">{{r.quote.error}}</small></button></div>
  <template #notes><p v-if="present && c.meeting==='remember'">{{covenantMemory(game)}}</p><p v-if="c.witnesses.length">这一夜到场的旧识：{{c.witnesses.map(guestName).join('、')}}。</p><p v-if="c.promise!=='none'">{{c.promise==='return'?'你们约定，长关后先寄平安，再赴家常饭。':'你们约定，远行前互留新的信路。'}}</p></template>
 </NarrativeStage>
</template>
<style scoped>
.covenant-hero,.covenant-partner{position:absolute;bottom:10%;height:57%;width:23%;object-fit:contain;object-position:bottom;filter:drop-shadow(0 14px 10px #09191985);transition:transform .8s ease}
.covenant-hero{left:25%}.covenant-partner{left:44%}.covenant-partner.vow-complete{transform:translateX(-8%)}
.vow-lights{position:absolute;inset:0;opacity:0;transition:opacity 1s}.vow-lights.lit{opacity:1}.vow-lights i{position:absolute;width:180px;height:180px;background:radial-gradient(ellipse,#ffd28844,transparent 65%);border-radius:50%;left:10%;top:12%}.vow-lights i+i{left:81%;top:14%}
.covenant-keepsake{position:absolute;left:50%;top:46%;transform:translate(-50%,-50%);display:flex;pointer-events:none}
.covenant-keepsake img{width:clamp(20px,3vw,48px);filter:drop-shadow(0 2px 2px #24160b)}
.covenant-keepsake img:first-child{transform:rotate(-26deg)}
.covenant-witnesses{position:absolute;left:18%;bottom:5%;padding:8px 16px;background:#142727d9;color:#eadbbe;font-size:14px}.covenant-witnesses small{display:block}
.covenant-dialogue,.covenant-prologue{line-height:1.9;white-space:pre-line}.covenant-actions{display:grid;gap:9px}.covenant-actions button{text-align:left;line-height:1.6}.covenant-actions small{display:block}
@media(prefers-reduced-motion:no-preference){.covenant-dialogue{animation:covenant-answer .2s ease-out}}
@keyframes covenant-answer{from{opacity:0}to{opacity:1}}
@media(min-width:901px){.covenant-scene :deep(.conversation-dock) .covenant-actions{grid-template-columns:repeat(2,minmax(0,1fr))}.covenant-actions button:only-child{grid-column:1/-1}}
@media(prefers-reduced-motion:reduce){.covenant-hero,.covenant-partner,.covenant-keepsake,.vow-lights i{transition:none}}
@media(max-width:900px){.covenant-hero{left:18%;height:45%;width:28%}.covenant-partner{left:43%;height:45%;width:28%}}
.covenant-hero { bottom:auto; width:23%; height:57%; transform:translate(-50%,-100%); }
.covenant-hero :deep(.character-sprite) { width:100%;height:100%;min-height:0; }
@media(min-width:901px){
.covenant-scene :deep(.narrative-inspector:not(.narrative-notes, .conversation-dock)){left:auto;right:24px;top:210px;bottom:auto;width:min(420px,32%);max-height:calc(100% - 230px);transform:none}
}
</style>
