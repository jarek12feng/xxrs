import type { PlaybackFrame } from '../actor-action/playback';

export type HandoffProfile = 'merchant' | 'su-tide-work';
export type HandoffPhase = 'prepare' | 'offer' | 'release' | 'receive' | 'settle';
export interface HandoffFrame { profile: HandoffProfile; phase: HandoffPhase; index: number; receiverIndex: number }
const phases: readonly HandoffPhase[] = ['prepare', 'offer', 'release', 'receive', 'settle'];
export const handoffContent = {
  merchant: {
    atlas: '/art/handoff/merchant-v1.png',
    width: 1774, height: 887, cellWidth: 460, offsets: [0, 425, 849, 1272], clipLeft: [0, 0, 0, 48],
    facing: 1,
    labels: ['掌柜低头确认药罐木盖', '掌柜托住罐底，将回春散递向你', '掌柜抬眼示意，等你接稳药罐', '掌柜松开手，含笑收回双手'],
  },
  'su-tide-work': {
    atlas: '/art/handoff/su-tide-work-v2.webp',
    width: 2172, height: 724, cellWidth: 510, offsets: [25, 569, 1112, 1625], clipLeft: [0, 0, 0, 0],
    facing: -1,
    labels: ['苏婉宁垂眼理好药队送来的灵草包', '苏婉宁托起灵草包，递向你', '苏婉宁看向你，等你接稳灵草', '苏婉宁松手收势，神情舒展'],
  },
} as const;

/** Content owns rhythm and expression, not a generic emotion/relationship rule. */
export function handoffFrames(profile: HandoffProfile, repeat: boolean): PlaybackFrame<HandoffFrame>[] {
  if (profile==='merchant') return (['prepare','offer','release','settle'] as const).flatMap((phase,index)=>repeat && index===0 ? [] : [{
    value:{profile,phase,index,receiverIndex:0},
    durationMs:(repeat?[0,160,190,150]:[180,240,300,220])[index]!,
  }]);
  const durations = [300, 300, 300, 350, 350];
  return phases.map((phase, index) => ({
    // A single frame switches both actors: the giver releases only when the receiver holds it.
    value: { profile, phase, index: [0,1,2,3,3][index]!, receiverIndex: [0,1,1,2,3][index]! },
    durationMs: durations[index]!,
  }));
}
