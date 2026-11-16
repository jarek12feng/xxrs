/** Isolated receipt review. No storage access; never modifies a normal save. */
import {createApp,h,ref} from 'vue';
import ActionFeedback from '../src/ActionFeedback.vue';
import {actionReceipt} from '../src/action-feedback';
import {createCultivator} from './cultivator-fixture';
import {dispatch,type Intent} from '../src/core';
const selection=ref(0);
function receipt(){
 const before=createCultivator('回执预览','wood',42);before.journey.known=['spring','blade'];before.journey.main='spring';before.stones=100;before.herbs=20;before.study=4;
 let intent:Intent={type:'trainTechnique',technique:'blade'};
 if(selection.value===1){before.adventure.step='done';before.qi=120;before.expedition.cleared=1;intent={type:'recognition',action:{kind:'appoint'}};}
 if(selection.value===2){before.realm=1;before.spirit.manual='found';intent={type:'spirit',action:{kind:'study'}};}
 const after=dispatch(before,{...intent,id:'preview'});
 return actionReceipt(before,after,intent);
}
createApp({render:()=>{const result=receipt();return h('main',[h('nav',[h('strong','隔离回执 · 不读写存档'),...['未装配功法研修','受托任职','神识破限'].map((label,i)=>h('button',{onClick:()=>selection.value=i},label))]),h('div',{id:'preview'},[result?h(ActionFeedback,{key:selection.value,receipt:result,expanded:true}):h('p','此样例未满足命令条件')])]);}}).mount('#app');
