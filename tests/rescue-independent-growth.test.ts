import { writeFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { journeyCheckpoint, journeyPlayer } from '../tools/foundation-journey-checkpoint';
import { migrateSave, validState } from '../src/core';
import { goldenQuote } from '../src/golden-core/rules';
import { foundationGoal } from '../src/foundation-journey/progression';
import { foundationCap } from '../src/progression/caps';
import { finishPactTrial } from '../tools/foundation-pact-policy';

it.each(['medicine','practice'] as const)('earns culmination through %s without starting rescue, then prepares golden core', method => {
  const p=journeyPlayer(journeyCheckpoint('male',false,'sword','blade'));
  const fund=()=>{while(p.state.stones<400)p.send({type:'advance',activity:'work',months:12});while(p.state.herbs<12)p.send({type:'supplies'});};
  p.act({kind:'travel',destination:'ferry'});p.fight('well');p.act({kind:'inherit',technique:'blade'});p.fight('application');
  p.cultivate(200);p.fight('exit');p.act({kind:'ferryOutcome',outcome:'escort'});
  p.act({kind:'travel',destination:'snow'});fund();p.act({kind:'routePrepare',route:'snow',method:'service'});p.act({kind:'routeChoose',route:'snow',choice:'careful'});p.fight('deer');
  p.act({kind:'routeProcess',route:'snow',method:'self'});finishPactTrial(p);p.cultivate(400);
  expect(foundationGoal(p.state)).toContain('稳脉');
  p.act({kind:'travel',destination:method==='medicine'?'estate':'frontier'});fund();
  p.act({kind:'steadyStudy',method});p.fight('steady');p.cultivate(500);
  p.act({kind:'travel',destination:'frontier'});p.act({kind:'finish'});
  if(process.env.AGENCY_REVIEW && method === 'practice') writeFileSync('docs/agency-review-20261118/foundation-start.json',JSON.stringify(p.state,null,2));
  p.fight('culmination');
  expect(foundationCap(p.state)).toBe(600);
  p.cultivate(600);p.act({kind:'travel',destination:'home'});p.act({kind:'epilogue'});fund();
  expect(p.state.foundationJourney.rescue).toBe(0);expect(p.state.foundationJourney.heroine.supplied).toBe(false);
  expect(p.state.foundationJourney.epilogue).toBe(true);
  expect(validState(p.state)).toBe(true);expect(migrateSave(JSON.parse(JSON.stringify(p.state)))).toEqual(p.state);
  expect(goldenQuote(p.state,{kind:'prepare'}).error).toBe('');
  // Having promised an expedition must not reinstate the removed gate either.
  const pending=structuredClone(p.state);pending.foundationJourney.heroine.expedition=true;
  expect(goldenQuote(pending,{kind:'prepare'}).error).toBe('');
});
