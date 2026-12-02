import type { State } from '../world';
import { seaQuote } from './rules';

export function innerVaultReentry(s: State) {
  if (s.injury > 1) return '在古渡临海静修处静养至伤势不超过1，再走退潮石道。';
  if (s.outerSea.guildChart) {
    const shortcut = seaQuote(s, { kind: "enterByChart" });
    if (!shortcut.error) return `行装仍在。循潮图石槽行${shortcut.months}月，或沿旧石道重返内府。`;
  }
  const enter = seaQuote(s, { kind: 'enter' });
  if (enter.error) return enter.error;
  return `行装仍在。沿退潮石道行${enter.months}月重返内府，可直接再战守枢石卫。`;
}
