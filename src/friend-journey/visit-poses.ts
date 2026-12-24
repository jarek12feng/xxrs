import type { FriendJourney } from './index';

/** Read-only atlas selection. Coordinates align the boots, not the moving hands. */
export const visitPoseAtlas = '/art/friend-journey/su-visit-poses-v2.webp';
export type VisitPose = 'greet' | 'unfold' | 'trace' | 'close' | 'injured';
export function visitPose(phase: 'idle' | 'unfold' | 'trace' | 'acknowledge', journey: FriendJourney, selected: boolean): VisitPose {
  if (phase === 'unfold' || phase === 'trace') return phase;
  if (phase === 'acknowledge') return 'close';
  const visited = journey.visitedAt !== null;
  if (journey.facts.at(-1)?.id === 'resting') {
    if (visited) return selected ? 'close' : 'greet';
    if (selected) return 'greet';
    return !journey.carried && journey.suppliedAt === null ? 'unfold' : 'trace';
  }
  if (visited) return 'close';
  return !journey.carried && journey.suppliedAt === null ? 'injured' : 'greet';
}
export const visitPoseFrames: Record<VisitPose, { x: number; label: string }> = {
  greet: { x: 0, label: '苏婉宁抬头迎你，手中收着测记' },
  unfold: { x: 423, label: '苏婉宁双手展开测记' },
  trace: { x: 847, label: '苏婉宁指着测记上的潮路' },
  close: { x: 1283, label: '苏婉宁将测记收拢' },
  injured: { x: 1717, label: '苏婉宁扶着伤臂休养' },
};
