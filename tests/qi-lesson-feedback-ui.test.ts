// @vitest-environment happy-dom
import {afterEach,expect,it} from 'vitest';
import {createApp,h,shallowRef,nextTick,type App} from 'vue';
import {dispatch,type Intent} from '../src/core';
import {qiPreview,qiError} from '../src/qi-journey/rules';
import QiLessonFeedback from '../src/qi-journey/QiLessonFeedback.vue';
import {qiReviewCheckpoint} from '../docs/feedback-qi-review-20261118/checkpoint';
let app:App;
afterEach(()=>{app?.unmount();document.body.innerHTML='';});
it.each(['beast','construct'] as const)('已保存的%s亲习回合展示真实气势变化，错误应对不冒报护持',async(stage)=>{
 let s=qiReviewCheckpoint(stage),id=0;
 const act=(intent:Intent)=>{const next=dispatch(s,{...intent,id:`lesson-review-${id++}`});expect(next,intent.type==='qiJourney'?qiError(s,intent.action):'command rejected').not.toBe(s);s=next;};
 const who=stage==='beast'?'scout':'smith';
 act({type:'qiJourney',action:`person:${who}`});
 act({type:'qiJourney',action:`lesson:${who}`});
 act({type:'qiJourney',action:'enter:medicine'});
 const game=shallowRef(s);const mount=()=>{app=createApp({render:()=>h(QiLessonFeedback,{game:game.value})});app.mount(document.body.appendChild(document.createElement('div')));};mount();
 expect(document.body.textContent).toBe('');
 const move=stage==='beast'?'guard':'discern',before=s.qiJourney.duel!;
 const preview=qiPreview(s,move)!;
 act({type:'qiJourney',action:move});game.value=s;await nextTick();
 expect(document.body.textContent).toContain('所学生效');expect(document.body.textContent).toContain(`自身气势 −${preview.incoming}`);
 expect(s.qiJourney.duel!.hp).toBe(Math.min(before.hp-preview.incoming+preview.healing,s.qiJourney.duel!.maxHp!));
 const saved=JSON.parse(JSON.stringify(s)),text=document.body.textContent;app.unmount();document.body.innerHTML='';game.value=saved;mount();await nextTick();expect(document.body.textContent).toBe(text);
 act({type:'qiJourney',action:move});game.value=s;await nextTick();expect(document.body.textContent).toContain('本合未触发');
 game.value={...s,qiJourney:{...s.qiJourney,last:'旧的无亲习标注记录'}};await nextTick();expect(document.body.textContent).toBe('');
});
