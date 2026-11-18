import {dispatch,validState,type Intent} from '../../src/core';
import {estateSnowDepartureCheckpoint} from '../../tools/estate-snow-checkpoint';
export function remainingTaskCheckpoint(mode='medicine-zero') {
 let s=estateSnowDepartureCheckpoint(false),serial=0;
 const send=(intent:Intent)=>{if(++serial>100)throw Error('Checkpoint stalled');const next=dispatch(s,{...intent,id:`remaining-estate-${serial}`});if(next===s||!validState(next))throw Error(`Invalid or rejected ${JSON.stringify(intent)}`);s=next;};
 if(mode==='escort'){
  for(const action of ['escort','ridge','ridge'] as const)send({type:'estateLife',action});
 } else {
  while(s.herbs>2){
   send({type:'estateLife',action:'medicine'});
   if(s.herbs%2)send({type:'estateLife',action:'separate'});
   send({type:'estateLife',action:'cancel'});
  }
  if(s.herbs!==2)throw Error('Expected two herbs before final medicine');
  send({type:'estateLife',action:'medicine'});
  if(mode==='estate-zero')send({type:'estateLife',action:'cancel'});
  if(Number(s.herbs)!==0)throw Error('Expected zero herbs');
 }
 return s;
}
