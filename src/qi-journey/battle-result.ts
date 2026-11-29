import type { State } from '../world';
import { qiSites } from './content';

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
    return previous.trial ? `${recover}回到山下的「山道与历练」，可沿用原准备再试最后一场。` :
      `${recover}回到山下整顿补给，再进入${site.name}。`;
  }
  if (previous.trial) return `回到山下的「${site.name}」查看入场条件，准备好即可前往晋升秘境。`;
  if (current.node === 2) return '上前查看「灵流险地」，按剩余气势选择穿过逆流的办法。';
  if (current.essence) return `回到山下的「晋升灵材」，查看炼化${site.material}的条件。`;
}
