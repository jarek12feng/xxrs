import type { State } from '../world';

const withdrawals = {
  withdrawInner: {
    speech: '药池边的石阶最滑。看你肯空着手回来，我才敢把缆绳松开。',
    next: '外层已开，内层辅药未取。行装保留，可直接重返内层。',
  },
  withdrawOuter: {
    speech: '我在船头等着，听见石道上有脚步往回走，才把灯挑亮。坐吧。',
    next: '外层仍待打通。已备行装保留，可重试分潮禁阵，也可回古渡。',
  },
  withdrawHan: {
    speech: '我从湾口一直望着你的船。药箱先搁我这儿，你愿意说，再说湾里的事。',
    next: '雇契未了，原先的应对安排已散。可重新赴约、赔偿或绕行。',
  },
};

export function lizhaoSetbackFeedback(s: State) {
  const l = s.lizhao;
  if (s.status !== 'alive' || l.duel || !['harbor', 'away'].includes(l.location)) return null;
  const outcome = l.harborReturn;
  if (outcome === 'withdrawOuter' || outcome === 'withdrawInner' || outcome === 'withdrawHan') {
    const { speech, next } = withdrawals[outcome];
    return { title: '收势归港，退路还在', speech: [speech],
      detail: `当前伤势 ${s.injury}。此次撤回没有新增伤势、材料损失或战利品；已耗年月与费用不退。${next}` };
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
  const next = s.injury > 1 ? '仍需养伤至1或以下再战。' : l.pursuit === 'warned'
    ? '追索待议，可重新安排赴约，也可赔偿或绕行。'
    : '可用已备行装重试，也可沿航路离开。';
  return {
    title: s.injury > 1 ? '调息已成，伤势还需养稳' : timeout ? '丹元已稳，旧路仍在' : poison ? '残毒已清，旧路仍在' : '调息已毕',
    speech: [timeout ? '方才搭你腕子，那一口气总算接上了。要走也好，要留也好，先喝口热茶。'
      : poison ? '你看，指尖那道青线已经褪了。药碗递给我吧，我去船尾洗。' : '这碗喝完就搁在桌上吧。外头风大，坐一会儿再出去。'],
    detail: `当前伤势 ${s.injury} · ${timeout ? '丹元耗损已修复' : poison ? '残毒已清' : '疗养已完成'}，没有新增战利品。${next}`,
  };
}
