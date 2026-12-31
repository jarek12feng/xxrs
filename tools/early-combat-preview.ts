import { createApp, h, shallowRef } from 'vue';
import { dispatch, migrateSave, validState, type Intent } from '../src/core';
import { rescueCheckpoint, arenaBattleCheckpoint } from './early-combat-checkpoint';
import SocialPanel from '../src/SocialPanel.vue';
import OpeningScene from '../src/scene2d/OpeningScene.vue';
const game=shallowRef(rescueCheckpoint()),mode=shallowRef('序章'),serial=shallowRef(0),saved=shallowRef('');
function act(intent:Intent){const next=dispatch(game.value,{...intent,id:`preview-${++serial.value}`});if(!validState(next))throw Error('Invalid state');game.value=next;}
createApp({render:()=>h('main',[
 h('nav',[h('strong','隔离验收 · 纯命令检查点 · 不写玩家存档'),...['序章','擂台'].map(m=>h('button',{onClick:()=>{mode.value=m;game.value=m==='序章'?rescueCheckpoint():arenaBattleCheckpoint();}},m)),h('button',{onClick:()=>saved.value=JSON.stringify(game.value)},'暂存'),h('button',{disabled:!saved.value,onClick:()=>game.value=migrateSave(JSON.parse(saved.value))},'重载'),h('span',` 月 ${game.value.month} · 草 ${game.value.herbs} · 有效 ${validState(game.value)}`)]),
 h('section',{style:'height:calc(100vh - 55px);position:relative'},[mode.value==='序章'?h(OpeningScene,{game:game.value,busy:false,onAct:act}):h(SocialPanel,{game:game.value,busy:false,running:false,mode:'arena',onAct:act})])
])}).mount('#app');
const style=document.createElement('style');style.textContent='body{margin:0;background:#10251d;color:#eee5cc;font-family:system-ui}nav{height:45px;display:flex;gap:14px;align-items:center;padding:0 16px}button{cursor:pointer;padding:7px;background:#294638;border:1px solid #ab986c;color:#f5e9c9}';document.head.append(style);
