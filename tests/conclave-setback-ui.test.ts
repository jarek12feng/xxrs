// @vitest-environment happy-dom
import {afterEach,expect,it,vi} from 'vitest';
import {createApp,h,nextTick,shallowRef,type App} from 'vue';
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

it.each([
 {label:'静养至痊愈', months:2, withMedicine:false},
 {label:'服回春散', months:0, withMedicine:true},
])('会谷败退后从歇脚处$label，再按实际余月候到可登台',async({label,months,withMedicine})=>{
 vi.useFakeTimers();
 const game=shallowRef(conclaveFailureCheckpoint('contest'));
 let serial=0;
 for(const move of ['guard','discern','guard','discern','guard'] as const)
  game.value=dispatch(game.value,{type:'conclave',action:{kind:'move',move,useHerbs:false},id:`recovery-${serial++}`});
 const before=game.value;
 app=createApp({render:()=>h(Panel,{
  game:game.value,busy:false,
  onAct:intent=>{game.value=dispatch(game.value,{...intent,id:`recovery-${serial++}`});},
 })});
 app.mount(document.body.appendChild(document.createElement('div')));
 await nextTick();
 const button=(text:string)=>[...document.querySelectorAll<HTMLButtonElement>('.defeat-review button')]
  .find(button=>button.textContent?.includes(text))!;
 expect(document.querySelector('.defeat-review details')?.hasAttribute('open')).toBe(false);
 expect(before.injury).toBe(2);
 expect(button(label).disabled).toBe(false);
 button(label).click();
 await nextTick();
 expect(game.value.injury).toBe(0);
 expect(game.value.month).toBe(before.month+months);
 expect(game.value.growth.medicines.healing).toBe(before.growth.medicines.healing-Number(withMedicine));
 expect(game.value.conclave.wins).toBe(before.conclave.wins);
 const wait=button(`候至可再登台 · ${6-months} 月`);
 expect(wait.disabled).toBe(false);
 wait.click();
 await nextTick();
 expect(game.value.month).toBe(before.conclave.retryAt);
 expect(document.querySelector('.defeat-review')?.textContent).toContain('调息期限已过');
 button('查看再战条件').click();
 await nextTick();
 const arena=[...document.querySelectorAll<HTMLButtonElement>('.conclave .scene-choice button')]
  .find(button=>button.textContent?.includes('登台争取入境资格'));
 expect(arena?.disabled).toBe(false);
});
