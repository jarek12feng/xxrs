import { readFileSync, writeFileSync } from 'node:fs';
import { dispatch, migrateSave, validState } from '../src/core';
import { conclaveEdition } from '../src/conclave/calendar';
import { conclaveFoe } from '../src/conclave/rules';
import { tournamentMove } from './conclave-tournament-policy';
import { chooseConclaveMove } from './conclave-checkpoint';
const reports=[];
for(const edition of [3,4,5,6])for(const arts of [false,true]){
 let s=migrateSave(JSON.parse(readFileSync('docs/lizhao-continuation-20261113/normal-save-month2921.json','utf8'))),serial=0;
 const open=conclaveEdition(s,edition)!.openAt;
 // Isolated balance fixture: retains earned build, only places it at the stated meeting with supplies.
 s.age+=open-s.month;s.month=open;s.conclave.location='court';s.conclave.preparation='ward';s.herbs=24;
 const rounds=[];
 for(let round=0;round<3;round++){
  s=dispatch(s,{type:'conclave',action:{kind:'tournament'},id:`audit-${++serial}`});
  if(!s.conclave.duel)throw Error('signup rejected');
  const name=conclaveFoe(s).name;let turns=0;
  while(s.conclave.duel){
   const action=arts?tournamentMove(s):{kind:'move' as const,move:chooseConclaveMove(s)};
   s=dispatch(s,{type:'conclave',action,id:`audit-${++serial}`});
   if(!validState(s) || ++turns>18)throw Error('invalid fight');
  }
  rounds.push({name,turns,result:s.conclave.tournament.result});
  if(s.conclave.tournament.result==='lost')break;
 }
 reports.push({edition,arts,rounds,champion:s.conclave.tournament.championEdition!==null,injury:s.injury});
}
writeFileSync('docs/conclave-tournament-review/balance-audit.json',JSON.stringify(reports,null,2)+'\n');
console.log(JSON.stringify(reports,null,2));
