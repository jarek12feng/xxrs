import { journeyCheckpoint, journeyPlayer } from '../../tools/foundation-journey-checkpoint';
import { estateSnowDepartureCheckpoint } from '../../tools/estate-snow-checkpoint';
export function setbackCheckpoint(run='snow') {
 const p=journeyPlayer(run==='snow'?estateSnowDepartureCheckpoint(false):journeyCheckpoint());
 if(run==='snow'){
  p.act({kind:'travel',destination:'snow'});
  p.act({kind:'sideInvestigate',side:'snow'});
 } else {
  p.act({kind:'travel',destination:'ferry'});p.fight('well');p.act({kind:'inherit',technique:'spring'});p.fight('exit');p.act({kind:'ferryOutcome',outcome:'escort'});
  p.cultivate(280);p.act({kind:'travel',destination:'snow'});p.act({kind:'routePrepare',route:'snow',method:'service'});p.act({kind:'routeChoose',route:'snow',choice:'careful'});p.fight('deer');
  while(p.state.herbs<6)p.send({type:'supplies'});p.act({kind:'routeProcess',route:'snow',method:'self'});
  p.act({kind:'travel',destination:'home'});p.act({kind:'mapPlan',plan:'public'});p.act({kind:'contact',contact:'letters'});p.act({kind:'depart'});p.cultivate(400);p.act({kind:'reunion'});p.act({kind:'expeditionPlan'});p.cultivate(420);
  p.act({kind:'travel',destination:'frontier'});p.act({kind:'report'});p.act({kind:'signal'});p.fight('frontier');p.act({kind:'mentor'});
 }
 // Buy real supplies until only one entry fee remains; no state assignment.
 while(p.state.stones>=48)p.send({type:'supplies'});
 return p.state;
}
