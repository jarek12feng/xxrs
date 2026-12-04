import {expect,it} from 'vitest';import {actionReceipt} from '../src/action-feedback';import {dispatch,type Intent} from '../src/core';import {lateFailureCheckpoint} from '../docs/remaining-task-failures-20261118/late-checkpoint';import {nascentSetbackFeedback} from '../src/nascent-soul/setback-feedback';
it('失稳记录推导真实30月，静养换分配后保留，备丹/重开准确更新',()=>{
 let s=lateFailureCheckpoint('nascent'),serial=0;const send=(intent:Intent)=>{const n=dispatch(s,{...intent,id:`nascent-record-${++serial}`});expect(n).not.toBe(s);if(intent.type==='nascentSoul'&&intent.action.kind==='step'&&n.nascentSoul.failures>s.nascentSoul.failures)expect(actionReceipt(s,n,intent)?.title).toBe('凝婴行功失稳 · 本丹已耗');if(intent.type==='nascentSoul'&&intent.action.kind==='recover')expect(actionReceipt(s,n,intent)?.title).toBe('凝婴道途');s=n;};
 send({type:'nascentSoul',action:{kind:'begin'}});for(const move of ['release','observe','circulate'] as const)send({type:'nascentSoul',action:{kind:'step',move}});
 let view=nascentSetbackFeedback(s)!;expect(view.months).toBe(30);expect(view.cause).toContain('经脉只送出半股丹息');expect(view.recovery).toContain('伤势3');expect(view.supply.join()).toContain('主药缺1份');expect(view.preparation).toContain('1200');
 s=JSON.parse(JSON.stringify(s));for(let i=0;i<3;i++)send({type:'nascentSoul',action:{kind:'recover'}});send({type:'nascentSoul',action:{kind:'strategy',choice:'balanced'}});view=nascentSetbackFeedback(s)!;expect(view.months).toBe(30);expect(view.recovery).toContain('伤势已平复');
 send({type:'advance',activity:'work',months:4});send({type:'nascentSoul',action:{kind:'renewMarrow'}});expect(s.nascentSoul.last).toContain('支付灵石24 中品');expect(s.nascentSoul.last).toContain('耗时6个月');send({type:'buyMaterials',tier:2,count:4});send({type:'nascentSoul',action:{kind:'brew',method:'self',fire:'steady'}});
 expect(nascentSetbackFeedback(s)?.supply.join()).toContain('现有化婴丹1枚');expect(nascentSetbackFeedback(s)?.history).toContain('上次行功服用的化婴丹不返还');send({type:'nascentSoul',action:{kind:'begin'}});expect(nascentSetbackFeedback(s)).toBeNull();
});
it('无明确失败不补造，日志缺段不推定30月',()=>{
 const s=lateFailureCheckpoint('nascent');expect(nascentSetbackFeedback(s)).toBeNull();s.log=[{month:s.month,kind:'major',text:'身神未能相合，本次凝婴中止。丹药已耗、伤势3；修为、法门、关系与补药渠道保留。'}];expect(nascentSetbackFeedback(s)?.months).toBeNull();
});
