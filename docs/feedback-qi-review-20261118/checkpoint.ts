import { createGame, dispatch, validState, type Intent } from '../../src/core';
import { foundationStep } from '../../tools/foundation-playthrough';
import { qiError } from '../../src/qi-journey/rules';
export function qiReviewCheckpoint(stage:string){
 let s=createGame('药路试行','wood',42,'insightful','male'),i=0;
 const act=(intent:Intent)=>{const n=dispatch(s,{...intent,id:`qi-feedback-${i++}`});if(!validState(n))throw Error('invalid checkpoint');s=n;};
 for(let guard=0;guard<1400;guard++){
  if(stage==='beast' && s.qiJourney.duel && !s.qiJourney.trial){act({type:'qiJourney',action:'withdraw'});return s;}
  if(stage==='scales' && s.qiJourney.people.scales && !s.pending)return s;
  if(stage==='core' && s.qiJourney.people.core && !s.pending)return s;
  if(stage==='training' && s.realm===1 && !s.pending)return s;
  if(stage==='construct' && s.qiJourney.gates===1 && s.qiJourney.duel && !s.qiJourney.trial){act({type:'qiJourney',action:'withdraw'});while(s.stones<30)act({type:'advance',activity:'work',months:3});return s;}
  act(foundationStep(s,true,stage==='construct'?'medicine':'wander'));
 }
 throw Error(`checkpoint stalled ${stage} ${s.month}`);
}

/** Paired public-command starts: no fixture edits or save-field assignment. */
export function qiComparisonCheckpoint(kind:'beast'|'construct',learned:boolean){
 let s=qiReviewCheckpoint(kind),serial=0;
 const act=(intent:Intent)=>{
  const n=dispatch(s,{...intent,id:`qi-pair-${serial++}`});
  if(n===s||!validState(n))throw Error(`Comparison command rejected: ${JSON.stringify(intent)}`);
  s=n;
 };
 while(s.stones<70)act({type:'advance',activity:'work',months:3});
 while(s.herbs<20)act({type:'supplies'});
 act({type:'qiJourney',action:kind==='beast'?'person:scout':'person:smith'});
 if(learned)act({type:'qiJourney',action:kind==='beast'?'lesson:scout':'lesson:smith'});
 else act({type:'workshop',order:{product:'ward',method:kind==='beast'?'craft':'commission'}});
 act({type:'qiJourney',action:'enter:medicine'});
 return s;
}

export function qiFailureCheckpoint(){
 let s=qiReviewCheckpoint('construct');
 // Stored medicine cannot heal battle vigor. Buy one bundle for the four-herb entry.
 for(let i=0;i<4;i++){
  const n=dispatch(s,{type:'workshop',order:{product:'healing',method:'craft'},id:`qi-failure-brew-${i}`});
  if(n===s||!validState(n))throw Error('Cannot prepare low-supply review');
  s=n;
 }
 const stocked=dispatch(s,{type:'supplies',id:'qi-failure-field-herbs'});
 if(stocked===s||!validState(stocked))throw Error('Cannot buy field herbs');
 s=stocked;
 const n=dispatch(s,{type:'qiJourney',action:'enter:medicine',id:'qi-failure-enter'});
 if(n===s||!validState(n))throw Error(`Cannot enter failure review: ${qiError(s,'enter:medicine')} (${s.stones} stones, ${s.herbs} herbs)`);
 return n;
}
