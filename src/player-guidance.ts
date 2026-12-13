import type { State } from './world';
import { medicineRequest } from './road';

/** Known commitments and routes, independent of the currently selected growth task. */
export function guidanceNotes(s: State): string[] {
  if (s.realm || s.status !== 'alive' || s.pending || s.adventure.step !== 'done') return [];
  const notes: string[] = [];
  if (s.story.stage === 'waiting' && s.month < s.story.deadline)
    notes.push(`青石遗府之约：第${s.story.deadline}月，尚余${s.story.deadline - s.month}月；入府需修为180与一种破阵手段。当前修为${s.qi}。`);
  if (s.story.choice === 'missed' && !s.crafted)
    notes.push('旧约已过，仍可在洞府丹炉处独自重返青石遗府。');
  const road = s.adventure.road;
  if (s.journey.learning.book && !road.map) {
    if (road.commission) notes.push(medicineRequest(s).goal);
    else if (road.met) notes.push('郁青愿用图角换一包伤药。');
    else if (road.thanked) notes.push('带上缺角航图，去坊市找郁青。');
    else notes.push('药工正在补篓，可以找他问路。');
  }
  return notes;
}

export const movePurpose: Record<string, string> = {
  guard: '收势护身，为下一合反击蓄势。',
  strike: '抢攻破绽，护身较弱。',
  discern: '辨认虚实，为后续应对探路。',
};
