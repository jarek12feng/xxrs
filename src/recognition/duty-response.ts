import type { State } from '../world';
import { dutyCompletions } from '../qi-cultivation/duties';

const dutySuccesses = Object.values(dutyCompletions);

/** Recover only explicit recent duty facts; missing/truncated history grants nothing. */
export function recentDutyResponse(s: State): string | null {
  if (s.journey.branch === 'none') return null;
  let dutyContext = false;
  let outcome: 'failed' | 'returned' | null = null;
  for (let i = s.log.length - 1; i >= 0; i--) {
    const text = s.log[i]!.text;
    if (/^(药已送到山下。三位病人|夜路有三段险坡|旧卷有三处异文)/.test(text)) dutyContext = true;
    else if (/^(丹匣外还有六重封纹|半年收心行功|循内府药图寻药半年)/.test(text) || text.includes('主辅药已入炉')) dutyContext = false;
    if (/事务未能交付，没有取得报酬/.test(text)) { outcome = 'failed'; dutyContext = false; }
    else if (dutySuccesses.some(line => text.startsWith(line)) ||
        /^(三位病人服药后逐渐安稳|整队人平安走出夜路|三处异文各有原签可查)/.test(text)) { outcome = null; dutyContext = false; }
    else if (text.startsWith('你收手退回。')) { if (dutyContext) outcome = 'returned'; dutyContext = false; }
  }
  if (!outcome) return null;
  if (s.qiJourney.cultivation.work && ['herbs','watch','copy'].includes(s.qiJourney.cultivation.work.kind))
    return '上一趟没有交清，这一趟先看准现场再动手。等你把差事办妥，我再验收结账。';
  return outcome === 'failed'
    ? '这趟差事没能交清，报酬和贡献都不能记。先把出错的地方理清；歇好后可以重新领差，先前办成的记录还在。'
    : '这趟你已交还，尚未验收，不领报酬。用过的年月回不来；先歇一歇，准备好了再领差。';
}
