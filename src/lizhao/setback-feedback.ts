import type { State } from '../world';
import { lizhaoQuote } from './rules';

const withdrawals = {
  withdrawInner: {
    speech: '药池边的石阶最滑。看你肯空着手回来，我才敢把缆绳松开。',
    kept: '外层通路与行装保留，内层辅药未取。',
  },
  withdrawOuter: {
    speech: '我在船头等着，听见石道上有脚步往回走，才把灯挑亮。坐吧。',
    kept: '已备行装保留，外层仍待打通。',
  },
  withdrawHan: {
    speech: '我从湾口一直望着你的船。药箱先搁我这儿，你愿意说，再说湾里的事。',
    kept: '主药与辅药保留，原先的赴约安排已散。',
  },
};

export function lizhaoReentry(s: State) {
  const l = s.lizhao;
  if (l.recovery) {
    const q = lizhaoQuote(s, { kind: 'recover' });
    const missing = Math.max(0, q.herbs - s.herbs);
    return `先在离照港的「药囊与静养处」调息（${q.months}月、灵草${q.herbs}）。${missing ? `还缺${missing}草，可回古渡采药或购药。` : ''}`;
  }
  if (s.injury > 1) return '先在「药囊与静养处」养伤至1或以下，再应战。';
  if (l.pursuit === 'warned')
    return '找药船修士重新安排结伴或设伏，到伏潮湾后可当面赔偿或应战。也可在港口选择绕行。';
  if (l.cleared) return '';
  return l.outerCleared
    ? '沿前方道路直抵内层药池，可重新应战守炉傀儡。'
    : '沿前方道路踏上分潮石道，可重新应对禁阵。';
}

export function lizhaoSetbackFeedback(s: State) {
  const l = s.lizhao;
  if (s.status !== 'alive' || l.duel || !['harbor', 'away'].includes(l.location)) return null;
  const outcome = l.harborReturn;
  if (outcome === 'withdrawOuter' || outcome === 'withdrawInner' || outcome === 'withdrawHan') {
    const { speech, kept } = withdrawals[outcome];
    return { title: '收势归港，退路还在', speech: [speech],
      detail: `当前伤势 ${s.injury}。撤回不耗年月、不加伤，已耗年月与费用不退。${kept}${lizhaoReentry(s)}` };
  }
  if (!outcome && !l.recovery) return null;
  const timeout = outcome === 'timeout';
  const poison = outcome === 'poison';
  if (l.recovery) {
    const missing = Math.max(0, 2 - s.herbs);
    const effect = timeout ? '修复丹元耗损' : poison ? '清除残毒' : '完成疗养';
    return {
      title: timeout ? '交锋超时，先养丹元' : poison ? '先排残毒，再定去路' : '返港调息',
      speech: [timeout ? '别急着行功。你换一口气，腕下的脉才跟过来。把手放平，我再候一候。'
        : poison ? '手给我看看。指甲缝里这一线青，是潮毒还没散。炉上有热水，我去揭盖。'
        : '把湿衣裳换下来，坐到炉火旁。我来替你搭一搭脉。'],
      detail: `当前伤势 ${s.injury} · 灵草 ${s.herbs} / 2。调息三月，耗灵草2，不收灵石；${effect}，伤势最多减轻2。${missing ? `还缺${missing}草，可回古渡采药或购药。` : ''}原有药材、行装与已开通路保留，此战未获新战利品。`,
    };
  }
  return {
    title: s.injury > 1 ? '调息已成，伤势还需养稳' : timeout ? '丹元已稳，旧路仍在' : poison ? '残毒已清，旧路仍在' : '调息已毕',
    speech: [timeout ? '方才搭你腕子，那一口气总算接上了。要走也好，要留也好，先喝口热茶。'
      : poison ? '你看，指尖那道青线已经褪了。药碗递给我吧，我去船尾洗。' : '这碗喝完就搁在桌上吧。外头风大，坐一会儿再出去。'],
    detail: `当前伤势 ${s.injury} · ${timeout ? '丹元耗损已修复' : poison ? '残毒已清' : '疗养已完成'}。${lizhaoReentry(s)}`,
  };
}
