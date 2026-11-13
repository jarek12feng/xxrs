import {createApp,h,shallowRef} from 'vue';
import {dispatch,type Intent} from '../src/core';
import {balanceFixture} from './thunder-balance-audit';
import Panel from '../src/nascent-soul/NascentPanel.vue';
const game=shallowRef(balanceFixture('blade','sword','continuity')),key=shallowRef(0);let serial=0;
createApp({render:()=>h('main',[
 h('nav',[h('strong','隔离验收 · 不读写正常档 · 容量14 / 灵草16'),...(['sword','ward'] as const).map(gear=>h('button',{onClick:()=>{game.value=balanceFixture('blade',gear,gear==='sword'?'continuity':'stillness');key.value++;}},gear==='sword'?'剑瓶 · 抱元':'印珠 · 守神'))]),
 h(Panel,{key:key.value,game:game.value,busy:false,onAct:(intent:Intent)=>{game.value=dispatch(game.value,{...intent,id:`balance-ui-${++serial}`});}})
])}).mount('#app');
