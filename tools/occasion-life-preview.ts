/** Isolated presentation fixtures. No persistence. */
import {createApp,h,shallowRef} from 'vue';
import '../src/scene2d/later-story.css';
import {createCultivator} from './cultivator-fixture';
import Covenant from '../src/nascent-soul/CovenantScene.vue';
import After from '../src/nascent-soul/NascentAfterWorld.vue';
import Conclave from '../src/conclave/ConclavePanel.vue';
const state=shallowRef(base()),mode=shallowRef('meal');
function base(){const s=createCultivator('闻舟','wood',42);s.social.gender='male';s.pending=null;s.realm=2;s.month=606;s.social.met=true;s.social.metMonth=500;s.social.bonded=true;s.foundationJourney.whereabouts='returned';s.nascentSoul.ceremony='married';s.nascentSoul.covenant.promise='return';s.nascentSoul.covenant.token='map';s.outerSea.location='ferry';return s;}
function choose(kind:string){const s=base();if(kind==='nascent'||kind==='guests')s.realm=3;if(kind==='guests'){s.nascentSoul.emerged=true;s.nascentSoul.celebration='formal';s.nascentSoul.guests=['苏婉宁','衡璇院轮值使者'];}if(kind==='champion'){s.outerSea.notice=0;s.conclave.location='court';s.conclave.stage=1;s.conclave.tournament={edition:1,wins:3,result:'champion',championEdition:1};}state.value=s;mode.value=kind;}
createApp({render:()=>h('main',{class:'later-story'},[h('nav',[h('strong','隔离互动 · 不写存档'),...Object.entries({meal:'金丹共餐',nascent:'元婴共餐',guests:'大典来宾',champion:'夺魁相谈'}).map(([id,label])=>h('button',{onClick:()=>choose(id)},label))]),h('div',{id:'stage',class:'story-location'},[mode.value==='guests'?h(After,{game:state.value}):mode.value==='champion'?h(Conclave,{game:state.value,busy:false,entryObject:'arena'}):h(Covenant,{key:mode.value,game:state.value,busy:false})])])}).mount('#app');
