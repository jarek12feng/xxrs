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
