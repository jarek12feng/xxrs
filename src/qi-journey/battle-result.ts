import type { State } from '../world';
import { firstSpringRetry, firstSpringWithdrawal, qiCrossingLabels, qiSites } from './content';
import { preparationTrialStep, qiRoutePower } from './preparation';

export function qiPreparationResult(before: State, after: State) {
  const { trial, gates, preparations } = before.qiJourney;
  if (!trial || preparations[gates]?.[trial] === 3 || after.qiJourney.preparations[gates]?.[trial] !== 3) return;
  const prior = qiRoutePower(before);
  const current = qiRoutePower(after);
  const benefit = {
    medicine: `药谷守势 · 气势上限 +${current.hp - prior.hp}`,
    sect: `护送护甲 · 基础护甲 +${current.armor - prior.armor}`,
    wander: `内府辨影 · 基础伤害 +${current.damage - prior.damage}`,
  }[trial];
  return { title: `${preparationTrialStep(before, trial)} · 已通过`, unlock: benefit };
}

export function firstSpringVictoryLead(before: State, after: State) {
  const previous = before.qiJourney;
  const current = after.qiJourney;
  if (previous.gates !== 0 || previous.trial) return;
  if (previous.node === 1 && current.node === 2)
    return '岩獾退开，石径尽头的回水翻过石沿。';
  if (previous.node === 3 && current.essence)
    return '青蟒退进深潭，你从泉边收下凝露草。';
}

export function qiBattleNext(before: State, after: State, outcome: 'win' | 'loss' | 'withdraw') {
  if (after.status !== 'alive') return undefined;
  const previous = before.qiJourney;
  const current = after.qiJourney;
  const recover = outcome === 'loss' ? '先静养疗伤。' : '';
  if (previous.narrative.duel && !current.narrative.duel) {
    if (previous.narrative.location === 'cave') {
      return outcome === 'win' ? '前往药性处置台，分离或调匀药性，再用两株灵草调息。' :
        `${recover}回山后可带原准备重走石涧，亲自试阵。`;
    }
    return outcome === 'win' ? '与弃刀的段厉交谈，把他擒送护路执事，或收下止争回执。' :
      `${recover}核心药法与所带札记保留，再走这条支路时不再遇到段厉截路。`;
  }
  if (!previous.duel || current.duel) return undefined;
  const site = qiSites[previous.gates]!;
  if (outcome !== 'win') {
    const firstSpringLoss = outcome === 'loss' && previous.gates === 0 && !previous.trial;
    if (firstSpringLoss || (outcome === 'withdraw' && current.last === firstSpringWithdrawal))
      return `${recover}入谷的一月、已付灵石和已用补给不退。${firstSpringRetry}`;
    return previous.trial ? `${recover}回到山下的「山道与历练」，可沿用原准备再试最后一场。` :
      `${recover}回到山下整顿补给，再进入${site.name}。`;
  }
  if (previous.gates === 0 && previous.trial === 'medicine')
    return `回到山下点「${site.name}」。药谷守势已计入入谷气势，遇到妖兽还可用识兽护身卸力。`;
  if (previous.trial) return `回到山下的「${site.name}」查看入场条件，准备好即可前往晋升秘境。`;
  if (previous.gates === 0 && current.node === 2)
    return `查看「${qiCrossingLabels[0]}」，再挑个能留住气势的办法过水。`;
  if (previous.gates === 0 && current.essence)
    return '回山后查看场上的「凝露草 · 待炼化」，选一种炼化办法。';
  if (current.node === 2) return `上前查看「${qiCrossingLabels[1]}」，再决定怎么过阵。`;
  if (current.essence) return `回到山下的「晋升灵材」，查看炼化${site.material}的条件。`;
}
