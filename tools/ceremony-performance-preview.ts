/** Visual fixtures only; never accesses browser storage. */
import {createApp,h,shallowRef} from 'vue';
import {createCultivator} from './cultivator-fixture';
import {milestoneFeedback} from '../src/milestone-feedback';
import type {ActionReceipt} from '../src/action-feedback';
import Feedback from '../src/ActionFeedback.vue';
const receipt=shallowRef<ActionReceipt|null>(null);let key=0;
function show(kind:string){
 const before=createCultivator('观礼','wood',42);before.social.gender='male';before.realm=kind==='foundation'?0:kind==='golden'?1:kind==='ceremony'?3:2;
 const after=structuredClone(before);
 if(kind==='foundation')after.realm=1;
 if(kind==='golden')after.realm=2;
 if(kind==='covenant'){before.nascentSoul.ceremony='discussed';after.nascentSoul.ceremony='witnessed';Object.assign(after.nascentSoul.covenant,{form:'quiet',token:'map',promise:'letters',witnesses:[]});}
 if(kind==='champion')after.conclave.tournament.championEdition=1;
 if(kind==='ceremony'){after.nascentSoul.celebration='formal';after.nascentSoul.guests=['衡璇院轮值使者','澄渊宗轮值使者'];}
 const milestone=milestoneFeedback(before,after)!;
 receipt.value={title:milestone.title,tone:'good',milestone,months:0,changes:[],cost:'',notes:[],next:'隔离画面预览，不结算游戏。'} as ActionReceipt;key++;
}
createApp({render:()=>h('main',[h('nav',[h('strong','隔离仪式样例 · 不读写存档'),...Object.entries({foundation:'筑基',golden:'结丹',covenant:'结契',champion:'夺魁',ceremony:'元婴大典'}).map(([kind,label])=>h('button',{onClick:()=>show(kind)},label))]),h('div',{class:'preview-stage'},receipt.value?[h(Feedback,{key,receipt:receipt.value,expanded:true,onClose:()=>{receipt.value=null;}})]:[])])}).mount('#app');
