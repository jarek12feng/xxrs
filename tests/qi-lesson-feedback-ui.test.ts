// @vitest-environment happy-dom
import {afterEach,expect,it} from 'vitest';
import {createApp,h,shallowRef,nextTick,type App} from 'vue';
import {dispatch,type Intent} from '../src/core';
import {combatArts} from '../src/combat';
import {qiPreview,qiError} from '../src/qi-journey/rules';
import QiLessonFeedback from '../src/qi-journey/QiLessonFeedback.vue';
import {qiComparisonCheckpoint,qiReviewCheckpoint} from '../docs/feedback-qi-review-20261118/checkpoint';
import {foundationStep} from '../tools/foundation-playthrough';
let app:App;
afterEach(()=>{app?.unmount();document.body.innerHTML='';});
it.each([
 ['beast',undefined],
 ['beast','springBind'],
 ['beast','vialStream'],
 ['construct',undefined],
] as const)('已保存的%s亲习回合展示真实气势变化，招式 %s',async(stage,art)=>{
 let s=qiReviewCheckpoint(stage),id=0;
 const act=(intent:Intent)=>{const next=dispatch(s,{...intent,id:`lesson-review-${id++}`});expect(next,intent.type==='qiJourney'?qiError(s,intent.action):'command rejected').not.toBe(s);s=next;};
 const who=stage==='beast'?'scout':'smith';
 act({type:'qiJourney',action:`person:${who}`});
 act({type:'qiJourney',action:`lesson:${who}`});
 act({type:'qiJourney',action:'enter:medicine'});
 const game=shallowRef(s);const mount=()=>{app=createApp({render:()=>h(QiLessonFeedback,{game:game.value})});app.mount(document.body.appendChild(document.createElement('div')));};mount();
 expect(document.body.textContent).toBe('');
 const move=stage==='beast'?'guard':'discern',before=s.qiJourney.duel!;
 const preview=qiPreview(s,move,art)!;
 act({type:'qiJourney',action:move,art});game.value=s;await nextTick();
 expect(document.body.textContent).toContain('所学生效');expect(document.body.textContent).toContain(`自身气势 −${preview.incoming}`);
 if(art)expect(document.body.textContent).toContain(`${combatArts[art].name}，赤背岩獾气势`);
 expect(s.qiJourney.duel!.hp).toBe(Math.min(before.hp-preview.incoming+preview.healing,s.qiJourney.duel!.maxHp!));
 const saved=JSON.parse(JSON.stringify(s)),text=document.body.textContent;app.unmount();document.body.innerHTML='';game.value=saved;mount();await nextTick();expect(document.body.textContent).toBe(text);
 act({type:'qiJourney',action:move});game.value=s;await nextTick();expect(document.body.textContent).toContain('本合未触发');
 game.value={...s,qiJourney:{...s.qiJourney,last:'旧的无亲习标注记录'}};await nextTick();expect(document.body.textContent).toBe('');
});

it('错把倒影当真身时，先记滑招仍能读到护身未触发', () => {
 let state = qiComparisonCheckpoint('beast', true);
 for (let i = 0; i < 1200 && !state.qiJourney.valleyTrial; i++) {
  const intent = foundationStep(state, true, 'medicine');
  state = dispatch(state, { ...intent, id: `lesson-glance-${i}` });
 }
 expect(state.qiJourney.duel?.turn).toBe(0);
 expect(state.qiJourney.people.beastLesson).toBe(true);
 const after = dispatch(state, { type: 'qiJourney', action: 'strike', id: 'lesson-glance' });
 expect(after.qiJourney.last).toMatch(/^劲力穿过倒影，真身从侧面撞来。护泉青鳞蟒气势/);
 app = createApp({ render: () => h(QiLessonFeedback, { game: after }) });
 app.mount(document.body.appendChild(document.createElement('div')));
 expect(document.body.textContent).toContain('本合未触发');
 expect(document.body.textContent).toContain('护泉青鳞蟒气势');
});
