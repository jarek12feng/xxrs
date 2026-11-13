import { createApp, h, shallowRef } from 'vue';
import LizhaoPanel from '../src/lizhao/LizhaoPanel.vue';
import { lizhaoFixture, lizhaoTick } from './lizhao-fixture';
import { runLizhao } from '../src/lizhao/rules';
import { characterArt } from '../src/presentation/art';
import { opponentFlip } from '../src/scene2d/combat/facing';
import type { Intent } from '../src/core';
import '../src/style.css';
const fixture = lizhaoFixture('blade');
fixture.lizhao.location = 'inner';
fixture.lizhao.route = 'cooperate';
fixture.lizhao.preparation = 'ward';
fixture.lizhao.outerCleared = true;
const state = shallowRef(runLizhao(fixture, {kind:'fight'}, 'preview-start', lizhaoTick));
let serial = 0;
createApp({render:()=>h('main',[
 h('p',{style:'position:fixed;z-index:100;top:8px;left:8px;background:#102720;padding:8px;color:white'},'隔离朝向验收 · 不读写正常存档'),
 h(LizhaoPanel,{game:state.value,busy:false,onAct:(intent:Intent)=>{
  if(intent.type==='lizhao')state.value=runLizhao(state.value,intent.action,`preview-${++serial}`,lizhaoTick);
 }}),
 h('section',{style:'position:relative;z-index:101;background:#20342f;color:white;padding:20px;display:flex;gap:24px'},
  ['idle','attack','hurt'].map(pose=>h('figure',[h('img',{src:characterArt('golem',pose as 'idle'|'attack'|'hurt'),style:`height:200px;transform:scaleX(${opponentFlip(characterArt('golem',pose as 'idle'|'attack'|'hurt'))})`}),h('figcaption',pose)]))),
])}).mount('#app');
