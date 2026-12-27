import { expect, it } from 'vitest';
import { advancementPair } from '../tools/advancement-fixture';
import { createCultivator } from '../tools/cultivator-fixture';
import { minorAdvancement, advancementValue } from '../src/presentation/advancement';
import { actionReceipt } from '../src/action-feedback';
import { freshQiCultivation } from '../src/qi-cultivation/state';
import { foundationPower } from '../src/foundation-journey/combat';

it('only celebrates actual stage gains, not cap unlocks, reload, death or a new life', () => {
  const before = createCultivator('精进', 'wood', 42);
  before.qi = 119; before.qiJourney.cultivation = freshQiCultivation();
  const after = structuredClone(before);
  after.qiJourney.cultivation.middle = true;
  expect(minorAdvancement(before, after)).toBeUndefined();
  after.qi = 120;
  expect(minorAdvancement(before, after)?.to).toBe('炼气中期');
  expect(minorAdvancement(after, structuredClone(after))).toBeUndefined();
  after.status = 'dead';
  expect(minorAdvancement(before, after)).toBeUndefined();
  after.status = 'alive'; after.life++;
  expect(minorAdvancement(before, after)).toBeUndefined();
});
it('compares real combat values and separates capacity from current attributes without mutation', () => {
  for (const realm of [1, 2] as const) {
    const before = createCultivator('精进', 'wood', 42); before.realm = realm;
    before.foundationJourney.cultivation = 199;
    const after = structuredClone(before);
    if (realm === 1) after.foundationJourney.cultivation = 200;
    else after.conclave.stage = 1;
    const snapshot = JSON.stringify([before, after]);
    const result = minorAdvancement(before, after)!;
    const power = foundationPower;
    expect(result.stats.find(s => s.label === '基础伤害')).toMatchObject({before: power(before).damage, after: power(after).damage, capacity: false});
    expect(result.stats.some(s => s.label === '神识')).toBe(false);
    if (realm === 2) expect(result.stats.find(s => s.label === '修行上限')).toMatchObject({before:299,after:599,capacity:true});
    expect(JSON.stringify([before, after])).toBe(snapshot);
  }
});
it('keeps cultivation promotion visible and leaves major breakthroughs on their existing scene', () => {
  const before = createCultivator('精进', 'wood', 42); before.realm = 1; before.foundationJourney.cultivation = 199;
  const after = structuredClone(before); after.foundationJourney.cultivation = 200; after.month++;
  const receipt = actionReceipt(before, after, {type:'advance',activity:'cultivate',months:1});
  expect(receipt?.spotlight).toBe(true); expect(receipt?.advancement?.to).toBe('筑基中期');
  after.realm = 2;
  expect(minorAdvancement(before, after)).toBeUndefined();
});
it('shows the point earned for nascent advancement separately from the new capacity', () => {
  const before = createCultivator('定域', 'wood', 42);
  before.realm = 3;
  before.nascentJourney.growth.cultivation = 1199;
  const after = structuredClone(before);
  after.nascentJourney.growth.cultivation = 1200;
  const result = minorAdvancement(before, after)!;
  expect(result.stats).toEqual(expect.arrayContaining([
    { label: '婴元', before: 1199, after: 1200, capacity: false },
    { label: '婴元上限', before: 1199, after: 1799, capacity: true },
  ]));
});
it('animated values are bounded and settle exactly, including decreases', () => {
  for (const [before, after] of [[100,130],[130,100]]) {
    const stat = {label:'气势',before:before!,after:after!,capacity:false};
    expect(advancementValue(stat,0,0)).toBe(before);
    expect(advancementValue(stat,1,5)).toBe(after);
    expect(advancementValue(stat,.5,0)).toBeGreaterThanOrEqual(100);
    expect(advancementValue(stat,.5,0)).toBeLessThanOrEqual(130);
  }
});

it('real circulation commands produce one promotion with earned roots and capacity, deterministically', async () => {
  const { dispatch } = await import('../src/core');
  const { actionSound } = await import('../src/action-sound');
  let state=createCultivator('行功','wood',42);
  state.qiJourney.cultivation=freshQiCultivation();
  state.story.stage='resolved';state.story.choice='self';state.qi=119;state.study=2;
  state.journey.known=['spring'];state.journey.main='spring';state.growth.training.spring=1;
  let promotions=0;
  for (const [index, action] of ['cultivation:begin','cultivation:circulate','cultivation:circulate','cultivation:ease','cultivation:circulate'].entries()) {
    const intent={type:'qiJourney',action} as import('../src/core').Intent;
    const next=dispatch(state,{...intent,id:`growth-${index}`});
    expect(dispatch(state,{...intent,id:`growth-${index}`})).toEqual(next);
    const result=actionReceipt(state,next,intent);
    if(result?.advancement){
      promotions++;
      expect(result.advancement.stats).toContainEqual({label:'根基',before:0,after:4,capacity:false});
      expect(result.advancement.stats).toContainEqual({label:'修行上限',before:119,after:239,capacity:true});
      expect(result.spotlight).toBe(true);
      expect(actionSound(state,next,intent)).toBe('upgrade');
    }
    state=next;
  }
  expect(promotions).toBe(1);
});

it('十二次精进各有境象，当前修为与上限分别取自所在境界', () => {
  const titles = new Set<string>(), scenes = new Set<string>();
  for (const realm of [0, 1, 2, 3] as const) {
    for (const stage of [1, 2, 3] as const) {
      const target = [120 * stage, 200 * stage, 300 * stage, stage === 3 ? 2400 : 600 * stage][realm]!;
      const { before, after } = advancementPair(realm, stage);
      const growth = minorAdvancement(before, after)!;
      if (!realm && stage >= 2) {
        expect(growth.moment.application?.effect).toContain('65% → 100%');
        expect(growth.stats.some(row => row.capacity)).toBe(false);
      }
      expect(growth.moment.application.place).toBeTruthy();
      expect(growth.moment.application.effect).toBeTruthy();
      expect(growth.moment.gather).not.toBe(growth.moment.release);
      expect(growth.moment.scene).not.toContain("quiet-window");
      titles.add(growth.moment.title);
      scenes.add(growth.moment.scene);
      expect(growth.moment).toMatchObject({ realm, stage, value: target });
      expect(growth.stats).toContainEqual({
        label: ['修为','筑基修行','丹元','婴元'][realm], before: target - 1, after: target, capacity: false,
      });
    }
  }
  expect(titles.size).toBe(12);
  expect(scenes.size).toBe(4);
});

it.each([
  ['spring', 'medicine', '牵动整片草根', '岸边草根'],
  ['blade', 'sect', '敲响桩后的铜铃', '先伤'],
  ['breath', 'wander', '阵风之间的停顿', '气刃'],
] as const)(
  '炼气中期先展示已研修的 %s 在山道上的用法，对应路段走过才提示渡水', (main, route, immediate, benefit) => {
    const before = createCultivator('学艺', 'wood', 42);
    before.qi = 119;
    before.journey.main = main;
    before.growth.training[main] = 0;
    const after = structuredClone(before);
    after.qi = 120;
    expect(minorAdvancement(before, after)?.use).not.toContain(immediate);
    expect(minorAdvancement(before, after)?.use).not.toContain(benefit);
    after.growth.training[main] = 1;
    expect(minorAdvancement(before, after)?.use).toContain(immediate);
    expect(minorAdvancement(before, after)?.use).not.toContain(benefit);
    after.qiJourney.preparations[0]![route] = 2;
    expect(minorAdvancement(before, after)?.use).toContain(benefit);
  });
