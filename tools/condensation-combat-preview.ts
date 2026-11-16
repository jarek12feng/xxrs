import {createApp,h,shallowRef} from 'vue';
import {dispatch,validState,migrateSave,type Intent} from '../src/core';
import {condensationCheckpoint} from './golden-core-checkpoint';
import {seaPlayer} from './outer-sea-checkpoint';
import Panel from '../src/golden-core/GoldenCorePanel.vue';
import '../src/style.css';
type Main = 'spring' | 'blade' | 'breath';
let main:Main='spring', route:'share'|'alone'='share';
let saved='';
function ready(){const p=seaPlayer(condensationCheckpoint(main));p.work(200);p.herbs(10);p.send({type:'goldenCore',action:{kind:'prepare'}});p.send({type:'goldenCore',action:{kind:'route',route}});return p.state;}
const game=shallowRef(ready());let serial=0;
function act(intent:Intent){if(intent.type!=='goldenCore'||!['fight','move','withdraw','take'].includes(intent.action.kind))return;const next=dispatch(game.value,{...intent,id:`garden-visual-${++serial}`});if(!validState(next))throw Error('Invalid state');game.value=next;}
createApp({render:()=>h('main',[
 h('nav',{style:'height:48px;display:flex;gap:16px;align-items:center;padding:0 20px'},[h('strong','药圃隔离验收 · 不读写玩家存档'),h('button',{onClick:()=>game.value=ready()},'重新准备'),...(['spring','blade','breath'] as const).map(m=>h('button',{onClick:()=>{main=m;route='alone';game.value=ready();}},m==='spring'?'长春独行':m==='blade'?'剑修独行':'抱元独行')),h('button',{onClick:()=>saved=JSON.stringify(game.value)},'战中暂存'),h('button',{onClick:()=>{if(saved)game.value=migrateSave(JSON.parse(saved));}},'重载暂存'),h('span',`月 ${game.value.month} · 灵石 ${game.value.stones} · 草 ${game.value.herbs} · 伤 ${game.value.injury}`)]),
 h('section',{style:'height:calc(100vh - 48px);position:relative'},[h(Panel,{game:game.value,busy:false,onAct:act})])
])}).mount('#app');
