import { letterTrace } from './news';
import type { Intent, State } from '../../core';
import type { Letter } from '../../correspondence/state';
import { importantLetter } from '../../correspondence/digest';
import type { PlaybackFrame } from '../actor-action/playback';

export type RetreatLetter = Pick<Letter, "id" | "received" | "title" | "sender" | "expires">;

// One envelope on the sill. Favour an approaching deadline, then a turning point over a routine notice.
export function carryLetter(previous: RetreatLetter | undefined, next: RetreatLetter | undefined, month: number) {
  if (!next || next.received > month) return previous;
  if (!previous) return next;
  const due = (l: RetreatLetter) => l.expires && l.expires > month ? l.expires : Infinity;
  if (due(previous) === due(next)) {
    if (due(next) === Infinity && !!letterTrace(previous.id) !== !!letterTrace(next.id))
      return letterTrace(next.id) ? next : previous;
    return previous.received >= next.received ? previous : next;
  }
  return due(previous) < due(next) ? previous : next;
}

export function retreatLetter(arrived: Letter[], month: number) {
  let best: RetreatLetter | undefined;
  for (const letter of arrived) {
    if (letter.read || !importantLetter(letter)) continue;
    const { id, received, title, sender, expires } = letter;
    best = carryLetter(best, { id, received, title, sender, expires }, month);
  }
  return best;
}

export interface RetreatTimeline {
  letter?: RetreatLetter;
  startMonth: number;
  startAge: number;
  months: number;
  requestedMonths: number;
  gender: string | null;
  realm: number;
}
/** Only committed elapsed months are replayed. No simulation or saved state. */
export function retreatTimeline(before: State, after: State, intent: Intent): RetreatTimeline | undefined {
  const cultivating = intent.type === 'advance' && intent.activity === 'cultivate';
  const fortifying = intent.type === 'prepare' && intent.kind === 'retreat';
  const stabilizing = intent.type === 'nascentSoul' && intent.action.kind === 'emerge' &&
    !before.nascentSoul.emerged && after.nascentSoul.emerged;
  const months = after.month - before.month;
  if ((!cultivating && !fortifying && !stabilizing) || months <= 0) return;
  return {
    startMonth: before.month, startAge: before.age, months,
    requestedMonths: cultivating ? intent.months : stabilizing ? months : 6,
    gender: before.social.gender, realm: before.realm,
  };
}
export function retreatDuration(months: number): number {
  return months <= 6 ? 2000 : months <= 36 ? 4000 : 6000;
}
export function retreatFrames(months: number): PlaybackFrame<number>[] {
  const steps = Math.min(120, Math.max(12, months));
  return Array.from({ length: steps + 1 }, (_, index) => ({
    value: index / steps, durationMs: retreatDuration(months) / (steps + 1),
  }));
}
export function retreatMoment(timeline: RetreatTimeline, progress: number) {
  const elapsed = Math.min(timeline.months, Math.floor(timeline.months * Math.max(0, Math.min(1, progress))));
  const month = timeline.startMonth + elapsed;
  return { elapsed, month, age: timeline.startAge + elapsed, season: Math.floor((month % 12) / 3) };
}
export function retreatSpan(months: number): string {
  return `${months >= 12 ? `${Math.floor(months / 12)}年` : ''}${months % 12 || months === 0 ? `${months % 12}个月` : ''}`;
}
