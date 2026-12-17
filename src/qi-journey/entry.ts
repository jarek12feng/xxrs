import type { State } from '../world';
import type { QiRoute } from './state';

export const qiEntryMedicineHerbs = 4;

export function recognizesSpringArray(s: State) {
  const q = s.qiJourney;
  return !q.gates && q.preparations[0]?.wander === 3 && q.traces?.includes("moss");
}

export function qiEntryRouteError(s: State, route: QiRoute) {
  if (route === 'medicine' && s.herbs < qiEntryMedicineHerbs)
    return `药理护身需要灵草 ${qiEntryMedicineHerbs}`;
  if (route === 'sword' && s.mastery < 4) return '剑意开路需要剑意 4';
  if (route === 'array' && !recognizesSpringArray(s) && (s.sense < 8 || s.study < 2)) return '识阵寻隙需要神识 8、心得 2';
  return '';
}

// Outside a trial, only a victory over the first guardian records crossing vigor.
// Reuse that actual reserve, including on old saves, without replaying the battle.
export function knowsSpringBank({ realm, qiJourney: q }: State) {
  return !realm && !q.gates && !q.essence && !q.trial && q.cultivation.middle && q.vigor > 0;
}

export function springRetryText(s: State) {
  return knowsSpringBank(s)
    ? '可循旧径直抵回水，沿用上回打退岩獾后的气势。走正路则从赤背岩獾打起。'
    : '再入谷要从赤背岩獾打起。';
}

export const springBankArrival = "你贴着上回留下的爪痕绕过石坡。岩獾还在崖上晒背，脚下已响起回水声。";

export type SpringEntry = `enter:${QiRoute}` | `enter:brook:${QiRoute}`;
export function entryRoute(s: State, action: string) {
  if (action === 'enter:ledge') return s.qiJourney.vaultTrail?.route;
  const route = action.slice(action.startsWith('enter:brook:') ? 'enter:brook:'.length : 'enter:'.length);
  if (route === 'medicine' || route === 'array' || route === 'sword') return route;
}
