import {journeyPlayer} from '../../tools/foundation-journey-checkpoint';
import {estateSnowDepartureCheckpoint} from '../../tools/estate-snow-checkpoint';
import {setbackCheckpoint} from '../feedback-setback-review-20261118/checkpoint';
export function remainingSetbackCheckpoint(run='deer-zero'){
 if(run==='rescue')return setbackCheckpoint('rescue');
 const p=journeyPlayer(estateSnowDepartureCheckpoint(false));
 p.act({kind:'travel',destination:'snow'});p.act({kind:'sideInvestigate',side:'snow'});p.fight('snow');p.act({kind:'sideResolve',side:'snow',outcome:'protect'});
 p.act({kind:'routePrepare',route:'snow',method:'service'});p.act({kind:'routeChoose',route:'snow',choice:'careful'});
 if(run==='deer-zero'){
  if(p.state.herbs===1)p.send({type:'supplies'});
  while(p.state.herbs>0){
   if(p.state.stones<20)p.send({type:'advance',activity:'work',months:1});
   const before=p.state.herbs;
   p.send({type:'workshop',order:{product:before%2?'ward':'healing',method:'commission'}});
   if(p.state.herbs>=before)throw new Error('Herb consumption stalled');
  }
 }
 while(p.state.stones<40)p.send({type:'advance',activity:'work',months:1});
 return p.state;
}
