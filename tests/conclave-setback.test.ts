import {expect,it} from 'vitest';
import {conclaveFailureCheckpoint} from '../docs/conclave-failure-feedback-20261118/checkpoint';
import {conclaveSetback} from '../src/conclave/setback';
import {dispatch,type Intent} from '../src/core';
import {chooseConclaveMove} from '../tools/conclave-checkpoint';
it.each(['contest','tournament','outer','inner'] as const)('%s返场通过日志保留真实原因，旅行覆盖last与读档不丢失，新挑战清除',stage=>{
 let s=conclaveFailureCheckpoint(stage),id=0;
 const act=(intent:Intent)=>{const n=dispatch(s,{...intent,id:`setback-${id++}`});expect(n).not.toBe(s);s=n;};
 expect(conclaveSetback(s)).toBeNull();
 const moves=stage==='contest'?['guard','discern','guard','discern','guard'] as const:Array(stage==='tournament'?3:6).fill('strike');
 for(const move of moves) {
   if (!s.conclave.duel) break;
   act({type:'conclave',action:{kind:'move',move,useHerbs:false}});
 }
 const reply=conclaveSetback(s)!;expect(reply.outcome).toBe('loss');expect(reply.recovery).toContain('伤势2');
 expect(reply.kind).toBe(stage==='outer'||stage==='inner'?'vault':stage);
 if(stage==='contest')expect(reply.guidance).toContain('调息6月');
 if(stage==='tournament'){expect(reply.guidance).toContain('原届不能重报');expect(reply.kept).toContain('第1届已胜1轮，未获魁首奖');}
 if(stage==='inner'){expect(reply.kept).toContain('秘境1/2');expect(reply.kept).toContain('定神珠');}
 act({type:'conclave',action:{kind:'leave'}});act({type:'conclave',action:{kind:'visit'}});
 expect(s.conclave.last).not.toBe(reply.record);expect(conclaveSetback(s)?.record).toBe(reply.record);
 expect(conclaveSetback(JSON.parse(JSON.stringify(s)))).toEqual(conclaveSetback(s));
 act({type:'advance',activity:'rest',months:1});act({type:'advance',activity:'rest',months:1});
 expect(conclaveSetback(s)?.recovery).toContain('没有伤势');
 if(stage==='outer'||stage==='inner'){act({type:'conclave',action:{kind:'enter'}});act({type:'conclave',action:{kind:'fight'}});}
 else act({type:'conclave',action:{kind:'contest'}});
 expect(conclaveSetback(s)).toBeNull();
 for(let turn=0;s.conclave.duel&&turn<18;turn++)act({type:'conclave',action:{kind:'move',move:chooseConclaveMove(s)}});
 expect(conclaveSetback(s)).toBeNull();
 const missing={...s,injury:2,log:[]};expect(conclaveSetback(missing)).toBeNull();
});
it.each(['contest','tournament','outer','inner','between'] as const)('%s主动退出不冒称败退，规则条件保持不同',stage=>{
 let s=conclaveFailureCheckpoint(stage);
 s=dispatch(s,{type:'conclave',action:{kind:stage==='between'?'retire':'withdraw'},id:'setback-withdraw'});
 const reply=conclaveSetback(s)!;expect(reply.outcome).toBe('withdraw');expect(reply.recovery).toContain('没有伤势');
 if(stage==='tournament'||stage==='between')expect(reply.guidance).toContain('原届不能重报');
 else if(stage==='contest')expect(reply.guidance).toContain('没有新增调息期限');
 else expect(reply.guidance).toContain('不用重新备装');
});

it('识别旧会册的轮间退赛措辞，缺失开场的通用撤回记录不猜测场次',()=>{
 const s=conclaveFailureCheckpoint('between');
 const entry=s.log[0]!;
 const old='你主动退出本届大比，不添伤势；下届可再报名，已有入境资格保留。';
 expect(conclaveSetback({...s,log:[{...entry,text:old}]})).toMatchObject({kind:'tournament',outcome:'withdraw',record:old});
 const generic='你循来路撤回，不新增伤势；已有胜绩、秘境所历与行装仍在。';
 expect(conclaveSetback({...s,log:[{...entry,text:generic}]})).toBeNull();
});
