// @vitest-environment happy-dom
import {createApp,h} from 'vue';
import CommissionRecords from '../src/qi-journey/CommissionRecords.vue';
import {actionReceipt} from '../src/action-feedback';
import {qiCultivationStep} from '../tools/qi-cultivation-policy';
import {expect,it} from 'vitest';
import {commissionCheckpoint} from '../docs/feedback-commission-review-20261118/checkpoint';
import {dispatch} from '../src/core';
import {recognitionView} from '../src/recognition/view';
import {shortLoopView} from '../src/short-loop/view';
import {estateRelationship} from '../src/estate-life/rules';
it('公开命令检查点可以交三份委托并保留不同报酬',()=>{
 let s=commissionCheckpoint('qi');
 for(const action of ['commission:herbs','commission:healing','commission:survey'] as const){const before=s;s=dispatch(s,{type:'qiJourney',action,id:action});expect(s).not.toBe(before);expect(s.qiJourney.commissions).toHaveLength(before.qiJourney.commissions.length+1);}
});
it('短差交清记录只由实际完成次数产生，换差事不抹去',()=>{
 let s=commissionCheckpoint('market');
 for(const action of ['accept:ledger','step:ledger:source','step:ledger:omit'] as const)s=dispatch(s,{type:'shortLoop',action,id:action});
 expect(shortLoopView(s).here.find(x=>x.id==='ledger')?.done).toBe(1);
 s=dispatch(s,{type:'shortLoop',action:'accept:sort',id:'new-sort'});expect(shortLoopView(s).here.find(x=>x.id==='ledger')?.doneText).toContain('账房');
});
it('复命后管事回应已经交清的事实，潮药验收有持续封存回应',()=>{
 let s=commissionCheckpoint('qi');s=dispatch(s,{type:'recognition',action:{kind:'appoint'},id:'office'});
 const before=recognitionView(s).speech;s=dispatch(s,{type:'recognition',action:{kind:'undertake',tier:0,method:'supplies'},id:'deed'});
 expect(s.recognition.deeds.length).toBe(1);expect(recognitionView(s).speech).not.toBe(before);expect(recognitionView(s).speech).toContain('已经交清');
 s=commissionCheckpoint('estate');
 for(const action of ['medicine','dry','dry','cool','cool','herbs'] as const)s=dispatch(s,{type:'estateLife',action,id:`medicine-${action}-${s.seen.length}`});
 expect(s.estateLife.completed.medicine).toBe(1);expect(estateRelationship(s)).toContain('码入封存架');
});

it('交清记录显示最新人物回应，保留此前记录且不重发奖励',()=>{
 let s=commissionCheckpoint('qi');
 for(const action of ['commission:herbs','commission:healing','commission:survey'] as const)s=dispatch(s,{type:'qiJourney',action,id:action});
 const stones=s.stones,host=document.createElement('div');const app=createApp({render:()=>h(CommissionRecords,{game:s})});app.mount(host);
 expect(host.querySelector('article')?.textContent).toContain('郁青');expect(host.querySelector('details')?.textContent).toContain('此前交清的 2 份委托');expect(s.stones).toBe(stones);app.unmount();
});
it('领差与真正交清使用不同回执标题',()=>{
 let s=commissionCheckpoint('qi');const initialDuties=s.journey.duties;const intent={type:'duty',duty:'watch'} as const;let n=dispatch(s,{...intent,id:'start-duty'});
 expect(n.journey.duties).toBe(s.journey.duties);expect(actionReceipt(s,n,intent)?.title).toContain('已领差出发');s=n;
 for(let i=0;s.qiJourney.cultivation.work&&i<12;i++){const step=qiCultivationStep(s)!;n=dispatch(s,{...step,id:`duty-step-${i}`});if(n.journey.duties>s.journey.duties)expect(actionReceipt(s,n,step)?.title).toContain('验收');s=n;}
 expect(s.journey.duties).toBe(initialDuties+1);
});

it('短差接单和中途办理不误报完成',()=>{
 let s=commissionCheckpoint('market');let intent={type:'shortLoop',action:'accept:ledger'} as const;let n=dispatch(s,{...intent,id:'ledger-start'});
 expect(actionReceipt(s,n,intent)?.title).toContain('已接下，待办理');expect(n.shortLoops.completed.ledger??0).toBe(0);s=n;
 const step={type:'shortLoop',action:'step:ledger:source'} as const;n=dispatch(s,{...step,id:'ledger-first'});expect(actionReceipt(s,n,step)?.title).toContain('办理中');expect(n.shortLoops.work).not.toBeNull();
});
