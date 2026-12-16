// @vitest-environment happy-dom
import {afterEach,expect,it,vi} from 'vitest';
import {createApp,h,nextTick,type App} from 'vue';
import QiJourneyPanel from '../src/qi-journey/QiJourneyPanel.vue';
import {qiFailureCheckpoint,qiReviewCheckpoint} from '../docs/feedback-qi-review-20261118/checkpoint';
import {createGame,dispatch,type State} from '../src/core';
let app:App;
afterEach(()=>{app?.unmount();document.body.innerHTML='';vi.useRealTimers();});

async function openHotspot(game: State, id: 'scout' | 'smith' | 'supplies') {
  vi.useFakeTimers();
  app = createApp({ render: () => h(QiJourneyPanel, { game, busy: false }) });
  app.mount(document.body.appendChild(document.createElement('div')));
  const point = `[data-hotspot="${id}"]`;
  expect(document.querySelectorAll(point)).toHaveLength(1);
  expect(document.querySelector(`${point} .hotspot-mark`)).toBeNull();
  const target = id==='supplies' ? point : `.scene-actor${point} img`;
  document.querySelector<HTMLElement>(target)!.click();
  await nextTick();
  await vi.advanceTimersByTimeAsync(5000);
  await nextTick();
  const panel = document.querySelector('[aria-label="现场操作"]');
  expect(panel).not.toBeNull();
  return panel!;
}

it.each([
  ['scout', '回来请教'],
  ['smith', '回来请教'],
  ['supplies', '采购补给'],
] as const)('炼气初期查看 %s 时，现场操作显示解锁条件', async (id, unlocks) => {
  const panel = await openHotspot(createGame('山居客', 'wood', 42), id);
  expect(panel.textContent).toContain('贯通小周天');
  expect(panel.textContent).toContain('炼气中期');
  expect(panel.textContent).toContain(unlocks);
  const speech=document.querySelector('[aria-label="人物对白"]');
  expect(speech?.textContent).toContain(id==='scout'?'别蹭湿了衣裳':id==='smith'?'砧边还有铜屑':'灵草还带潮气');
  expect(speech?.textContent).not.toContain('小周天');
});

it.each(['money','medicine'] as const)('交付蟒蜕%s后重载再访，现场对白直接回应所选报酬',async(reward)=>{
 let s=qiReviewCheckpoint('scales');
 s=dispatch(s,{type:'qiJourney',action:'person:scout',id:'scene-ui-meet'});
 s=dispatch(s,{type:'qiJourney',action:`reward:scales-${reward}`,id:'scene-ui-reward'});
 s=JSON.parse(JSON.stringify(s));
 const panel = await openHotspot(s, 'scout');
 expect(panel.textContent).toContain('已相识');
 expect(panel.textContent).toContain(reward==='money'?'蟒蜕已换灵石':'蟒蜕已换回春散和灵草');
 expect(panel.textContent).not.toMatch(/认识许照岚|交付蟒蜕/);
 const speech=document.querySelector('[aria-label="人物对白"]');expect(speech).toBeTruthy();
 expect(speech?.textContent).toContain(reward==='money'?'够裁两双护袖':'双结就是药');
 expect(speech?.textContent).not.toContain('你这趟想往哪儿走');
});

it('点裴铸的立绘听败退后问伤，补给和重试费用留在现场操作中',async()=>{
 let s=qiFailureCheckpoint(), id=0;
 while(s.qiJourney.duel) {
   const next=dispatch(s,{type:'qiJourney',action:'strike',id:`smith-return-${id++}`});
   expect(next).not.toBe(s);
   s=next;
 }
 const panel=await openHotspot(s,'smith');
 const speech=document.querySelector('[aria-label="人物对白"]');
 expect(speech?.textContent).toContain('护腕先松松');
 expect(speech?.textContent).not.toContain('灵石');
 expect(panel.textContent).toContain('当前伤势 1');
 expect(panel.textContent).toContain('耗时一月');
});
