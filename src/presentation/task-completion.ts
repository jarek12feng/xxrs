import { loopDefs } from '../short-loop/content';
import type { State } from '../core';
import { returnFromRidgeLabel } from '../foundation-journey/first-journey';
import { commissions } from '../qi-journey/content';

export interface TaskCompletion {
  title: string;
  outcome: string;
  next: string;
}

/** Only newly committed facts count: cancelled, interrupted and replayed work cannot celebrate. */
export function taskCompletion(before: State, after: State): TaskCompletion | undefined {
  if (before === after || before.life !== after.life || before.status !== 'alive' || after.status !== 'alive') return;
  const result = (title: string, outcome: string, next: string): TaskCompletion => ({ title, outcome, next });
  for (const def of loopDefs) {
    if ((after.shortLoops.completed[def.id] ?? 0) > (before.shortLoops.completed[def.id] ?? 0)) return result(`${def.title} · 交差完成`, after.shortLoops.last, '报酬已结清，可用所得补给、整备，继续自己的行程。');
  }
  const a = before.estateLife, b = after.estateLife;
  for (const kind of ['medicine', 'escort'] as const) {
    if (b.completed[kind] > a.completed[kind]) return result(
      kind === 'medicine' ? '潮药交清 · 药庄验收' : '三印合一 · 药脉已清',
      b.last,
      b.packing ? '报酬已收入行囊，可用于备药与下一程行装。' : '这份合作记录已得到认可，可以携记录向岑霁求教分层封药，也可以先去准备自己的行程。',
    );
  }
  if (!a.packing && b.packing) return result('分层封药 · 所学有用', b.last, '再制潮药、以真元照印或自行处理寒髓晶时，这门手法都会生效。');
  const p = before.qiJourney.people, q = after.qiJourney.people;
  if (p.scoutReward === 'none' && q.scoutReward !== 'none') return result('蟒蜕交付 · 药路有了护持', after.qiJourney.last, q.scoutReward === 'medicine' ? '回春散与灵草已入囊，可用于养伤和行前备药。' : '药钱已收入行囊，可用于温养经脉或补给。');
  if (p.smithReward === 'none' && q.smithReward !== 'none') {
    const training = after.journey.support === 'guard'
      ? '护身诀已作辅修，下一场交锋便能用上卸力之法。'
      : '在功法中将护身诀装配为辅修，下一场交锋即可减伤。';
    const money = after.realm ? '工钱已结清，可用于行前补给或修整法器。' : '工钱已结清，可用于凝元准备或修整法器。';
    return result('阵枢交付 · 旧物有了新用', after.qiJourney.last, q.smithReward === 'training' ? training : money);
  }
  if (!p.beastLesson && q.beastLesson) return result('识兽护身 · 亲习已成', after.qiJourney.last,
    after.qiJourney.gates || after.qiJourney.essence
      ? '识兽护身已记入所学。' : '看准妖兽起手再守。到淬脉泉回水处，还可用两株灵草引蛇撞石。');
  if (!p.constructLesson && q.constructLesson) return result('辨枢手法 · 亲习已成', after.qiJourney.last, '进入内府后辨认真假阵影，正确辨影时会得到这次所学的护持。');
  for (const key of ['herbs', 'healing', 'survey'] as const) {
    if (!before.qiJourney.commissions.includes(key) && after.qiJourney.commissions.includes(key)) return result(
      `${commissions[key].name} · 已交清`, after.qiJourney.last,
      key === 'herbs' ? '药钱已入囊，可为泉谷之行筹备护身药。' : key === 'healing' ? '报酬已结清，可先补给、养伤，再决定是否去听松榜试招。' : '图资已入囊，可用于内府行前补给；出发前留意退路。',
    );
  }
  if (after.journey.duties > before.journey.duties) return result(after.realm ? '山门阵务 · 功成' : '师门委托 · 验收完成', after.qiJourney.cultivation.last || after.log[0]?.text || '', after.realm ? '阵务已记入山门册，灵石与贡献已入账。' : '报酬与贡献已结清，可回师门查看授业条件，也可用所得继续准备修行。');
  if (after.realm < 2 && after.recognition.deeds.length > before.recognition.deeds.length) return result('受托之事 · 归来复命', after.recognition.last, '这次亲历已记入履历，可回师门查看认可与任用。');
  for (const place of ['valley', 'peak', 'sea'] as const) {
    if (before.journey.maps[place] < 3 && after.journey.maps[place] === 3) return result(
      { valley: '回春谷 · 此行有获', peak: '雾岭古道 · 航图在手', sea: '一封终于到家的信' }[place],
      after.log[0]?.text || '',
      { valley: '雾岭线索已记下。回到寻亲舆图，可翻到雾岭古道。', peak: '雾海航图已收入行囊。回到寻亲舆图，可翻到雾海孤灯。', sea: '可回陆家灯下重读母亲的回话，或回去继续自己的道途。' }[place],
    );
  }
  if (!before.adventure.road.surveyed && after.adventure.road.surveyed) {
    const onward = returnFromRidgeLabel(after);
    return result('青嶂归路 · 路簿已成', after.adventure.road.result, onward
      ? `新路已落笔。可以「${onward}」，也可留下来拆雾海的信。`
      : '安全归路已记下，可以回看这条路留下的变化，或接取雾海来信。');
  }
  if (!before.adventure.mist.revisited && after.adventure.mist.revisited) return result('归灯长明 · 此事已了', after.adventure.mist.result, '旧山祠的归灯已点亮，这段同行已留下记录，可以继续修行与远行。');
}
