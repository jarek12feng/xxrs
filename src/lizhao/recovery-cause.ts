import type { State } from '../world';
import type { HarborReturn } from './state';

// Only v67 and earlier need prose recognition. New play records the outcome at settlement.
export function legacyHarborReturn(s: State): HarborReturn | undefined {
  const l = s.lizhao;
  if (!l || l.duel) return;
  if (!l.recovery && (!['away', 'harbor'].includes(l.location) || s.realm !== 2)) return;
  let recovered = false;
  for (const [index, entry] of s.log.entries()) {
    const t = entry.text;
    if (t.startsWith('三个月调息复养，丹元耗损已修复')) return l.recovery ? 'unknown' : 'timeout';
    if (t.startsWith('三个月调息排毒，伤势减轻2。')) {
      if (l.recovery) return 'unknown';
      recovered = true;
      continue;
    }
    if (t.startsWith('十八合未破阵') || t.startsWith('十八合未分胜负')) {
      if (l.recovery || recovered) return 'timeout';
      return;
    }
    if (t.startsWith('你循退路回港，伤势 +2，需排出残毒。')) {
      if (!l.recovery && !recovered) return;
      // Earlier versions used the same receipt for a surviving inner/duel timeout.
      let turns = 0;
      let toxin: number | undefined;
      for (const { text } of s.log.slice(index + 1)) {
        if (!text.startsWith('削去气势 ')) {
          if (turns > 0 && turns < 18 && text.startsWith('离照分潮禁阵') && text.includes('已起势。最多十八合')) return 'poison';
          if (turns === 18 && toxin !== undefined && toxin < 100 &&
              /^(吞毒炉蟾|药池守炉傀儡|韩砺舟)已起势。最多十八合/.test(text)) return 'timeout';
          break;
        }
        turns++;
        if (turns === 1) {
          const match = text.match(/积毒 (\d+)\/100/);
          if (match) toxin = Number(match[1]);
        }
      }
      return toxin !== undefined && toxin >= 100 ? 'poison' : 'unknown';
    }
    if (t.startsWith('你从定性药池收势回港')) return l.recovery ? 'unknown' : l.outerCleared && !l.cleared ? 'withdrawInner' : undefined;
    if (t.startsWith('你从分潮石道收势回港')) return l.recovery ? 'unknown' : !l.outerCleared ? 'withdrawOuter' : undefined;
    if (t.startsWith('你从伏潮湾收势回港')) return !l.recovery && l.pursuit === 'warned' ? 'withdrawHan' : undefined;
    if (t.startsWith('韩砺舟横刀起势。') || t.includes('已起势。最多十八合') ||
        /^(你沿预留退路回港|分潮禁阵已稳|你稳住药性，将两份定性辅药|韩砺舟被迫收刀|你踏上外层分潮石道|你沿已开的分潮石道直抵药池)/.test(t)) break;
  }
  return l.recovery || recovered ? 'unknown' : undefined;
}
