import { formatStones, type ResourceAmounts } from '../economy';
import type { State } from '../world';

export const refinementMethods = ['refine', 'mentor', 'artisan'] as const;
export type RefinementMethod = (typeof refinementMethods)[number];

const fees: Record<RefinementMethod, ResourceAmounts> = {
  refine: { stones: 24, herbs: 4 },
  mentor: { stones: 12, contribution: 4 },
  artisan: { stones: 48 },
};
export const refinementStudy = 2;

export function isRefinement(action: string): action is RefinementMethod {
  return refinementMethods.some(method => method === action);
}

export function refinementCost(method: RefinementMethod) {
  return { ...fees[method] };
}

/** Include simultaneous shortages. Neither knowledge nor sect membership is spent. */
export function refinementShortfall(s: State, method: RefinementMethod) {
  const cost = fees[method];
  const stones = (cost.stones ?? 0) - s.stones;
  const herbs = (cost.herbs ?? 0) - s.herbs;
  const contribution = (cost.contribution ?? 0) - s.journey.contribution;
  const missing = [
    stones > 0 && formatStones(stones, 'speech'),
    herbs > 0 && `${herbs} 株灵草`,
    method === 'refine' && s.study < refinementStudy && `${refinementStudy - s.study} 点心得`,
    contribution > 0 && `${contribution} 点贡献`,
  ].filter(Boolean);
  return [
    method === 'mentor' && s.journey.branch === 'none' && '尚未入门',
    missing.length && `还差 ${missing.join('、')}`,
  ].filter(Boolean).join(' · ');
}
