<script setup lang="ts">
import { computed, ref, watch } from "vue";
import type { State, Intent } from "../core";
import NarrativeStage from "../scene2d/NarrativeStage.vue";
import CharacterSprite from "../presentation/CharacterSprite.vue";
import { heroArt } from "../presentation/art";
import WellEcho from "./WellEcho.vue";
import SpiritSummary from "./SpiritSummary.vue";
import { spiritSite, spiritQuote, spiritTrialPreview, spiritPressure, type SpiritAction } from "./rules";
import { spiritTrialCues, spiritTrialSetback } from "./trial-cues";
import { splitExchangeReport } from "../scene2d/combat/exchange-report";
const props=defineProps<{game:State;busy:boolean}>();
const emit=defineEmits<{act:[intent:Intent];close:[];tryForm:[]}>();
const trial=computed(()=>props.game.spirit.trial);
const source=computed(()=>trial.value?.source??spiritSite(props.game));
const setback = computed(() => !trial.value && source.value && spiritTrialSetback(source.value, props.game.spirit.last));
const selected=ref(setback.value ? 'rest' : '');
const exchangeReport = computed(() => trial.value?.turn ? splitExchangeReport(props.game.spirit.last, '辨开') : null);
const wellDestination = computed(() => {
  if (source.value !== "well" || trial.value || props.game.spirit.manual !== "learned" ||
    props.game.foundationJourney.won.includes("application")) return "";
  return props.game.foundationJourney.inheritance === "none" ? "去看井底古刻" : "去试法阵";
});
const wellWall = computed(() => {
 const manual = props.game.spirit.manual;
 if (manual === 'found') return '夹在石缝里的纸已经取出来了。墨色很淡，还能辨出两行相互照应的小字。';
 if (manual === 'learned') return '你背过身去听。水滴落进槽里，石壁回了两声，你已能把它们分开。';
 return '一滴水落下，石壁却先后响了三声。最深的那道刻痕里，露出一角发黄的纸。';
});
const goal=computed(()=>{
 if(trial.value)return '四轮内取纹至少6，保住心神；念力不足时强探会回震。';
 const p=props.game.spirit;
 if(source.value==='well' && props.game.foundationJourney.won.includes('application'))return '井边水声如旧。你收放两股灵息，体内的周天仍自行流转。';
 if(source.value==='well'){
  if (p.manual === "learned") return props.game.foundationJourney.inheritance === "none"
    ? "分念诀已通。先到井底古刻选一门传承，再去试法阵。"
    : "井壁两声回响已经能听清。试法阵里，两股逆流仍贴着同一道槽往下走。";
  return p.manual==='found'?'分念诀残篇已取得。到调息石台研修三月，将法门化为自身神识。':'回声阵深处封着分念诀残篇，取出它能补上沉井新法的护神缺口。';
 }
 return p.jade==='refined'?'澄神玉髓已融入识海。带着护神所得，继续圆满与凝婴的准备。':p.jade==='found'?'澄神玉髓已收入玉匣。到调息石台炼化半年，永久拓展识海。':'归潮拓本指向潮隙中的灵物。此行自愿，取出后还须亲自炼化。';
});
watch(()=>props.game.spirit.trial,(now,before)=>{if(before&&!now)selected.value='rest';});
const rows=computed(()=>{
 const list:{label:string;action:SpiritAction;notice?:string;forecast?:string}[]=[];
 if(trial.value){
  for(const [move,label] of [['discern','辨读回声'],['guard','收念守神'],['reach','深入取纹']] as const){
   const p=spiritTrialPreview(props.game,move)!;
   const changes = [
     p.energyAfter !== trial.value.energy && `念力${trial.value.energy}→${p.energyAfter}`,
     p.loss > 0 && `心神−${Math.min(trial.value.stability,p.loss)}`,
     p.progress > 0 && `纹路+${p.progress}`,
   ].filter(Boolean);
   const fails = p.loss >= trial.value.stability || (trial.value.turn === 3 && trial.value.progress + p.progress < 6);
   list.push({label,action:{kind:'move',move},forecast:changes.join("、") || "念力、心神及纹路无变化",
    notice: [p.method, p.cost ? `耗念力 ${p.cost}` : '', p.shortage ? '念力不足，强探回震' : '', fails ? '此举会留下创伤' : ''].filter(Boolean).join(' · ')});
  }
  list.push({label:'收念撤回 · 不新增创伤',action:{kind:'withdraw'}});
 }else if(source.value && (source.value==='well'?props.game.spirit.manual:props.game.spirit.jade)==='none'){
  list.push({label:`自行护神入阵 · 需神识${source.value==='well'?12:24}`,action:{kind:'enter',source:source.value,preparation:'self'}}, {label:'以灵草4护神入阵 · 无神识门槛',action:{kind:'enter',source:source.value,preparation:'herbs'}});
 }
 return list.map(row=>({...row,quote:spiritQuote(props.game,row.action)}));
});
import {useTraining} from "../scene2d/combat/training";
const training=useTraining();
</script>
<template>
 <NarrativeStage :class="{ 'well-array': source==='well' && trial }" :compact-inspector="true" :image="source==='well'?'/art/foundation-journey/well-echo-chamber.webp':'/art/nascent-crossing/tidal-channel-v1.webp'" :title="source==='well'?'沉井内室 · 回声取法':'古渡潮隙 · 澄神玉髓'" :stage-key="`spirit-${source}`" :goal="goal" :hotspots="trial?[]:[{id:'array',label:source==='well'?'回声石壁':'拓本与潮隙',x:source==='tide'?32:55,y:source==='tide'?61:49},{id:'rest',label:'调息石台',x:source==='tide'?18:30,y:source==='tide'?74:70},{id:'exit',label:'返回现场',x:82,y:66}]" :active="selected" :battle="!!trial" activity-title="识海探阵" @select="id=>id==='exit'?emit('close'):selected=id" @close="selected=''">
 <template #heading-actions><button v-if="wellDestination" :disabled="busy || !!game.pending" @click="emit('tryForm')">{{ wellDestination }}</button></template>
 <template #status>
  <div v-if="trial" class="array-status" role="status">
   <strong>第{{trial.turn+1}} / 4轮 · {{spiritPressure[trial.turn]}}</strong>
   <span>心神 {{trial.stability}} · 念力 {{trial.energy}} · 纹路 {{trial.progress}} / 6</span>
  </div>
  <span v-else>神识 {{game.sense}} · 识海创伤 {{game.spirit.trauma}} / 3</span>
  <p v-if="setback && selected === 'rest'" class="pressure-line" role="status">{{game.spirit.last}}</p>
 </template>
 <template #world>
  <WellEcho v-if="source==='well'" :game="game" :resting="selected==='rest'" />
  <template v-else-if="source==='tide'">
   <CharacterSprite class="tide-cultivator" :character="heroArt(game)" :pose="trial || selected==='rest' ? 'meditate' : 'idle'" :facing="1" :label="game.name"/>
   <i v-if="trial" :key="trial.turn" class="tide-current" aria-hidden="true"></i>
  </template>
 </template>
 <template v-if="trial || selected==='array'">
  <p v-if="!trial">{{source==='well'?wellWall:'拓本上的断纹与潮隙暗流逐一吻合。玉髓伏在乱流深处，须护住自己的神念才能取出。'}}</p>
  <p v-if="source==='well' && rows.length && !trial && rows.every(row => row.quote.error)">
   随身灵草 {{ game.herbs }} 株。可在洞府修行的案几选择采药，备足 4 株后回井，也可先凝神。
  </p>
  <p v-if="trial" class="pressure-line">{{spiritTrialCues[trial.source][trial.turn]}}</p>
  <p v-if="exchangeReport?.lead" class="last-exchange" role="status">{{exchangeReport.lead}}</p>
  <div v-if="rows.length" :class="trial ? 'trial-choices' : 'entry-choices'">
   <button v-for="row in rows" :key="JSON.stringify(row.action)" :disabled="busy||!!row.quote.error" @click="emit('act',{type:'spirit',action:row.action})">
    {{row.label}}
    <small v-if="row.notice">{{row.notice}}</small>
    <small v-if="row.quote.months">准备{{row.quote.months}}月</small>
    <small v-if="row.quote.error">{{row.quote.error}}</small>
   </button>
  </div>
  <details v-if="trial && training" class="spirit-help"><summary>本轮推演</summary><p v-for="row in rows.filter(row => row.forecast)" :key="row.label">{{row.label}} · {{row.forecast}}</p></details>
  <details v-if="exchangeReport?.rest" class="spirit-help"><summary>上一轮</summary><p>{{exchangeReport.rest}}</p></details>
  <p v-if="!trial && rows.length">失手会留下识海创伤，可花三月调息。中途收念能全身而退。</p>
  <details v-if="!trial && rows.length" :key="source ?? 'none'" class="spirit-help"><summary>查看探阵提示（可选）</summary><p>回声叠影时辨读较稳；逆潮会冲击心神，守神可恢复念力；阵隙暂开时深入取纹较稳。可比较各动作的念力、心神与纹路变化。</p></details>
 </template>
 <SpiritSummary v-if="!trial&&(selected==='rest'||selected==='array')" :game="game" :busy="busy" :at-well="source==='well'" @act="emit('act',$event)"/>
 <template #notes><p>{{game.spirit.last}}</p><p>取法、研修和永久破限随存档保留。失败不扣永久神识；装备不会被卸下。</p></template>
 </NarrativeStage>
</template>
<style scoped>
button {display:block;width:100%;text-align:left;margin:8px 0;}
small {display:block;}
.trial-choices,.entry-choices {display:grid;gap:5px;}
.trial-choices button,.entry-choices button {margin:0;}
.trial-choices button:last-child {background:transparent;color:#dccbac;}
@media(min-width:901px) {.trial-choices,.entry-choices {grid-template-columns:repeat(2,minmax(0,1fr));}}
.pressure-line { border-left:2px solid #b4aa79; padding-left:10px; line-height:1.65; }
.array-status {display:grid;gap:3px;color:#eadfc1;font-size:15px;}
.tide-cultivator {position:absolute;left:0;bottom:10%;width:18%;height:40%;filter:drop-shadow(1px 4px 3px #18252880);}
.tide-current {position:absolute;left:25%;top:62%;width:13%;height:4%;border:2px solid #d4ece0aa;border-radius:50%;box-shadow:0 0 10px #a1cdb977,inset 0 0 7px #b5d6b0aa;transform:rotate(-6deg);animation:tide-response 650ms ease-out;}
@keyframes tide-response {from {opacity:.35;transform:rotate(-6deg) scale(.65);}to {opacity:1;transform:rotate(-6deg) scale(1);}}
@media (prefers-reduced-motion: reduce) {.tide-current {animation:none;}}
@media(max-width:900px) {
  .well-array :deep(.narrative-world) { inset:0 0 45%; width:100%; height:auto; transform:none !important; }
  .well-array :deep(.trial-choices) { grid-template-columns:repeat(2,minmax(0,1fr)); }
}
</style>
