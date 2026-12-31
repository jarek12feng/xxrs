// Development-only visual harness. Does not read/write real saves or claim normal progression.
import { createApp, h, ref } from 'vue';
import { createCultivator } from './cultivator-fixture';
import '../src/style.css';
import EventScene from '../src/scene2d/EventScene.vue';
import CovenantScene from '../src/nascent-soul/CovenantScene.vue';
const choices=['结契庭院','剧情弹窗'];
const active=ref(0);
function view(index:number){
 if(index===0){
  const s=createCultivator('场景检查','wood',42,'insightful','male');
  s.stones=500;s.herbs=30;s.qi=120;s.realm=3;
  s.goldenCore.farShore=true;s.outerSea.location='ferry';s.outerSea.met=true;
  s.outerSea.notice=1;s.conclave.location='court';s.conclave.introduced=true;
  return h(CovenantScene,{game:s,busy:false});
 }
 return h(EventScene,{image:'/art/scene2d/apothecary-floor-v1.png',title:'药炉旁',speaker:'温蘅',portrait:'/characters/wenheng.png',quote:'先辨清药性，我替你看着火候。',body:'温蘅取出三味药，把炉边的位置让给你。耗费灵草与月份的条件应显示在操作旁。'},()=>h('button','检查练习药材 · 不提交游戏命令'));
}
createApp({setup:()=>()=>h('main',[
 h('nav',{style:'height:48px;display:flex;gap:6px;align-items:center;background:#122b24;padding:6px;color:white;box-sizing:border-box'},[h('small','隔离场景'),...choices.map((label,i)=>h('button',{onClick:()=>active.value=i,'aria-pressed':active.value===i},label))]),
 h('div',{key:active.value,style:'height:calc(100dvh - 48px);position:relative;overflow:hidden'},[view(active.value)])
])}).mount('#audit');
