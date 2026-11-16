/** Explicit visual fixtures, no storage or normal save writes. */
import { createApp, h, shallowRef, nextTick } from 'vue';
import { migrateSave, dispatch, type Intent } from '../src/core';
import saved from '../docs/nascent-rites-20261113/normal-save-month2939.json';
import { startThunder } from '../src/nascent-soul/thunder';
import Panel from '../src/nascent-soul/NascentPanel.vue';
const initial=migrateSave(saved);
const experimentalFilm=shallowRef(false);
const game=shallowRef(structuredClone(initial));let serial=0;
async function preview(kind:string){
 game.value=structuredClone(initial);await nextTick();
 const active=structuredClone(initial);startThunder(active,'tribulation',12);
 game.value=active;await nextTick();
 if(kind==='open')return;
 const after=structuredClone(active);
 if(kind==='mind'||kind==='unity')after.nascentSoul.thunder.battle!.wave=kind==='mind'?1:2;
 else {after.nascentSoul.thunder.battle=null;if(kind==='win'){after.nascentSoul.thunder.cleared=true;after.realm=3;}}
 game.value=after;
}
createApp({render:()=>h('main',[
 h('nav',[h('strong','隔离演出样例 · 不读写存档'),h('button',{onClick:()=>{experimentalFilm.value=!experimentalFilm.value}},experimentalFilm.value?'当前：视频小样':'当前：实时演出'),...Object.entries({open:'开劫',mind:'紫电',unity:'合劫',win:'凝婴',retreat:'退劫'}).map(([kind,label])=>h('button',{onClick:()=>preview(kind)},label))]),
 h(Panel,{experimentalFilm:experimentalFilm.value,game:game.value,busy:false,onAct:(intent:Intent)=>{game.value=dispatch(game.value,{...intent,id:`climax-preview-${++serial}`});}})
])}).mount('#app');
