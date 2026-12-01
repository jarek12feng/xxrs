import type { State } from '../world';
import { commitments } from './view';

/** A plan for this retreat, based on known commitments and existing route quotations. */
export function commitmentRetreatLimit(s: State, reserveMonths: number) {
  if (![1, 3, 6].includes(reserveMonths)) throw new RangeError('Invalid preparation reserve');
  const dated = commitments(s).filter(c => c.deadline !== null);
  const unknown = dated.filter(c => c.travelMonths === null);
  const candidates = dated.filter(c => c.travelMonths !== null).map(c => ({
    commitment: c,
    // The event's last allowed start must still be available after travel and preparation.
    month: c.deadline! - c.travelMonths! - reserveMonths - (c.window ? 1 : 0),
  })).sort((a, b) => a.month - b.month || a.commitment.id.localeCompare(b.commitment.id, 'en'));
  const next = candidates[0] ?? null;
  const missedWindow = next?.commitment.window &&
    s.month + next.commitment.travelMonths! >= next.commitment.deadline!;
  const tide = next?.commitment.window?.kind === 'tide';
  return {
    count: dated.length,
    months: unknown.length ? 0 : next ? Math.max(0, next.month - s.month) : undefined,
    next,
    warning: unknown.length
      ? `${unknown.map(c => c.title).join('、')}的完整路程尚不明确，请先核对去路，或取消本次提前出关安排。`
      : next && missedWindow
        ? `按当前航程已赶不上${next.commitment.title}。可取消本次提前出关安排，${tide ? '候下次潮讯' : '候下届会讯'}。`
        : next && next.month <= s.month
          ? `${next.commitment.title}已到预留的出关时间。请先整备${tide ? '探潮' : '赴会'}；若仍要修行，可取消本次提前出关安排。`
          : '',
  };
}
