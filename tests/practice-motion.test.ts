import { expect, it } from 'vitest';
import { existsSync, statSync } from 'node:fs';
import { practiceAtlas, practiceCell, practiceMotionFrames } from '../src/presentation/practice-motion';

it('四境动作资源存在且不替换旧女性角色衣装', () => {
  const paths = new Set<string>();
  for (const realm of [0,1,2,3]) {
    const path = practiceAtlas('work', 'male', realm)!;
    expect(existsSync('public' + path)).toBe(true);
    expect(statSync('public' + path).size).toBeLessThan(1024 * 1024);
    paths.add(path);
    expect(practiceAtlas('gather', 'male', realm)).toBe(path);
    expect(practiceAtlas('study', 'male', realm)).toBe(path);
    expect(practiceAtlas('work', 'female', realm)).toBeUndefined();
  }
  expect(paths.size).toBe(4);
});
it('演出仍为3.6秒，末帧分别收锄、收入药篓、落下书页', () => {
  expect(practiceMotionFrames.reduce((sum,f) => sum+f.durationMs,0)).toBe(3600);
  expect(practiceCell('work', null, true)).toBe(0);
  expect(practiceCell('gather', null, true)).toBe(3);
  expect(practiceCell('study', null, true)).toBe(4);
});
