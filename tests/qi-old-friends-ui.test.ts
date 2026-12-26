// @vitest-environment happy-dom
import {afterEach,expect,it,vi} from 'vitest';
import {createApp,h,shallowRef,nextTick,type App} from 'vue';
import FoundationPanel from '../src/foundation-journey/FoundationPanel.vue';
import {qiReviewCheckpoint} from '../docs/feedback-qi-review-20261118/checkpoint';
import {dispatch,type Intent} from '../src/core';
let app:App;
afterEach(()=>{app?.unmount();document.body.innerHTML='';vi.useRealTimers();});
it('筑基行前居能交阵枢亲习，读档回访保留回应与通达，不重复领奖',async()=>{
 vi.useFakeTimers();
 const game=shallowRef(qiReviewCheckpoint('training'));let calls=0;
 const mount=()=>{app=createApp({render:()=>h(FoundationPanel,{game:game.value,busy:false,onAct:(intent:Intent)=>{game.value=dispatch(game.value,{...intent,id:`qi-home-${++calls}`});}})});app.mount(document.body.appendChild(document.createElement('div')));};
 const click=async(name:string)=>{const b=[...document.querySelectorAll('button')].find(b=>(b.getAttribute("aria-label") ?? b.textContent)?.includes(name));expect(b,name).toBeTruthy();expect(b!.disabled).toBe(false);b!.click();await nextTick();await vi.advanceTimersByTimeAsync(5000);await nextTick();};
 mount();expect(game.value.foundationJourney.location).toBe('home');
 const who=async(name:string)=>{
   const figure=document.querySelector<HTMLImageElement>(`.scene-actor[data-hotspot] > img[alt="${name}"]`);
   expect(figure,name).not.toBeNull();figure!.click();await nextTick();
   const actor=figure!.closest('[data-hotspot]')!;
   expect(document.querySelectorAll(`[data-hotspot="${actor.getAttribute('data-hotspot')}"]`)).toHaveLength(1);
   expect(actor.querySelector('.hotspot-mark')).toBeNull();
   expect(document.querySelector('.npc-speech > strong')?.textContent).toBe(name);
 };
 await who('许照岚');
 expect(document.querySelector('[aria-label="山下故人与成长委托"]')?.textContent).not.toContain('裴铸');
 await who('裴铸');
 expect(document.querySelector('[aria-label="山下故人与成长委托"]')?.textContent).not.toContain('许照岚');
 if(!game.value.qiJourney.people.smith)await click('认识裴铸');
 expect(document.body.textContent).not.toMatch(/保留至筑基后|保留到筑基后/);
 await click('交付阵枢 · 护身诀通达');
 expect(game.value.growth.training.guard).toBe(2);expect(game.value.qiJourney.people.core).toBe(false);
 expect(document.body.textContent).toContain('卸力');
 expect(document.body.textContent).not.toContain('药谷、宗门、散修，择一路');
 const before=JSON.stringify(game.value);app.unmount();document.body.innerHTML='';game.value=JSON.parse(before);mount();
 await who('裴铸');expect(JSON.stringify(game.value)).toBe(before);expect(document.body.textContent).toContain('卸力');
 const reward=[...document.querySelectorAll('button')].find(b=>b.textContent?.includes('交付阵枢 · 护身诀通达'));expect(!reward||reward.disabled).toBe(true);
});
