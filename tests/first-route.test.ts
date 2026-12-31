import { expect, it } from 'vitest';

import { travelPlaybackDuration } from '../src/wayfaring/playback';

it('近郊寻人往返沿用地图步行的原始节奏',()=>{
  expect([15, 25, 20, 45].map(distance => travelPlaybackDuration(distance, 'walk', 0)))
    .toEqual([5211, 5755, 5500, 6551]);
});
