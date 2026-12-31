/** Isolated presentation fixtures. No persistence. */
import {createApp,h,shallowRef} from 'vue';
import '../src/scene2d/later-story.css';
import {createCultivator} from './cultivator-fixture';
import Covenant from '../src/nascent-soul/CovenantScene.vue';
const state=shallowRef(base()),mode=shallowRef('meal');
function base(){const s=createCultivator('闻舟','wood',42);s.social.gender='male';s.pending=null;s.realm=2;s.month=606;s.social.met=true;s.social.metMonth=500;s.social.bonded=true;s.foundationJourney.whereabouts='returned';s.nascentSoul.ceremony='married';s.nascentSoul.covenant.promise='return';s.nascentSoul.covenant.token='map';s.outerSea.location='ferry';return s;}
function choose(kind:string){const s=base();if(kind==='nascent')s.realm=3;state.value=s;mode.value=kind;}
createApp({render:()=>h('main',{class:'later-story'},[h('nav',[h('strong','隔离互动 · 不写存档'),...Object.entries({meal:'金丹共餐',nascent:'元婴共餐'}).map(([id,label])=>h('button',{onClick:()=>choose(id)},label))]),h('div',{id:'stage',class:'story-location'},[h(Covenant,{key:mode.value,game:state.value,busy:false})])])}).mount('#app');
