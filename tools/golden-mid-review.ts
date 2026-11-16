// Isolated UI evidence only: no save writes and no normal-game state changes.
import { createApp, h, ref } from 'vue';
import Lizhao from '../src/lizhao/LizhaoPanel.vue';
import OuterSea from '../src/outer-sea/OuterSeaPanel.vue';
import Conclave from '../src/conclave/ConclavePanel.vue';
import { lizhaoFixture } from './lizhao-fixture';
import { migrateSave } from '../src/core';
import '../src/style.css';
import '../src/scene.css';
import '../src/immersive.css';
import '../src/readability.css';
const harbor = lizhaoFixture();
harbor.lizhao.location = 'harbor'; harbor.lizhao.route = 'cooperate';
const ferry = migrateSave(await fetch('/docs/golden-play-20261116/normal-save-month1847.json').then(r => r.json()));
const selected = ref('lizhao');
createApp({render:()=>h('div',[
 h('nav',{style:'position:relative;z-index:100'},[
 h('button',{onClick:()=>selected.value='lizhao'},'隔离复验 · 合作后的药师'),
 h('button',{onClick:()=>selected.value='ferry'},'隔离复验 · 古渡热点'),
 ]),
 selected.value==='lizhao' ? h(Lizhao,{game:harbor,busy:false}) : selected.value==='meeting' ? h(Conclave,{game:ferry,busy:false}) : h(OuterSea,{game:ferry,busy:false,onMeeting:()=>selected.value='meeting'}),
])}).mount('#app');
