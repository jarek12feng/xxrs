import type { State } from '../world';
import type { TurnExchange } from '../combat';

export const valleyActions = ['valley:observe', 'valley:lure', 'valley:harvest'] as const;
export type ValleyAction = typeof valleyActions[number];
export const isValleyAction = (a: string): a is ValleyAction => valleyActions.includes(a as ValleyAction);
export function valleyActionError(s: State, action: ValleyAction) {
  const q = s.qiJourney, v = q.valleyTrial;
  if (!v || !q.duel || q.trial !== 'medicine' || q.gates !== 1) return '此处没有可取药的泉眼';
  if (action === 'valley:observe') return v.observed >= 2 ? '水脉已经辨清' : '';
  if (action === 'valley:lure') return v.lured ? '青蟒已离开泉口' : !v.observed ? '先看清青蟒循哪道水流寻味' : s.herbs < 2 ? '药引需要灵草 2' : '';
  return v.lured || (v.observed === 2 && q.duel.effect === 'guard') ? '' : '泉涌未平：辨清水脉后稳住一合，或先引开青蟒';
}
/** Fieldwork consumes a combat turn, with its own visible risk and no incidental attack. */
export function valleyExchange(s: State, action: ValleyAction): TurnExchange & { note: string } {
  const v = s.qiJourney.valleyTrial!;
  const incoming = v.lured ? 0 : action === 'valley:observe' ? 6 : action === 'valley:lure' ? 4 : 3;
  return { damage: 0, incoming, healing: 0, herbs: action === 'valley:lure' ? 2 : 0,
    note: action === 'valley:observe' ? (v.observed ? '水脉的缓急已辨清。收势稳住脚下水流，便可沿石缝取药。' : '你看清了青蟒循味的水道。药引能随水漂向下游；再看一合，也能辨清泉涌的间歇。')
      : action === 'valley:lure' ? '药香沿支流散去，青蟒追入下游。泉口空了出来；若再动手攻它，仍会惊它回身。'
      : '你托住草根，将药草从石缝中完整取出。青蟒仍留在泉中，没有追来。' };
}
export function valleyObservation(s: State) {
  const v = s.qiJourney.valleyTrial;
  if (!v) return '';
  if (v.lured) return '青蟒循药香游向下游，泉口暂时空了。';
  if (v.observed === 2) return s.qiJourney.duel?.effect === 'guard' ? '脚下水流已稳，石缝里的草根露了出来。' : '泉涌有缓急；水脉虽已辨清，伸手前仍须站稳。';
  return v.observed ? '青蟒循着支流水味游动，泉底仍有一道暗涌。' : '草根扎在泉眼石缝，青蟒逐着水中气味游动。';
}
export function applyValleyAction(s: State, action: ValleyAction) {
  const v = s.qiJourney.valleyTrial!;
  if (action === 'valley:observe') v.observed++;
  if (action === 'valley:lure') v.lured = true;
}
