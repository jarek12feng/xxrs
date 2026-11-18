import {foundationSiteCheckpoint} from '../../tools/foundation-sites-checkpoint';
import {journeyPlayer} from '../../tools/foundation-journey-checkpoint';
import {validState} from '../../src/core';
export type SnowGroup='none'|'public'|'protect';
export function snowComparisonCheckpoint(battle:'deer'|'rescue',group:SnowGroup){
 const p=journeyPlayer(foundationSiteCheckpoint('snow',true));
 p.cultivate(200);p.act({kind:'routePrepare',route:'snow',method:'service'});p.act({kind:'routeChoose',route:'snow',choice:'careful'});
 // Rescue groups share the entire unpractised deer fight, including resource use.
 if(battle==='rescue'){p.cultivate(280);p.fight('deer');}
 p.act({kind:'sideResolve',side:'snow',outcome:group==='protect'?'protect':'public'});
 if(group!=='none')p.act({kind:'revisit',side:'snow'});
 if(battle==='rescue'){
  while(p.state.herbs<6)p.send({type:'supplies'});
  p.act({kind:'routeProcess',route:'snow',method:'self'});p.act({kind:'travel',destination:'home'});
  p.act({kind:'mapPlan',plan:'public'});p.act({kind:'contact',contact:'letters'});p.act({kind:'depart'});
  p.cultivate(400);p.act({kind:'reunion'});p.act({kind:'expeditionPlan'});p.cultivate(420);
  p.act({kind:'travel',destination:'frontier'});p.act({kind:'report'});p.act({kind:'signal'});p.fight('frontier');p.act({kind:'mentor'});
 }
 p.act({kind:'battle',battle});
 if(!validState(p.state)||p.state.foundationJourney.duel?.id!==battle)throw Error('Snow comparison checkpoint did not reach battle');
 return p.state;
}
