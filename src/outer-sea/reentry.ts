import type { State } from '../world';
import { seaQuote } from './rules';

export function innerVaultReentry(s: State) {
  if (s.injury > 1) return '在古渡临海静修处静养至伤势不超过1，再走退潮石道。';
  const enter = seaQuote(s, { kind: 'enter' });
  if (enter.error) return enter.error;
  return `行装仍在。沿退潮石道行${enter.months}月重返内府，可直接再战守枢石卫。`;
}
