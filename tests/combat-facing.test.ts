import { expect, it } from 'vitest';
import { opponentFlip } from '../src/scene2d/combat/facing';
it('faces reviewed right-facing opponents toward the player, leaving unreviewed art unchanged', () => {
  expect(opponentFlip('/art/characters/golem.webp')).toBe(-1);
  expect(opponentFlip('/art/characters/golem-attack.webp')).toBe(-1);
  expect(opponentFlip('/art/characters/golem-hurt.webp')).toBe(-1);
  expect(opponentFlip('/art/review-fixes/han-lizhou.webp')).toBe(1);
  expect(opponentFlip('/art/foundation-journey/rank-jiangwenhe.webp')).toBe(-1);
  expect(opponentFlip()).toBe(1);
  expect(opponentFlip('/unknown.webp')).toBe(1);
});

it('keeps reviewed court opponents facing inward without reversing the already left-facing swordswoman', () => {
  expect(opponentFlip('/art/conclave/gu-cangyao-v1.webp')).toBe(-1);
  expect(opponentFlip('/art/conclave/ye-wenling-v1.webp')).toBe(-1);
  expect(opponentFlip('/art/conclave/ji-wenshuang-v1.webp')).toBe(1);
  expect(opponentFlip('/art/conclave/cheng-yanzhou-v1.webp')).toBe(1);
  expect(opponentFlip('/art/secret-pact/he-chong-combat.webp')).toBe(-1);
});

it.each(['raider','raider-attack','raider-hurt'])('护送山口的%s朝向左侧主角', pose=>{
  expect(opponentFlip(`/art/characters/${pose}.webp`)).toBe(-1);
});

it.each(['gongyan','peizhufeng'])('擂台上的%s面对玩家', name=>{
  expect(opponentFlip(`/art/characters/${name}.webp`)).toBe(-1);
});
