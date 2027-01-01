import { heroArt } from './art';
import type { Activity } from '../core';

export const practiceFacing = 1; // All work targets and sword follow-through are screen-right.
const outfits = ['qi', 'foundation', 'golden', 'nascent'] as const;
export const youthDailyAtlas = '/art/hero-life/youth-daily.webp';
export function practiceAtlas(activity: Activity, gender?: string | null, realm = 0, age?: number) {
  if (gender === 'female' || !['work', 'gather', 'study'].includes(activity)) return undefined;
  if (heroArt(gender, realm, age) === 'hero-male-youth') return youthDailyAtlas;
  return `/art/practice/${outfits[Math.max(0, Math.min(3, Math.floor(realm)))]}-daily-v1.webp`;
}
// 12 short frames retain the existing 3 × 1200 ms action duration.
// Preparing / doing / settling use the same feet and facing; no gameplay callbacks.
const cells: Partial<Record<Activity, readonly number[]>> = {
  work: [0, 0, 0, 1, 1, 0, 1, 0, 1, 0, 0, 0],
  gather: [2, 2, 2, 3, 3, 2, 2, 3, 3, 3, 3, 3],
  study: [4, 4, 4, 5, 5, 4, 4, 5, 5, 4, 4, 4],
};
export function practiceCell(activity: Activity, frame: number | null, settled: boolean) {
  const sequence = cells[activity];
  if (!sequence) return 0;
  return sequence[frame === null ? settled ? 11 : 0 : Math.max(0, Math.min(11, frame))]!;
}
export const practiceMotionFrames = Array.from({ length: 12 }, (_, value) => ({ value, durationMs: 300 }));

// Reviewed opaque-foot baselines in each 512px cell. Cropping aligns the ground
// without stretching kneeling/seated poses or exposing a neighbouring cell.
const baselines = [
  [499, 499, 495, 495, 494, 494],
  [500, 499, 496, 480, 480, 480],
  [497, 497, 497, 482, 478, 478],
  [498, 497, 497, 496, 488, 488],
];
export function practiceBaseline(realm = 0, cell = 0, age?: number) {
  if (heroArt('male', realm, age) === 'hero-male-youth') return 496;
  return baselines[Math.max(0, Math.min(3, Math.floor(realm)))]![cell]!;
}
