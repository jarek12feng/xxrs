import {mistCheckpoint} from '../../tools/mist-checkpoint';
import {dispatch,validState,type Intent} from '../../src/core';
export function explorationReviewCheckpoint(run:string){
 let s=mistCheckpoint(42,'wood','male',true),n=0;
 const send=(intent:Intent)=>{const next=dispatch(s,{...intent,id:`explore-review-${++n}`});if(next===s||!validState(next))throw new Error(JSON.stringify(intent));s=next;};
 send({type:'road',action:'challenge'});send({type:'road',action:'lookout'});
 if(run.startsWith('mist')){
  send({type:'road',action:'survey'});
  for(const action of ['receive','accept','luchi','garden','attune','gate','steady','challenge'] as const)send({type:'mist',action});
  if(!s.adventure.mist.passed)throw new Error('Mist review needs another legitimate attempt');
 }
 if(['valley','peak','sea'].includes(run)){
  send({type:'road',action:'survey'});
  send({type:'explore',place:'valley'});send({type:'explore',place:'valley',approach:'rescue'});
  if(run!=='valley'){
   send({type:'explore',place:'valley'});
   send({type:'explore',place:'peak'});
   for(let tries=0;s.journey.maps.peak===1&&tries<10;tries++){while(s.injury)send({type:'advance',activity:'rest',months:1});send({type:'challenge',place:'peak',mode:s.journey.encounters.peak?.kind==='guardian'?'parley':'fight'});}
  }
  if(run==='sea'){
   send({type:'explore',place:'peak'});send({type:'explore',place:'sea'});
   for(let tries=0;s.journey.maps.sea===1&&tries<10;tries++){while(s.injury)send({type:'advance',activity:'rest',months:1});send({type:'challenge',place:'sea',mode:s.journey.encounters.sea?.kind==='guardian'?'parley':'fight'});}
  }
 }
 return s;
}
