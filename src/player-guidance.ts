import type { State } from './world';
import { foundationPassages, hasFoundationRecipe, soloVaultHint } from './foundation';
import { winterPact } from './winter-pact';
import { medicineRequest } from './road';

// Keep the first visit (Lu Chi's appointment) separate from the later inner vault.
export function appointmentNote(s: State): string {
  if (s.realm || s.status !== 'alive' || s.pending || s.story.stage !== 'waiting') return '';
  const remaining = s.story.deadline - s.month;
  if (remaining <= 0) return '';
  if (remaining > 12) {
    if (!s.memories.letter && s.month < 12) return `再过 ${12 - s.month} 个月，陆迟邀你煮茶。`;
    if (!s.memories.visit && s.month < 24) return `再过 ${24 - s.month} 个月，陆迟会来访。`;
  }
  const date = `第${s.story.deadline}月赴陆迟之约，尚余${remaining}月。`;
  if (s.qi < 180) return date + `破阵需修为180，还差 ${180 - s.qi}。`;
  const choices = foundationPassages(s).filter(o => !o.disabled);
  const pact = winterPact(s)?.route;
  const method = choices.find(o => o.id === pact) ??
    choices.find(o => o.id === 'sense' || o.id === 'decipher') ?? choices[0];
  return date + (method
    ? `破阵可用「${method.label}」。`
    : '修为已足，尚缺破阵手段。可回洞府凝神至神识 8。');
}

export function guidanceNotes(s: State): string[] {
  if (s.realm || s.status !== 'alive' || s.pending || s.adventure.step !== 'done') return [];
  const notes: string[] = [];
  const road = s.adventure.road;
  if (s.journey.learning.book && !road.map) {
    if (road.commission) notes.push(medicineRequest(s).goal);
    else if (road.met) notes.push('郁青愿用图角换一包伤药。');
    else if (road.thanked) notes.push('带上缺角航图，去坊市找郁青。');
    else notes.push('药工正在补篓，可以找他问路。');
  }
  const appointment = appointmentNote(s);
  if (appointment) notes.push(appointment);
  if (s.story.choice === 'missed' && !hasFoundationRecipe(s)) notes.push(soloVaultHint);
  return notes;
}

export const movePurpose: Record<string, string> = {
  guard: '收势护身，为下一合反击蓄势。',
  strike: '抢攻破绽，护身较弱。',
  discern: '辨认虚实，为后续应对探路。',
};
