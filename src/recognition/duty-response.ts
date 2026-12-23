import { serviceOpenings, serviceEndings } from "../qi-cultivation/sect-service";
import type { State } from '../world';
import { dutyCompletions } from '../qi-cultivation/duties';

const dutySuccesses = [...Object.values(dutyCompletions), ...serviceEndings, "掌药人收起回诊药签", "末车过了山门，守门弟子这才收灯"];

/** Recover only explicit recent duty facts; missing/truncated history grants nothing. */
export function recentDutyResponse(s: State): string | null {
  if (s.journey.branch === 'none') return null;
  let dutyContext = false;
  let outcome: 'failed' | 'returned' | null = null;
  for (let i = s.log.length - 1; i >= 0; i--) {
    const text = s.log[i]!.text;
    if (serviceOpenings.includes(text) || /^(药已送到山下。三位病人|夜路有三段险坡|旧卷有三处异文)/.test(text)) dutyContext = true;
    else if (/^(丹匣外还有六重封纹|半年收心行功|循内府药图寻药半年)/.test(text) || text.includes('主辅药已入炉')) dutyContext = false;
    if (/阵势暂歇，守阵人已接手|事务未能交付，没有取得报酬/.test(text)) { outcome = 'failed'; dutyContext = false; }
    else if (dutySuccesses.some(line => text.includes(line)) ||
        /^(三位病人服药后逐渐安稳|整队人平安走出夜路|三处异文各有原签可查)/.test(text)) { outcome = null; dutyContext = false; }
    else if (text.startsWith('你收手退回。')) { if (dutyContext) outcome = 'returned'; dutyContext = false; }
  }
  if (!outcome) return null;
  if (s.realm >= 2) return s.journey.branch === "dan"
    ? "上回停手的地方我留了个朱点。你我各推一遍，再来对一对？"
    : "上回你收势时，我也瞧见了。这一步，咱们拆开了再走一遍。";
  if (s.qiJourney.cultivation.work && ['herbs','watch','copy'].includes(s.qiJourney.cultivation.work.kind))
    return '上一趟没办成，别急着抢这一步。这一趟先看准了再动手。';
  const dan = s.journey.branch === "dan";
  if (outcome === "failed") return "这趟差事没能交清，报酬和贡献都不能记。" +
    (dan ? "怎么，怕我骂你呀？坐下说说，哪一步出了岔子？" : "把方才出错的那一步再走给我看。慢些，我等着。");
  return "这趟你已交还，按规矩领不到报酬。" +
    (dan ? "先歇歇吧，缓过来再接也来得及。" : "肯收手也是本事。想清楚了再来领差。");
}
