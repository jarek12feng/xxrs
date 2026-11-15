import { expect, it } from 'vitest';
import { handoffFrames } from '../src/presentation/handoff/content';
import { receiverArt } from '../src/presentation/handoff/receiver';
import { heroArt } from '../src/presentation/art';

it('both actors transfer a single visible prop at the same beat without extending the sequence', () => {
  for (const profile of ['su-tide-work'] as const) {
    const frames = handoffFrames(profile, false);
    expect(frames.map(f => [f.value.index, f.value.receiverIndex])).toEqual([[0,0],[1,1],[2,1],[3,2],[3,3]]);
    expect(frames.reduce((sum,f)=>sum+f.durationMs,0)).toBe(1600);
    for (const {value} of frames) expect(Number(value.index<3)+Number(value.receiverIndex>=2)).toBe(1);
  }
  const repeat=handoffFrames('merchant',true);
  expect(repeat[0]!.value.phase).toBe('offer');
  expect(repeat.reduce((sum,f)=>sum+f.durationMs,0)).toBe(500);
});
it('receiver selection follows the existing realm and gender outfits and never substitutes another prop', () => {
  expect(receiverArt('merchant',heroArt('male',0))).toBeNull();
  expect(receiverArt('merchant',heroArt('female',0))).toBeNull();
  for (const [realm,name] of [[2,'golden'],[3,'nascent']] as const) {
    expect(receiverArt('su-tide-work',heroArt('male',realm))?.atlas).toContain(`receiver-${name}-herbs`);
  }
  expect(receiverArt('su-tide-work',heroArt('male',0))).toBeNull();
  expect(receiverArt('merchant',heroArt('male',2))).toBeNull();
});
