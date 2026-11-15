/** Isolated UI fixture based on the normal save. No storage reads/writes and no
 * injected resources in the normal game; the preview's herb reserve is explicit. */
import { createApp, h, shallowRef } from 'vue';
import { dispatch, migrateSave, type Intent } from '../src/core';
import saved from '../docs/nascent-rites-20261113/normal-save-month2939.json';
import { startThunder, thunderWaves } from '../src/nascent-soul/thunder';
import Panel from '../src/nascent-soul/NascentPanel.vue';
const initial=migrateSave(saved);
initial.herbs=24; initial.outerSea.cultivation=1200;
initial.nascentSoul.pills=Math.max(0,initial.nascentSoul.pills-1);
initial.nascentSoul.last="隔离场景：观察雷兆与出招预估，气势耗尽仍会陨落；每合可主动退劫。本页不读写正常存档。";
startThunder(initial,'tribulation',12);
const game=shallowRef(structuredClone(initial)),key=shallowRef(0);let serial=0;
createApp({render:()=>h('main',[
 h('nav',[h('strong','隔离验收 · 非正常档 · 预备灵草24'),...thunderWaves.map((w,wave)=>h('button',{onClick:()=>{game.value=structuredClone(initial);Object.assign(game.value.nascentSoul.thunder.battle!,{wave,enemy:w.hp});key.value++;}},w.name))]),
 h(Panel,{key:key.value,game:game.value,busy:false,onAct:(intent:Intent)=>{game.value=dispatch(game.value,{...intent,id:`phase-preview-${++serial}`});}})
])}).mount('#app');
