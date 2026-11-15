import { expect, it } from 'vitest';
import { createCultivator } from '../tools/cultivator-fixture';
import { retreatReturn } from '../src/retreat-return';

it('varies prose across seeds and successive retreats without consuming RNG or changing state', () => {
  const variants = new Set<string>();
  for (let seed = 1; seed <= 24; seed++) {
    const before = createCultivator('山中客', 'wood', seed);
    const after = { ...before, month: before.month + 60, age: before.age + 60 };
    const original = structuredClone({ before, after });
    const prose = retreatReturn(before, after);
    expect(prose).toEqual(retreatReturn(before, after));
    expect({ before, after }).toEqual(original);
    variants.add(prose[0]!);
  }
  expect(variants.size).toBeGreaterThan(6);
  const before = createCultivator('山中客', 'wood', 42);
  const repeated = new Set(Array.from({length: 12}, (_, year) => retreatReturn(
    { ...before, month: year * 12 }, { ...before, month: (year + 1) * 12, age: before.age + 12 },
  )[0]));
  expect(repeated.size).toBeGreaterThan(3);
});
it('uses the actual return season and never applies decade prose to a one-year retreat', () => {
  const before = createCultivator('山中客', 'wood', 42);
  for (let seed = 1; seed <= 30; seed++) {
    before.seed = seed;
    const short = retreatReturn(before, { ...before, month: 12, age: before.age + 12 }).join();
    expect(short).not.toMatch(/十载|数年|冬日|暑气|秋凉/);
    const long = retreatReturn(before, { ...before, month: 120, age: before.age + 120 }).join();
    expect(long).not.toBe(short);
  }
  expect(retreatReturn(before, { ...before, month: 11 })).toEqual([]);
  expect(retreatReturn(before, { ...before, month: 120, status: 'dead' })).toEqual([]);
  expect(retreatReturn(before, { ...before, month: 120, realm: 1 })).toEqual([]);
});
