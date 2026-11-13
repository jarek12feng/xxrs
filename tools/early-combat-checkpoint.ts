import { createGame, dispatch, type State, type Intent } from '../src/core';
import { foundationStep } from './foundation-playthrough';
export function rescueCheckpoint(method:'medicine'|'guide'|'ward'='ward') {
  let s=createGame('听松试行','wood',42,'insightful','male');let i=0;
  const send=(intent:Intent)=>{s=dispatch(s,{...intent,id:`rescue-prep-${i++}`});};
  for(const action of ['entry:unload','entry:steady'] as const)send({type:'qiJourney',action});
  for(const action of ['inspect','depart',method,'prepare','depart','trail','confront'] as const)send({type:'adventure',action});
  return s;
}
/** Public-command checkpoint; automation evidence, not an unfamiliar-player playthrough. */
export function qiBattleCheckpoint():State {
  let s=createGame('炼气试行','wood',42,'insightful','male');
  for(let i=0;i<500;i++){
    if(s.qiJourney.duel)return s;
    s=dispatch(s,{...foundationStep(s),id:`early-${i}`});
  }
  throw Error('No qi battle reached');
}
export function caveBattleCheckpoint():State {
  let s=qiBattleCheckpoint();
  for(let i=0;i<500;i++){
    if(s.qiJourney.gates===1 && !s.pending && !s.qiJourney.node && !s.injury)break;
    s=dispatch(s,{...foundationStep(s),id:`cave-prelude-${i}`});
  }
  for(let i=0;s.stones<4 && i<8;i++)s=dispatch(s,{type:'advance',activity:'work',months:1,id:`cave-wage-${i}`});
  for(const action of ['cave:depart','cave:alone','cave:prepare:body','cave:mark','cave:challenge'] as const)s=dispatch(s,{type:'qiJourney',action,id:`cave-check-${action}`});
  if(!s.qiJourney.narrative.duel)throw Error(JSON.stringify({gates:s.qiJourney.gates,month:s.month,pending:s.pending,stones:s.stones,n:s.qiJourney.narrative}));
  return s;
}
export function arenaBattleCheckpoint():State {
  let s=qiBattleCheckpoint();
  for(let i=0;i<20 && s.qiJourney.node;i++)s=dispatch(s,{...foundationStep(s),id:`arena-trial-${i}`});
  for(const type of ['arenaScout','arenaStart'] as const)s=dispatch(s,{type,id:`arena-check-${type}`});
  if(!s.social.arena.duel)throw Error('No arena battle reached');
  return s;
}
