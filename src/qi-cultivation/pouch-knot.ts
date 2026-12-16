import type { State } from '../world';
import { hasFact } from '../proof-chronicle/rules';
import { crossedSeal } from './relic-seal';

export type ThreadPull = 'pullLeft' | 'pullRight';

export function sealKnot(s: State) {
  const { work, relic } = s.qiJourney.cultivation;
  if (s.pending?.kind !== 'relic' || relic || !work || !crossedSeal(work) || !hasFact(s, 'pouch')) return;
  // Once a layer has been peeled away, the other strand is on top.
  const leftLoose = work.progress === 2;
  return {
    leftLoose,
    loose: leftLoose ? 'pullLeft' : 'pullRight',
    sign: leftLoose ? '右线直绷到匣底。左线松松垂着，正从结下穿出。' : '左线绷紧了。右线从结下穿出来，弯弯地垂在匣边。',
    danger: work.vigor <= 2 ? '灵息不足，强抽会受伤。' :
      work.pressure >= 4 ? '拉紧活结会散功受伤。' : '拉紧活结会让阵压升一重。',
  };
}

export function pullThread(s: State, action: ThreadPull) {
  const knot = sealKnot(s);
  const work = s.qiJourney.cultivation.work;
  if (!knot || !work) return;
  work.vigor -= 2;
  if (action !== knot.loose) {
    work.pressure++;
    return '绷直的纹路越拉越紧。旁边那一弯垂线却跳了起来。阵压 +1。';
  }
  const relief = Math.min(2, work.pressure);
  work.progress = 4;
  work.pressure -= relief;
  return '你照着阿禾留下的线结，捻住垂下的一弯，轻轻一抽。交纹散开，匣盖松了。' +
    (relief ? `阵压 −${relief}。` : '');
}
