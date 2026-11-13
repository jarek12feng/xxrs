import { createApp, h, shallowRef } from 'vue';
import CultivationOutlook from '../../src/CultivationOutlook.vue';
import CorrespondencePanel from '../../src/correspondence/CorrespondencePanel.vue';
import { auctionTravelFixture } from '../../tools/auction-checkpoint';
import { dispatch, type Intent } from '../../src/core';
const source = auctionTravelFixture();
const state = shallowRef(dispatch(source, {type:'correspondence',action:{kind:'follow',letter:`auction:foundation:${source.treasures.auction!.number}`},id:'preview-follow'}));
let serial = 0;
const act = (i: Intent) => { state.value = dispatch(state.value,{...i,id:`preview-${++serial}`}); };
const style = document.createElement('style');
style.textContent = 'body{background:#11251f;color:#eee3cb;font:16px/1.6 system-ui;margin:24px}main{max-width:1100px;margin:auto}button,select{background:#283c30;color:#f3e8cd;border:1px solid #a39367;border-radius:4px;padding:8px}button:disabled{opacity:.45}';
document.head.appendChild(style);
createApp({render:()=>h('main',[
 h('h1','会期与闭关 · 隔离检查'),h('p',`第${state.value.month}月；本页不读取或保存正常存档。`),
 h(CultivationOutlook,{game:state.value,automatic:true,meetingPlan:false,onAct:act}),
 h(CorrespondencePanel,{game:state.value,busy:false,onAct:act}),
])}).mount('#app');
