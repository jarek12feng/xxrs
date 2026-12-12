import { activeCombatScale, tacticalEffects as effects } from '../combat';
import type { State } from '../world';
import { techniqueCombatProfile } from '../techniques';
import { preparationRates } from '../preparation-rates';
import { nascentRiteMonths } from './state';

export function nascentRetryTiming(s: State) {
  const restMonths = Math.ceil(s.injury / preparationRates.healing);
  const remaining = s.limit - s.age;
  const minimum = nascentRiteMonths + 1;
  const current = restMonths ? `余寿${remaining}月，伤愈需${restMonths}月。` : `余寿${remaining}月。`;
  const error = remaining - restMonths < minimum ? `${current}凝婴至少须余寿${minimum}月，已无法重新叩关。` : '';
  return { restMonths, minimum, error };
}
/** Mirrors the shared tactical guard recovery eligibility; never grants healing. */
export function thunderRecoveryGuidance(s: State) {
  const p = techniqueCombatProfile(s);
  return p.mainActive && p.main === 'spring'
    ? `随身灵草${s.herbs}株。长春诀护脉，护体承雷后若还撑得住，每合可耗${effects.spring.herbs}株灵草，最多回气${effects.spring.healing * activeCombatScale(s)}点。气势耗尽就来不及了。`
    : `随身灵草${s.herbs}株。照眼下的功法，护体承雷不会耗草回气。入关前先查一遍续篇、护身法宝和外护，雷劫一到就不能换装了。`;
}
