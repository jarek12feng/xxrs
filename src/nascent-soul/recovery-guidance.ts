import { activeCombatScale, tacticalEffects as effects } from '../combat';
import type { State } from '../world';
import { techniqueCombatProfile } from '../techniques';
/** Mirrors the shared tactical guard recovery eligibility; never grants healing. */
export function thunderRecoveryGuidance(s: State) {
  const p = techniqueCombatProfile(s);
  return p.mainActive && p.main === 'spring'
    ? `随身灵草${s.herbs}株。长春诀当前生效：守势承伤后仍有气势时，每合可耗${effects.spring.herbs}草回气，最多${effects.spring.healing * activeCombatScale(s)}点；灵草不能救回已经耗尽的气势。`
    : `随身灵草${s.herbs}株。当前功法没有接雷时的守势回气效果，携带灵草不会自动回血。可检查守神续篇、护体器物与外护准备；正式接雷中不能换装。`;
}
