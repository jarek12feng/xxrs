import {expect,it} from 'vitest';import {dispatch,type Intent} from '../src/core';import {lateFailureCheckpoint} from '../docs/remaining-task-failures-20261118/late-checkpoint';import {chooseLizhaoMove} from '../tools/lizhao-fixture';
it('离照外层连续守势导致积毒败退，可排毒重试',()=>{
 let s=lateFailureCheckpoint(),serial=0;const send=(action:Intent)=>s=dispatch(s,{...action,id:`late-check-${++serial}`});send({type:'lizhao',action:{kind:'fight'}});for(let i=0;s.lizhao.duel&&i<30;i++)send({type:'lizhao',action:{kind:'move',move:'guard'}});
 expect(s.status).toBe('alive');expect(s.lizhao.recovery).toBe(true);expect(s.injury).toBe(2);send({type:'lizhao',action:{kind:'recover'}});expect(s.injury).toBe(0);expect(s.lizhao.recovery).toBe(false);
 send({type:'lizhao',action:{kind:'enter'}});send({type:'lizhao',action:{kind:'fight'}});for(let i=0;s.lizhao.duel&&i<30;i++)send({type:'lizhao',action:{kind:'move',move:chooseLizhaoMove(s)}});expect(s.lizhao.outerCleared).toBe(true);
});
it('现有凝婴准备档经公开分配和三段错配失稳，不进入致死天劫',()=>{
 let s=lateFailureCheckpoint('nascent'),serial=0;const pills=s.nascentSoul.pills;for(const action of [{kind:'begin'},{kind:'step',move:'release'},{kind:'step',move:'observe'},{kind:'step',move:'circulate'}] as const)s=dispatch(s,{type:'nascentSoul',action,id:`unstable-${++serial}`});
 expect(s.status).toBe('alive');expect(s.realm).toBe(2);expect(s.nascentSoul.attempt).toBeNull();expect(s.nascentSoul.thunder.battle).toBeNull();expect(s.nascentSoul.pills).toBe(pills-1);expect(s.injury).toBe(3);expect(s.nascentSoul.failures).toBe(1);
});
it('失稳后可实际静养劳作续主药买凝露草自炼，再完成三段行功',()=>{
 let s=lateFailureCheckpoint('nascent'),serial=0;const send=(intent:Intent)=>{const next=dispatch(s,{...intent,id:`recover-route-${++serial}`});expect(next).not.toBe(s);s=next;};
 send({type:'nascentSoul',action:{kind:'begin'}});for(const move of ['release','observe','circulate'] as const)send({type:'nascentSoul',action:{kind:'step',move}});
 for(let i=0;i<3;i++)send({type:'nascentSoul',action:{kind:'recover'}});
 send({type:'advance',activity:'work',months:4});send({type:'nascentSoul',action:{kind:'renewMarrow'}});send({type:'buyMaterials',tier:2,count:4});send({type:'nascentSoul',action:{kind:'brew',method:'self',fire:'steady'}});
 expect(s.nascentSoul.pills).toBe(1);send({type:'nascentSoul',action:{kind:'strategy',choice:'balanced'}});send({type:'nascentSoul',action:{kind:'begin'}});
 for(const move of ['channel','anchor','unite'] as const)send({type:'nascentSoul',action:{kind:'step',move}});
 expect(s.nascentSoul.thunder.battle?.kind).toBe('tribulation');expect(s.status).toBe('alive');
});
