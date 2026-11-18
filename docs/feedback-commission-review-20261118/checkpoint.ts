import {createGame,dispatch,validState,type Intent,type State} from '../../src/core';
import {foundationStep} from '../../tools/foundation-playthrough';
import {seekerStep} from '../../tools/initiation-policy';
import {estateSnowDepartureCheckpoint} from '../../tools/estate-snow-checkpoint';
export function commissionCheckpoint(mode:string):State {
 if(mode==='estate')return estateSnowDepartureCheckpoint(false);
 let s=createGame('交差试行','wood',42,'insightful','male'),i=0;
 const send=(intent:Intent)=>{if(++i>800)throw Error('Review checkpoint stalled'); const next=dispatch(s,{...intent,id:`commission-review-${i}`}); if(!validState(next))throw Error(`Invalid ${JSON.stringify(intent)}`);s=next;};
 if(mode==='market'||mode==='market-risk'||mode==='market-low'||mode==='market-exit'){
  while(s.adventure.step!=='done')send(foundationStep(s));
  for(let n=0;n<12;n++){const a=seekerStep(s);if(!a)break;send(a);}
  for(const action of ['thanks','market'] as const)send({type:'road',action});
  if(mode==='market-low'){
   // Public paid rushes exhaust the purse. This history also leaves real fatigue,
   // rather than fabricating a zero-resource state for the UI review.
   while(s.stones>0){
    send({type:'shortLoop',action:'accept:ledger'});
    send({type:'shortLoop',action:'step:ledger:guess'});
    if(s.shortLoops.work)send({type:'shortLoop',action:'leave'});
   }
  }
  if(mode==='market-exit'){
   for(const action of ['talk','accept'] as const)send({type:'road',action});
   for(const action of ['accept:sort','step:sort:apart','step:sort:pick'] as const)send({type:'shortLoop',action});
   send({type:'road',action:'deliver'});
   if(!s.adventure.road.map||s.pending||s.shortLoops.work)throw Error('Market exit checkpoint not ready');
  }
  return s;
 }
 while(!s.qiJourney.gates || s.qiJourney.node || s.pending || s.injury)send(foundationStep(s,true,'sect'));
 while(s.stones<100)send({type:'advance',activity:'work',months:3});
 while(s.herbs<8)send({type:'supplies'});
 while(s.study<2)send({type:'advance',activity:'study',months:1});
 while(s.sense<8)send({type:'advance',activity:'meditate',months:1});
 while(s.growth.medicines.healing<2)send({type:'qiJourney',action:'buy:healing'});
 return s;
}
