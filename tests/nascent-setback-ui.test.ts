// @vitest-environment happy-dom
import {expect,it} from 'vitest';import {createApp,h} from 'vue';import {dispatch} from '../src/core';import {lateFailureCheckpoint} from '../docs/remaining-task-failures-20261118/late-checkpoint';import {nascentSetbackFeedback} from '../src/nascent-soul/setback-feedback';import NascentPracticeWorld from '../src/nascent-soul/NascentPracticeWorld.vue';
it('失稳后现场保留空丹瓶与真实耗时，非折叠回看',()=>{
 let s=lateFailureCheckpoint('nascent'),i=0;for(const action of [{kind:'begin'},{kind:'step',move:'release'},{kind:'step',move:'observe'},{kind:'step',move:'circulate'}] as const)s=dispatch(s,{type:'nascentSoul',action,id:`empty-vial-${++i}`});
 const host=document.createElement('div'),app=createApp({render:()=>h(NascentPracticeWorld,{game:s,setback:nascentSetbackFeedback(s)})});app.mount(host);
 expect(host.querySelector('img[alt="上次行功用尽的空丹瓶"]')).not.toBeNull();expect(host.textContent).toContain('该次已耗30个月');expect(host.textContent).toContain('伤势 3');expect(host.textContent).toContain('1200');app.unmount();
});
