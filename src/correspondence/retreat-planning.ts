import type { State } from '../world';
import { commitments, lastDepartureMonth } from './view';

/** A plan for this retreat, based on known commitments and existing route quotations. */
export function commitmentRetreatLimit(s: State, reserveMonths: number) {
  if (![1, 3, 6].includes(reserveMonths)) throw new RangeError('Invalid preparation reserve');
  const dated = commitments(s).filter(c => c.deadline !== null);
  const unknown = dated.filter(c => c.travelMonths === null);
  const candidates = dated.flatMap(c => {
    const last = lastDepartureMonth(c);
    return last === null ? [] : [{ commitment: c, month: last - reserveMonths }];
  }).sort((a, b) => a.month - b.month || a.commitment.id.localeCompare(b.commitment.id, 'en'));
  const next = candidates[0] ?? null;
  const missedWindow = next && s.month > next.month + reserveMonths;
  const stone = next?.commitment.id === 'stone:ask';
  const meeting = next?.commitment.id.startsWith('su-agenda:');
  const tide = meeting || next?.commitment.window?.kind === 'tide';
  return {
    count: dated.length,
    months: unknown.length ? 0 : next ? Math.max(0, next.month - s.month) : undefined,
    next,
    warning: unknown.length
      ? `${unknown.map(c => c.title).join('、')}的完整路程尚不明确，请先核对去路，或取消本次提前出关安排。`
      : next && missedWindow
        ? meeting
          ? '按当前航程已赶不上与苏婉宁会合，她会独自勘测近壁。可取消这次提前出关的安排。'
          : `按当前路程已赶不上${next.commitment.title}。可取消本次提前出关安排，${tide ? '候下次潮讯' : '候下届会讯'}。`
        : next && next.month <= s.month
          ? `${next.commitment.title}已到预留的出关时间。请先整备${stone ? '取石' : tide ? '探潮' : '赴会'}；若仍要修行，可取消本次提前出关安排。`
          : '',
  };
}
