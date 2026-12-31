// @vitest-environment happy-dom

import { expect, it } from 'vitest';
import { lizhaoFixture } from '../tools/lizhao-fixture';

it('雷前回气提示使用金丹战斗量级', async () => {
  const { thunderRecoveryGuidance }=await import('../src/nascent-soul/recovery-guidance');
  expect(thunderRecoveryGuidance(lizhaoFixture())).toContain('最多回气700点');
});
