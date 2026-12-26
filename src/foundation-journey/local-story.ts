import { foreignLedgers, hasFreightPapers } from '../secret-pact/foreign-ledger';
import type { State } from '../world';
import type { PactAction } from '../secret-pact/rules';

export interface FoundationStoryObject {
  id: string; label: string; x: number; y: number;
  actions: PactAction[]; body: string;
}
/** Scene selection is read-only. Existing pact commands own all story facts. */
export function foundationStoryObjects(s: State): FoundationStoryObject[] {
  const q = s.foundationJourney, p = s.secretPact, result: FoundationStoryObject[] = [];
  if (p.site !== 'away') return result;
  const independent = s.journey.branch === 'none';
  if (q.location === 'home' && s.adventure.road.surveyed) result.push({
    id: 'sect-handover', label: independent ? '青岳宗邀约' : '师门交接', x: 58, y: 58,
    actions: ['identityAccept', 'identityDecline'],
    body: p.story.identity === 'accept' ? '你已答应方便时协助护药，未承担固定任职。'
      : p.story.identity === 'decline' ? '你已婉拒固定职责，仍可与青岳宗往来。'
      : independent ? '温蘅递来药队的行程单。「道友，往后若是同路，可愿替我们护送一程？」'
      : '温蘅在护药册上空出一行。「下回你若得空，可愿领几个新弟子走一趟？」',
  });
  if (q.location === 'ferry' && q.ferry >= 2) result.push({
    id: 'well-marks', label: '沉井旧刻', x: 79, y: 54,
    actions: ['observeScale'],
    body: p.story.scale ? '摊开拓痕，今日的水痕正对着井壁旧刻。水位一样，旧刻记的灵潮却高出一截。'
      : '井壁上，湿漉漉的石面挨着几道褪了色的潮纹。',
  });
  if ((q.location === 'estate' && q.won.includes('salamander')) ||
      (q.location === 'snow' && q.won.includes('deer')) ||
      (q.location === 'frontier' && q.won.includes('frontier'))) {
    const ledger = foreignLedgers[q.location];
    result.push({
      id: 'foreign-ledger', label: ledger.label, x: ledger.x, y: ledger.y,
      actions: ['foreignNews'],
      body: p.story.news.includes(q.location) ? ledger.note + (q.location !== 'snow' && hasFreightPapers(p.story.news) ? ' 两处的船号对得上。' : '') : ledger.before,
    });
  }
  if (q.location === 'home' && q.epilogue) result.push({
    id: 'home-letter', label: '归山家书', x: 69, y: 73,
    actions: ['replyHome', 'keepHome'],
    body: p.story.letter === 'reply' ? '你翻开旧信，纸角还夹着一片干药叶。回信已随药队下山，家里尚无回音。'
      : p.story.letter === 'keep' ? '你收好了旧信，望着熟悉的字迹与落款，久久未语。'
      : '药队捎来的家书夹在行囊里。信里说的是当年晒药的事，封上还写着老药铺的地址。',
  });
  return result;
}
