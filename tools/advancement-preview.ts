/** Isolated display fixtures, no save access or persistent commands. */
import {createApp,h,ref} from 'vue';
import {createFileEffects} from '../src/file-effects';
import ActionFeedback from '../src/ActionFeedback.vue';
import {actionReceipt} from '../src/action-feedback';
import {createCultivator} from './cultivator-fixture';
const realm=ref(2), serial=ref(0), audible=ref(false);
const effects=createFileEffects();
window.addEventListener('pagehide',()=>effects.dispose());
document.addEventListener('visibilitychange',()=>effects.hidden(document.hidden));
function receipt(){
 const before=createCultivator('闻舟','wood',42);before.social.gender='male';before.realm=realm.value;before.qi=119;before.qiJourney.cultivation.middle=false;before.foundationJourney.cultivation=199;
 const after=structuredClone(before);after.month++;
 if(realm.value===0){after.qi=120;after.qiJourney.cultivation.middle=true;after.foundation=Math.min(24,after.foundation+4);}
 else if(realm.value===1)after.foundationJourney.cultivation=200;
 else after.conclave.stage=1;
 return actionReceipt(before,after,{type:'advance',activity:'cultivate',months:1})!;
}
createApp({setup(){return()=>h('main',[h('nav',[h('span','隔离演出 · 不写存档'),h('button',{onClick:()=>{audible.value=!audible.value;effects.settings(audible.value,.35);effects.unlock();serial.value++;}},audible.value?'关闭声音':'开启声音并重播'),...[0,1,2].map((r)=>h('button',{onClick:()=>{realm.value=r;serial.value++;}},['炼气晋升','筑基晋升','金丹晋升'][r]))]),h('div',{id:'preview'},[h(ActionFeedback,{key:serial.value,receipt:receipt(),expanded:true,onSound:(cue)=>effects.cue(cue),onStopSound:(cue)=>effects.stopCue(cue),onClose:()=>{serial.value++;}})])]);}}).mount('#app');
