<script setup lang="ts">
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
const renewalReceipt=ref("");
const meal=computed(()=>covenantMeal(props.game,justMarried.value));
watch(()=>props.game.nascentSoul.ceremony,(next,old)=>{if(next==='married' && old==='witnessed'){justMarried.value=true;mealOpen.value=true;}});
watch(()=>props.game.nascentSoul.ceremony,(next,old)=>{
 if(next==='renewed' && old!=='renewed') renewalReceipt.value=props.game.nascentSoul.last;
});
watch(()=>!!meal.value,available=>{if(!available)mealOpen.value=false;});
const n=computed(()=>props.game.nascentSoul);
const c=computed(()=>n.value.covenant);
const partnerArt=computed(()=>props.game.social.gender==='male' && ['witnessed','married'].includes(n.value.ceremony)
 ? '/art/foundation-journey/shentinglan-vow.webp'
 : `/art/companionship/${props.game.social.gender==='male'?'shentinglan':'yinzhaochuan'}-${n.value.ceremony==='discussed'?'work':'travel'}.webp`);
const partner=computed(()=>partnerName(props.game));
const contact=computed(()=>companionContact(props.game));
const present=computed(()=>contact.value.availableForMeeting && contact.value.reliable && (contact.value.present || contact.value.invitationCurrent));
const lover=computed(()=>props.game.social.bonded||props.game.foundationJourney.bond==='promised'||props.game.foundationJourney.bond==='covenant');
const renewing=computed(()=>props.game.foundationJourney.bond==='covenant' && ['none','deferred','solitary'].includes(n.value.ceremony));
const phase=computed(()=>n.value.ceremony==='witnessed'?'礼成 · 灯下共餐':n.value.ceremony==='married'||n.value.ceremony==='renewed'?'旧约新灯':n.value.ceremony==='discussed'?'同心之约 · 筹备':'古渡小院 · 重逢');
const preparing = computed(() => present.value && lover.value && n.value.ceremony === 'discussed');
const speech = computed(() => {
 if (!present.value) return "";
 switch (n.value.ceremony) {
  case 'married': {
   const address = props.game.social.gender === 'male' ? '夫君' : '娘子';
   return justMarried.value
    ? `${address}，我今日真高兴。再坐一会儿吧。`
    : `${address}，路上还好么？过来坐。`;
  }
  case 'witnessed': return '来，坐我身边。';
  case 'discussed': return c.value.promise === 'none'
   ? '你若去闭关，我该往哪儿寄信？'
   : '';
  case 'renewed': return '你从哪边来的？我送你走一段。';
  default:
   if (renewing.value) return '你看，纸上的折痕还在。坐近些，我们把旧约摊开。';
   return lover.value ? '你来了。坐我这儿吧。' : '来，坐我这边。路上还顺当么？';
 }
});
const hotspots=computed(()=>[
 {id:'companion',kind:present.value?'person' as const:undefined,hitArea:present.value?{x:55,y:62,width:14,height:50}:undefined,label:present.value?partner.value:'约见与来信',speaker:partner.value,speechAnchor:{x:55,y:39},speech:speech.value,x:52,y:50},
 ...(present.value && (preparing.value || renewing.value || n.value.ceremony === 'witnessed')
  ? [{id:'table',label:n.value.ceremony==='witnessed'?'灯下饭桌':'信物与约书',labelOnly:true,x:67,y:59}] : []),
 ...(preparing.value ? [{id:'lantern',label:'院中灯火',labelOnly:true,x:30,y:28}] : []),
 {id:'exit',label:'回古渡静室',labelOnly:true,x:86,y:84},
]);
watch(hotspots, points => {
 if(selected.value && !points.some(point => point.id === selected.value)) selected.value='companion';
});
const walkReady=ref(false);
const approach=useSceneApproach({animated:()=>walkReady.value,initial:{x:36.5,y:90}});
function select(id:string) {
 approach.cancel();
 if(id==='exit'){emit('close');return;}
 selected.value=id;
 const target=id==='lantern'?{x:33,y:90,face:25}:id==='table'?{x:38,y:90,face:46}:{x:39,y:90,face:55.5};
 approach.walkTo({x:target.x,y:target.y},undefined,target.face);
}
watch(present,available=>{approach.cancel();if(!available){selected.value='companion';renewalReceipt.value='';}});
const rows=computed(()=>{
 const rows:{label:string;action:NascentAction}[]=[];
 const add=(label:string,action:NascentAction)=>rows.push({label,action});
 const stage=n.value.ceremony;
 if(!present.value) add('沿信路约见，等候回音',{kind:'contact'});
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
 if(stage==='witnessed')add('收好约书，与对方坐下来吃饭',{kind:'ceremony',choice:'meal'});
 }
 if(['none','discussed'].includes(stage))add('这一回先不行礼',{kind:'ceremony',choice:lover.value?'defer':'solitary'});
 return rows.map(r=>({...r,quote:nascentQuote(props.game,r.action)}));
});
const goal=computed(()=>!present.value?'对方尚未到场，旧信路仍通。相见须有双方约定。':n.value.ceremony==='discussed'?'一同筹备你们愿意的礼式，往后的约定由彼此商议。':n.value.ceremony==='witnessed'?'礼已成，饭桌摆在檐下。':'');
</script>
<template>
 <OccasionScene v-if="mealOpen && meal" v-bind="meal" :busy="busy" @close="mealOpen=false"/>
 <NarrativeStage class="covenant-scene" image="/art/important-scenes/covenant-courtyard.webp" :title="phase" stage-key="covenant" :goal="goal" :body="n.last" :hotspots="hotspots" :active="selected" @select="select" @close="selected='';approach.cancel()">
  <template #world>
<WalkingActor class="covenant-hero" :character="heroArt(game.social.gender,game.realm)" :label="game.name" :position="approach.position.value" :moving="approach.moving.value" :frame="approach.frame.value" :facing="approach.facing.value" sheet="/art/scene2d/foundation-walk/hero-male-v1.png" @ready="walkReady=$event" />

   <img v-if="present" class="covenant-partner" :class="{'face-player':game.social.gender==='male','vow-complete':['witnessed','married','renewed'].includes(n.ceremony)}" :src="partnerArt" :alt="partner" />
   <div class="vow-lights" :class="{'lit':['witnessed','married','renewed'].includes(n.ceremony)}" aria-hidden="true"><i></i><i></i></div>
   <div v-if="c.token!=='none' && (preparing || n.ceremony==='witnessed')" class="covenant-keepsake" :class="[c.token,{exchanged:n.ceremony==='witnessed'}]" role="img" :aria-label="c.token==='map'?'你们选定的两份归路图':'你们选定的两截素绳'"><i/><i/></div>
   <div v-if="n.ceremony==='witnessed'&&c.witnesses.length" class="covenant-witnesses">{{c.witnesses.join(' · ')}}<small>在院中见证</small></div>
  </template>
  <template #status><p v-if="n.ceremony==='discussed'">{{c.form==='none'?'行礼未定':c.form==='quiet'?'两人简礼':'邀友相见'}} · {{c.token==='none'?'信物未选':c.token==='map'?'两份归路图':'一对素绳'}} · {{c.promise==='none'?'旧约待续':c.promise==='return'?'出关报平安':'远行留信路'}}</p></template>
  <p v-if="present && renewing && selected==='table'" class="covenant-prologue">旧约的纸角翘着，{{partner}}用{{covenantKeepsake(game)}}将它压平。</p>
  <p v-else-if="present && lover && !renewing && ['none','deferred','solitary'].includes(n.ceremony) && c.meeting==='none'" class="covenant-prologue">{{covenantMemory(game)}} {{partner}}把茶推近了些。</p>
  <p v-if="renewalReceipt" class="covenant-dialogue" role="status">{{renewalReceipt}}</p>
  <details v-else-if="n.last && (c.meeting!=='none' || n.ceremony!=='none')" class="covenant-dialogue"><summary>方才说过的话</summary><p>{{n.last}}</p></details>
  <button v-if="meal" :disabled="busy" @click="justMarried=false;mealOpen=true">在灯下坐一会儿</button>
  <div class="covenant-actions"><button v-for="r in rows" :key="JSON.stringify(r.action)" :disabled="busy||!!r.quote.error" @click="emit('act',{type:'nascentSoul',action:r.action})">{{r.label}}<small v-if="r.quote.months">{{r.quote.months}}月 · 灵石 {{formatStones(r.quote.stones)}}</small><small v-if="r.quote.error">{{r.quote.error}}</small></button></div>
  <template #notes><p>{{covenantMemory(game)}}</p><p v-if="c.witnesses.length">这一夜到场的旧识：{{c.witnesses.join('、')}}。</p><p v-if="c.promise!=='none'">{{c.promise==='return'?'你们约定，长关后先寄平安，再赴家常饭。':'你们约定，远行前互留新的信路。'}}</p></template>
 </NarrativeStage>
</template>
<style scoped>
.covenant-hero,.covenant-partner{position:absolute;bottom:10%;height:57%;width:23%;object-fit:contain;object-position:bottom;filter:drop-shadow(0 14px 10px #09191985);transition:transform .8s ease}
.covenant-hero{left:25%}.covenant-partner{left:44%}.covenant-partner.vow-complete{transform:translateX(-8%)}
.vow-lights{position:absolute;inset:0;opacity:0;transition:opacity 1s}.vow-lights.lit{opacity:1}.vow-lights i{position:absolute;width:180px;height:180px;background:radial-gradient(ellipse,#ffd28844,transparent 65%);border-radius:50%;left:10%;top:12%}.vow-lights i+i{left:81%;top:14%}
.covenant-keepsake{position:absolute;left:43%;bottom:24%;font-size:28px;color:#dec99b;text-shadow:0 2px 5px #000;transition:transform .7s}.covenant-keepsake img{width:90px;height:90px;object-fit:contain}.covenant-keepsake.exchanged{transform:translateY(-65px) scale(1.2)}
.covenant-keepsake{display:flex;gap:12px}.covenant-keepsake i{display:block;transition:transform 1s}.covenant-keepsake.map i{width:30px;height:40px;background:repeating-linear-gradient(25deg,#d9c89d 0 8px,#b3a077 9px,#d9c89d 10px 18px);border:3px solid #78603d;box-shadow:0 3px 8px #0008}.covenant-keepsake.cord i{width:20px;height:36px;border:3px solid #bda781;border-radius:50%;box-shadow:0 0 0 1px #574633}.covenant-keepsake.exchanged i:first-child{transform:translateX(-28px)}.covenant-keepsake.exchanged i+i{transform:translateX(28px)}
.covenant-witnesses{position:absolute;left:18%;bottom:5%;padding:8px 16px;background:#142727d9;color:#eadbbe;font-size:14px}.covenant-witnesses small{display:block}
.covenant-dialogue,.covenant-prologue{line-height:1.9;white-space:pre-line}.covenant-actions{display:grid;gap:9px}.covenant-actions button{text-align:left;line-height:1.6}.covenant-actions small{display:block}
@media(prefers-reduced-motion:reduce){.covenant-hero,.covenant-partner,.covenant-keepsake,.vow-lights i{transition:none}}
@media(max-width:900px){.covenant-hero{left:18%;height:45%;width:28%}.covenant-partner{left:43%;height:45%;width:28%}}
.covenant-hero { bottom:auto; width:23%; height:57%; transform:translate(-50%,-100%); }
.covenant-hero :deep(.character-sprite) { width:100%;height:100%;min-height:0; }
.covenant-partner.face-player{transform:scaleX(-1)}
.covenant-partner.face-player.vow-complete{transform:translateX(-8%) scaleX(-1)}
@media(min-width:901px){
.covenant-scene :deep(.narrative-inspector:not(.narrative-notes)){left:auto;right:24px;top:210px;bottom:auto;width:min(420px,32%);max-height:calc(100% - 230px);transform:none}
}
</style>
