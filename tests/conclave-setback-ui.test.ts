// @vitest-environment happy-dom
import {afterEach,expect,it,vi} from 'vitest';
import {createApp,h,nextTick,type App} from 'vue';
import Panel from '../src/conclave/ConclavePanel.vue';
import {conclaveFailureCheckpoint} from '../docs/conclave-failure-feedback-20261118/checkpoint';
import {dispatch} from '../src/core';
let app:App;
afterEach(()=>{app?.unmount();document.body.innerHTML='';vi.useRealTimers();});
it('常设失利重载后场景与顾沧遥直接承认伤势候期，不仍泛泛邀练',async()=>{
 vi.useFakeTimers();let s=conclaveFailureCheckpoint('contest'),id=0;
 for(const move of ['guard','discern','guard','discern','guard'] as const)s=dispatch(s,{type:'conclave',action:{kind:'move',move,useHerbs:false},id:`setback-ui-${id++}`});
 s=JSON.parse(JSON.stringify(s));
 app=createApp({render:()=>h(Panel,{game:s,busy:false})});app.mount(document.body.appendChild(document.createElement('div')));await nextTick();
 expect(document.body.textContent).toContain('入境考核失利');expect(document.body.textContent).toContain('还需调息6月');
 const button=[...document.querySelectorAll('button')].find(b=>b.textContent?.trim()==='顾沧遥');expect(button).toBeTruthy();button!.click();await nextTick();await vi.advanceTimersByTimeAsync(5000);await nextTick();
 expect(document.querySelector('[aria-label="人物对白"]')?.textContent).toContain('当前伤势2');
 expect(document.querySelector('[aria-label="会谷返场回应"]')?.textContent).toContain('先前的1场胜绩');
 expect(document.body.textContent).not.toContain('顾沧遥邀你演练守势');
 expect(document.querySelector('[aria-label="人物对白"]')?.textContent).not.toContain('台上尽管出手');
});
