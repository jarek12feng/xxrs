// @vitest-environment happy-dom
import {afterEach,expect,it,vi} from 'vitest';
import {createApp,h,nextTick,type App} from 'vue';
import Panel from '../src/conclave/ConclavePanel.vue';
import {conclaveFailureCheckpoint} from '../docs/conclave-failure-feedback-20261118/checkpoint';
import {dispatch} from '../src/core';
let app:App;
afterEach(()=>{app?.unmount();document.body.innerHTML='';vi.useRealTimers();});
it('常设失利读档后，返场记录显示战绩，人物只回应自己所见',async()=>{
 vi.useFakeTimers();let s=conclaveFailureCheckpoint('contest'),id=0;
 for(const move of ['guard','discern','guard','discern','guard'] as const)s=dispatch(s,{type:'conclave',action:{kind:'move',move,useHerbs:false},id:`setback-ui-${id++}`});
 s=JSON.parse(JSON.stringify(s));
 app=createApp({render:()=>h(Panel,{game:s,busy:false})});app.mount(document.body.appendChild(document.createElement('div')));await nextTick();
 const review = document.querySelector('.defeat-review');
 expect(review?.textContent).toContain('你败退离场，伤势 +2');
 expect(review?.textContent).toContain('调息半年后可再登考核台');
 const notes = [...document.querySelectorAll('button')].find(button => button.textContent?.trim() === '此地见闻')!;
 notes.click(); await nextTick();
 const overview = document.querySelector('[aria-label="此地见闻"]');
 expect(overview?.textContent).toContain('入境考核失利');
 expect(overview?.textContent).toContain('还需调息6月');
 notes.click(); await nextTick();
 for(const [id,line] of [['gu','堤口'],['ye','拿石子摆'],['friends','拿石子摆']]){
  document.querySelector<HTMLButtonElement>(`[data-hotspot="${id}"]`)!.click();
  await nextTick();await vi.advanceTimersByTimeAsync(5000);await nextTick();
  const bubble=document.querySelector('[aria-label="人物对白"]')!;
  expect(bubble.textContent).toContain(line);
  expect(bubble.textContent).not.toMatch(/胜绩|调息|伤势|报酬/);
  expect(bubble.querySelector('[aria-label="下一句"]')).toBeNull();
  const panel=document.querySelector('[aria-label="现场操作"]')!;
  expect(panel.querySelector('[aria-label="会谷返场记录"]')?.textContent).toContain('入境胜绩1/2');
  expect(panel.textContent).not.toContain(line);
 }
});
