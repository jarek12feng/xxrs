// @vitest-environment happy-dom
import {afterEach,expect,it,vi} from 'vitest';
import {createApp,h,nextTick,type App} from 'vue';
import QiJourneyPanel from '../src/qi-journey/QiJourneyPanel.vue';
import {qiReviewCheckpoint} from '../docs/feedback-qi-review-20261118/checkpoint';
import {dispatch} from '../src/core';
let app:App;
afterEach(()=>{app?.unmount();document.body.innerHTML='';vi.useRealTimers();});
it.each(['money','medicine'] as const)('交付蟒蜕%s后重载再访，现场对白直接回应所选报酬',async(reward)=>{
 vi.useFakeTimers();let s=qiReviewCheckpoint('scales');
 s=dispatch(s,{type:'qiJourney',action:'person:scout',id:'scene-ui-meet'});
 s=dispatch(s,{type:'qiJourney',action:`reward:scales-${reward}`,id:'scene-ui-reward'});
 s=JSON.parse(JSON.stringify(s));
 app=createApp({render:()=>h(QiJourneyPanel,{game:s,busy:false})});app.mount(document.body.appendChild(document.createElement('div')));
 const hotspot=[...document.querySelectorAll('button')].find(b=>b.textContent?.includes('许照岚与裴铸'));expect(hotspot).toBeTruthy();hotspot!.click();await nextTick();await vi.advanceTimersByTimeAsync(5000);await nextTick();
 const speech=document.querySelector('[aria-label="人物对白"]');expect(speech).toBeTruthy();
 expect(speech?.textContent).toContain(reward==='money'?'二十四枚灵石已结清':'回春散和护身草都点清');
 expect(speech?.textContent).not.toContain('你这趟想往哪儿走');
});
