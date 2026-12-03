import {expect,it} from 'vitest';
import {dispatch,migrateSave,type Intent} from '../src/core';
import {commissionCheckpoint} from '../docs/feedback-commission-review-20261118/checkpoint';
import {shortLoopView} from '../src/short-loop/view';
import {qiCultivationStep} from '../tools/qi-cultivation-policy';
import {actionReceipt} from '../src/action-feedback';
import { recentDutyResponse } from '../src/recognition/duty-response';
it('零灵石检查点由付费赶工可达，仍可用稳妥劳动重建收入',()=>{
 let s=commissionCheckpoint('market-low');expect(s.stones).toBe(0);expect(s.shortLoops.work).toBeNull();expect(s.pending).toBeNull();
 s=dispatch(s,{type:'shortLoop',action:'accept:ledger',id:'low-start'});
 expect(shortLoopView(s).active?.options.find(o=>o.id==='ledger:guess')?.error).toBeTruthy();
 const blocked=dispatch(s,{type:'shortLoop',action:'step:ledger:guess',id:'low-invalid'});expect(blocked).toBe(s);

});
it('从正常检查点赶工失手与师门错误判断真实可达',()=>{
 let s=commissionCheckpoint('market-risk');const before=s;
 for(const action of ['accept:ledger','step:ledger:guess','step:ledger:fill'] as const){const previous=s;s=dispatch(s,{type:'shortLoop',action,id:action});if(action==='step:ledger:fill'){const r=actionReceipt(previous,s,{type:'shortLoop',action});expect(r?.title).toContain('失手未交成');expect(r?.tone).toBe('warning');expect(r?.next).toContain('不领工钱');}}
 expect(s.shortLoops.work).toBeNull();expect(s.stones).toBe(before.stones-2);expect(s.study).toBe(before.study);expect(s.shortLoops.completed.ledger??0).toBe(0);

 s=commissionCheckpoint('qi');const old=s;s=dispatch(s,{type:'duty',duty:'watch',id:'failure-start'});
 while(s.qiJourney.cultivation.work){const correct=qiCultivationStep(s)!;const action=correct.type==='qiJourney'&&correct.action==='cultivation:shelter'?'cultivation:rope':'cultivation:shelter';const previous=s;s=dispatch(s,{type:'qiJourney',action,id:`wrong-${s.seen.length}`});expect(s).not.toBe(previous);if(!s.qiJourney.cultivation.work)expect(actionReceipt(previous,s,{type:'qiJourney',action})?.title).toContain('未能交付');}
 expect(s.journey.duties).toBe(old.journey.duties);expect(s.stones).toBe(old.stones);expect(s.injury).toBe(old.injury);expect(s.qiJourney.cultivation.last).toContain('没有取得报酬');
});

it('中途交还保留疲累与已付成本，不声称交清奖励',()=>{
 let s=commissionCheckpoint('market-risk');for(const action of ['accept:ledger','step:ledger:guess'] as const)s=dispatch(s,{type:'shortLoop',action,id:action});
 const before=s;s=dispatch(s,{type:'shortLoop',action:'leave',id:'return'});const receipt=actionReceipt(before,s,{type:'shortLoop',action:'leave'});expect(receipt?.title).toContain('已交还');expect(receipt?.tone).toBe('neutral');expect(s.stones).toBe(before.stones);expect(s.shortLoops.fatigue).toBe(2);
 s=dispatch(s,{type:'shortLoop',action:'accept:ledger',id:'retry'});expect(s.shortLoops.work?.step).toBe(0);expect(s.shortLoops.work?.strain).toBe(2);
});

it('师门最近失败/交还回应盖过旧成功，重载保留，重新完成后恢复验收回应',async()=>{
 const {recognitionView}=await import('../src/recognition/view');
 let s=commissionCheckpoint('qi');expect(s.journey.duties).toBeGreaterThan(0);
 const send=(action:Intent)=>{s=dispatch(s,{...action,id:`response-${s.seen.length}`});};
 send({type:'duty',duty:'watch'});
 while(s.qiJourney.cultivation.work){const correct=qiCultivationStep(s)!;const action=correct.type==='qiJourney'&&correct.action==='cultivation:shelter'?'cultivation:rope':'cultivation:shelter';const before=s;send({type:'qiJourney',action});const receipt=actionReceipt(before,s,{type:'qiJourney',action});expect(receipt?.title).toContain(s.qiJourney.cultivation.work?'判断失误':'未能交付');}
 expect(recognitionView(s).speech).toContain('没能交清');expect(recognitionView(JSON.parse(JSON.stringify(s)) as typeof s).speech).toContain('报酬和贡献都不能记');
 send({type:'duty',duty:'watch'});expect(recognitionView(s).speech).toContain('这一趟先看准');
 send({type:'qiJourney',action:'cultivation:withdraw'});expect(recognitionView(s).speech).toContain('这趟你已交还');
 send({type:'duty',duty:'watch'});while(s.qiJourney.cultivation.work){const before=s,step=qiCultivationStep(s)!;send(step);if(s.qiJourney.cultivation.work)expect(actionReceipt(before,s,step)?.title).toContain('办理中');}
 expect(recognitionView(s).speech).toContain('报酬与贡献也结清');expect(recognitionView(s).speech).not.toContain('没能交清');
});
it('没有师门起步上下文的泛用退回不捏造交差失败',async()=>{
 const {recentDutyResponse}=await import('../src/recognition/duty-response');const s=commissionCheckpoint('qi');
 s.log=[{month:s.month,kind:'story',text:'你收手退回。已用物资与年月不退，未领取成果；可以休整后重新尝试。'}];
 expect(recentDutyResponse(s)).toBeNull();
});
it('校勘时可当场见到缺页，交差保留待查签并清掉上一趟回绝', () => {
 let s = commissionCheckpoint('qi');
 const send = (intent: Intent) => {
  const next = dispatch(s, { ...intent, id: `copy-review-${s.seen.length}` });
  expect(next).not.toBe(s);
  s = next;
 };
 send({ type: 'duty', duty: 'copy' });
 send({ type: 'qiJourney', action: 'cultivation:withdraw' });
 expect(recentDutyResponse(s)).toContain('这趟你已交还');
 send({ type: 'duty', duty: 'copy' });
 const submitted = [];
 for (let i = 0; i < 3; i++) {
  const step = qiCultivationStep(s)!;
  submitted.push(step.type === 'qiJourney' ? step.action : '');
  send(step);
 }
 expect(submitted).toContain('cultivation:omit');
 const resumed = migrateSave(JSON.parse(JSON.stringify(s)));
 expect(resumed.qiJourney.cultivation.last).toContain('水损的那行');
 expect(resumed.qiJourney.cultivation.last).toContain('待查的白签');
 expect(recentDutyResponse(resumed)).toBeNull();
});
it('可出坊市检查点经实际分药交图到达，允许关口往返且保留未完短差',()=>{
 let s=commissionCheckpoint('market-exit');expect(s.adventure.road.map).toBe(true);
 s=dispatch(s,{type:'shortLoop',action:'accept:ledger',id:'exit-job'});s=dispatch(s,{type:'shortLoop',action:'step:ledger:guess',id:'exit-progress'});const stones=s.stones,work=s.shortLoops.work;
 s=dispatch(s,{type:'road',action:'pass',id:'exit-pass'});expect(s.adventure.road.stage).toBe('pass');expect(s.shortLoops.work).toEqual(work);
 s=dispatch(s,{type:'road',action:'market',id:'exit-return'});expect(s.adventure.road.stage).toBe('market');expect(s.stones).toBe(stones);expect(s.shortLoops.work).toEqual(work);
});
