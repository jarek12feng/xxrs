import {conclavePlayer} from '../../tools/conclave-checkpoint';
import {tournamentMove} from '../../tools/conclave-tournament-policy';
import {conclaveCalendar} from '../../src/conclave/calendar';
export type ReviewStage='contest'|'tournament'|'between'|'outer'|'inner';
export function conclaveFailureCheckpoint(stage:ReviewStage){
 const p=conclavePlayer('spring');p.arrive();p.work(12);p.herbs(20);p.act({kind:'training',style:'ward'});
 if(stage==='tournament'||stage==='between'){
  if(conclaveCalendar(p.state).registrationError)p.act({kind:'wait',until:'meeting'});
  p.act({kind:'tournament'});
  while(p.state.conclave.duel)p.act(tournamentMove(p.state));
  if(p.state.conclave.tournament.wins!==1)throw Error('Cannot earn first tournament win');
  if(stage==='tournament')p.act({kind:'tournament'});
  return p.state;
 }
 p.battle('contest');
 if(stage==='contest'){p.act({kind:'contest'});return p.state;}
 p.battle('contest');p.act({kind:'route',route:'shelter'});
 p.work(18);p.herbs(12);p.act({kind:'prepare'});p.act({kind:'enter'});
 if(stage==='outer'){p.act({kind:'fight'});return p.state;}
 p.battle('fight');p.work(18);p.act({kind:'attune'});
 while(p.state.sense<36)p.send({type:'advance',activity:'meditate',months:1});
 p.send({type:'treasure',action:{kind:'deploy',item:'spiritPearl'}});
 p.work(18);p.herbs(12);p.act({kind:'prepare'});p.act({kind:'enter'});p.act({kind:'fight'});
 return p.state;
}
