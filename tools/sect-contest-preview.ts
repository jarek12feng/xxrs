import {createApp,h,shallowRef} from 'vue';
import {dispatch,migrateSave,validState,type Intent} from '../src/core';
import {contestCheckpoint} from './sect-contest-checkpoint';
import Scene from '../src/sect-contest/SectContestScene.vue';
import '../src/style.css';
const game=shallowRef(contestCheckpoint(true));let serial=0,saved='';
function act(intent:Intent){const next=dispatch(game.value,{...intent,id:`contest-ui-${++serial}`});if(!validState(next))throw Error('Invalid state');game.value=next;}
createApp({render:()=>h('main',[
 h('nav',{style:'height:48px;display:flex;gap:16px;align-items:center;padding:0 20px'},[h('strong','男性筑基内比 · 隔离验收 · 不读写正常档'),h('button',{onClick:()=>saved=JSON.stringify(game.value)},'暂存'),h('button',{onClick:()=>{if(saved)game.value=migrateSave(JSON.parse(saved));}},'重载'),h('span',`月 ${game.value.month} · 灵石 ${game.value.stones} · 草 ${game.value.herbs} · 伤势 ${game.value.injury}`)]),
 h('section',{style:'position:relative;height:calc(100vh - 48px)'},[h(Scene,{game:game.value,busy:false,onAct:act})])
])}).mount('#app');
