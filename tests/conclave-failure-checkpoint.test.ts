import {expect,it} from 'vitest';
import {conclaveFailureCheckpoint} from '../docs/conclave-failure-feedback-20261118/checkpoint';
import {dispatch,validState,type Intent} from '../src/core';
import {conclaveQuote} from '../src/conclave/rules';
import {chooseConclaveMove} from '../tools/conclave-checkpoint';
const sequences={contest:['guard','discern','guard','discern','guard'],tournament:['strike','strike','strike'],outer:Array(6).fill('strike'),inner:Array(6).fill('strike')} as const;
it.each(['contest','tournament','outer','inner'] as const)('%s实际失败保留旧成果，伤后可按各自规则恢复，主动撤退代价不同',stage=>{
 const base=conclaveFailureCheckpoint(stage);expect(validState(base)).toBe(true);
 let s=base,id=0;
 const act=(intent:Intent)=>{const n=dispatch(s,{...intent,id:`conclave-failure-${id++}`});expect(n).not.toBe(s);expect(validState(n)).toBe(true);s=n;};
 const old={wins:s.conclave.wins,depth:s.conclave.depth,attuned:s.conclave.attuned,supplies:s.conclave.supplies,victories:s.conclave.victories,stones:s.stones,herbs:s.herbs,month:s.month};
 for(const move of sequences[stage]) {
   if (!s.conclave.duel) break;
   act({type:'conclave',action:{kind:'move',move,useHerbs:false}});
 }
 expect(s.injury).toBe(2);expect(s.conclave.duel).toBeNull();expect(s.conclave.location).toBe('court');
 expect({wins:s.conclave.wins,depth:s.conclave.depth,attuned:s.conclave.attuned,supplies:s.conclave.supplies,victories:s.conclave.victories,stones:s.stones,herbs:s.herbs,month:s.month}).toEqual(old);
 expect(s.conclave.last).toContain('败退');
 if(stage==='tournament'){
  expect(s.conclave.tournament.wins).toBe(1);expect(s.conclave.tournament.result).toBe('lost');expect(s.conclave.tournament.championEdition).toBeNull();
  expect(conclaveQuote(s,{kind:'tournament'}).error).toContain('下届');
 }
 act({type:'advance',activity:'rest',months:1});expect(s.injury).toBe(1);
 act({type:'advance',activity:'rest',months:1});expect(s.injury).toBe(0);
 if(stage==='contest'||stage==='tournament'){
  expect(conclaveQuote(s,{kind:'contest'}).error).toContain('调息');act({type:'conclave',action:{kind:'wait'}});
  act({type:'conclave',action:{kind:'contest'}});
 }else{act({type:'conclave',action:{kind:'enter'}});act({type:'conclave',action:{kind:'fight'}});}
 for(let turn=0;s.conclave.duel&&turn<18;turn++)act({type:'conclave',action:{kind:'move',move:chooseConclaveMove(s),useHerbs:true}});
 expect(s.injury).toBe(0);expect(s.conclave.duel).toBeNull();
 expect(stage==='outer'||stage==='inner'?s.conclave.depth:s.conclave.wins).toBe((stage==='outer'||stage==='inner'?old.depth:old.wins)+1);
 // Separate fresh branch proves withdrawal is not a defeat or a reward rollback.
 const returned=dispatch(base,{type:'conclave',action:{kind:'withdraw'},id:'conclave-review-withdraw'});
 expect(returned.injury).toBe(0);expect(returned.conclave.duel).toBeNull();expect(returned.conclave.wins).toBe(old.wins);expect(returned.conclave.depth).toBe(old.depth);
 expect(returned.conclave.supplies).toBe(old.supplies);expect(returned.conclave.retryAt).toBe(base.conclave.retryAt);
 if(stage==='tournament')expect(returned.conclave.tournament.result).toBe('retired');
});
it('大比轮间退赛保留已胜轮次和入境胜绩，不添伤势不授冠军',()=>{
 const s=conclaveFailureCheckpoint('between');expect(s.conclave.duel).toBeNull();expect(s.conclave.tournament.wins).toBe(1);
 const n=dispatch(s,{type:'conclave',action:{kind:'retire'},id:'between-retire'});
 expect(n).not.toBe(s);expect(n.conclave.tournament.result).toBe('retired');expect(n.conclave.wins).toBe(1);expect(n.conclave.tournament.wins).toBe(1);expect(n.injury).toBe(0);expect(n.stones).toBe(s.stones);expect(n.conclave.last).toContain('入境胜绩与资格进度保留');expect(n.conclave.last).not.toContain('已有入境资格保留');
});
