// @vitest-environment happy-dom

import { expect, it } from 'vitest';

import { formationPreparation } from '../src/golden-core/preparation';

import { localStoryCheckpoint } from '../docs/narrative-implementation/foundation/local-story-checkpoint';

it('凝丹提示跟随内比资格、主药和实际伤势，领过的一次性奖药不能再取', () => {
  const s = localStoryCheckpoint('ending');
  expect(formationPreparation(s)).toContain('凝露药圃');
  expect(formationPreparation(s)).not.toContain('内比');
  s.journey.branch = 'jian';
  s.sectContest.stage = 'invited';
  expect(formationPreparation(s)).toContain('内比两胜');
  s.sectContest.stage = 'finished';
  s.sectContest.best = 2;
  expect(formationPreparation(s)).toContain('领取凝露芝心');
  s.sectContest.claimed = 2;
  expect(formationPreparation(s)).not.toContain('内比');
  s.goldenCore.medicine = 1;
  expect(formationPreparation(s)).toContain('委托丹师');
  s.goldenCore.medicine = 0;
  s.goldenCore.pills = 1;
  s.goldenCore.site = 'rented';
  s.injury = 1;
  expect(formationPreparation(s)).toContain('静养');
  expect(formationPreparation(s)).not.toContain('可叩关');
});
