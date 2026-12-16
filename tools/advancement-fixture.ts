import { createCultivator } from './cultivator-fixture';

// Display fixtures only. No persistence or command dispatch.
export function advancementPair(realm: 0 | 1 | 2 | 3, stage: 1 | 2 | 3) {
  const before = createCultivator('闻舟', 'wood', 42, 'insightful', realm % 2 ? 'male' : 'female');
  before.realm = realm;
  before.journey.main = 'spring';
  before.growth.training.spring = 1;
  before.qi = realm === 0 ? stage * 120 - 1 : 360;
  before.qiJourney.cultivation.middle = before.qi >= 120;
  before.qiJourney.gates = realm || stage === 3 ? 2 : stage === 2 ? 1 : 0;
  before.foundationJourney.cultivation = realm === 1 ? stage * 200 - 1 : realm ? 600 : 0;
  if (realm === 1 && stage > 1) before.foundationJourney.won.push('application');
  if (realm === 1 && stage === 3) {
    before.foundationJourney.growth.refined = true;
    before.secretPact.trial = 'complete';
  }
  if (realm === 2) {
    before.outerSea.cultivation = stage * 300 - 1;
    before.conclave.stage = ([0, 0, 1, 2] as const)[stage];
  }
  if (realm === 3) {
    before.nascentJourney.growth.cultivation = stage === 3 ? 2399 : stage * 600 - 1;
    if (stage === 3) before.nascentJourney.works.plan = 'locks';
  }
  const after = structuredClone(before);
  if (realm === 0) {
    after.qi++;
    after.qiJourney.cultivation.middle = true;
    if (stage === 1) after.foundation += 4;
  } else if (realm === 1) {
    after.foundationJourney.cultivation++;
    if (stage === 1) after.foundationJourney.won.push('application');
    if (stage === 2) after.foundationJourney.growth.refined = true;
    if (stage === 3) after.foundationJourney.won.push('culmination');
  } else if (realm === 2) {
    after.outerSea.cultivation++;
    after.conclave.stage = stage;
  } else after.nascentJourney.growth.cultivation++;
  return { before, after };
}
