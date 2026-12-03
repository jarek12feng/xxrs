import { withoutChronicle } from './legacy-world';
import { expect, it } from 'vitest';
import { innerFeedbackCheckpoint } from '../docs/late-inner-feedback-20261118/checkpoint';
import { lateFailureCheckpoint } from '../docs/remaining-task-failures-20261118/late-checkpoint';
import { dispatch, migrateSave, validState, type State } from '../src/core';
import { lizhaoOptions } from '../src/lizhao/view';
import { lizhaoSetbackFeedback } from '../src/lizhao/setback-feedback';

function returned(cause: 'timeout' | 'poison' | 'withdrawInner') {
  let s = cause === 'poison' ? lateFailureCheckpoint() : innerFeedbackCheckpoint();
  s = dispatch(s, { type: 'lizhao', action: { kind: 'fight' }, id: 'open' });
  if (cause === 'withdrawInner') return dispatch(s, { type: 'lizhao', action: { kind: 'withdraw' }, id: 'return' });
  for (let turn = 0; turn < 18 && s.lizhao.duel; turn++)
    s = dispatch(s, { type: 'lizhao', action: { kind: 'move', move: cause === 'timeout' ? 'discern' : 'guard' }, id: 'turn-' + turn });
  return s;
}

function previousVersion(state: State) {
  const old = structuredClone(state);
  delete old.lizhao.harborReturn;
  return { ...withoutChronicle(old), version: 67 };
}

it.each(['timeout', 'poison', 'withdrawInner'] as const)('%s comes from settlement and survives rewritten or expired logs', cause => {
  const s = returned(cause);
  expect(s.lizhao.harborReturn).toBe(cause);
  const old = previousVersion(s);
  const migrated = migrateSave(old);
  expect(migrated).toEqual(withoutChronicle(s));
  expect(old.lizhao.harborReturn).toBeUndefined();
  const feedback = lizhaoSetbackFeedback(s);
  s.log = [];
  s.lizhao.last = '港边有人候着。';
  expect(lizhaoSetbackFeedback(migrateSave(s))).toEqual(feedback);
  expect(feedback?.speech.join()).not.toMatch(/伤势|灵草|灵石|三月|战利品/);
  if (!s.lizhao.recovery) return;
  expect(lizhaoOptions(s).find(row => row.action.kind === 'recover')?.label).toContain(cause === 'timeout' ? '复养' : '排毒');
  const healed = dispatch(s, { type: 'lizhao', action: { kind: 'recover' }, id: 'heal' });
  expect(healed.lizhao.last).toContain(cause === 'timeout' ? '耗损已修复' : '调息排毒');
  expect(healed.lizhao.harborReturn).toBe(cause);
  expect(healed.herbs).toBe(s.herbs - 2);
  expect(healed.month).toBe(s.month + 3);
  const retry = dispatch(healed, { type: 'lizhao', action: { kind: 'enter' }, id: 'retry' });
  expect(retry.lizhao.harborReturn).toBeUndefined();
});

it('old generic loss needs corroborating exchanges; missing evidence never supplies a diagnosis', () => {
  const old = previousVersion(returned('timeout'));
  old.log[0]!.text = '你循退路回港，伤势 +2，需排出残毒。';
  expect(migrateSave(old).lizhao.harborReturn).toBe('timeout');
  old.log.splice(1);
  const unknown = migrateSave(old);
  expect(unknown.lizhao.harborReturn).toBe('unknown');
  expect(lizhaoSetbackFeedback(unknown)?.detail).not.toMatch(/残毒|丹元耗损/);
  const recovered = dispatch(unknown, { type: 'lizhao', action: { kind: 'recover' }, id: 'legacy-recover' });
  expect(recovered.lizhao.recovery).toBe(false);
  expect(recovered.lizhao.last).not.toMatch(/残毒|丹元耗损/);
  old.log = [];
  old.lizhao.recovery = false;
  expect(migrateSave(old).lizhao.harborReturn).toBeUndefined();
});

it('rejects a v68 active recovery with a missing or contradictory cause and a v67 file carrying v68 facts', () => {
  const s = returned('poison');
  expect(validState({ ...s, version: 67 })).toBe(false);
  expect(() => migrateSave({ ...s, version: 67 })).toThrow();
  for (const harborReturn of [undefined, 'withdrawOuter', 'unsupported']) {
    expect(validState({ ...s, lizhao: { ...s.lizhao, harborReturn } })).toBe(false);
  }
});

it('an unresolved recovery remains treatable while revisiting the chamber or closing the pursuit', () => {
  const s = innerFeedbackCheckpoint('han');
  // Surviving the old Han timeout led back to this same harbor with recovery pending.
  const old = previousVersion(s);
  old.lizhao.recovery = true;
  old.log.unshift({ month: old.month, kind: 'major', text: '十八合未分胜负，你仍能自持，收势退回港口。' });
  old.log = old.log.slice(0, 180);  const pending = migrateSave(old);
  for (const kind of ['chamber', 'bypass'] as const) {
    const next = dispatch(pending, { type: 'lizhao', action: { kind }, id: kind });
    expect(next).not.toBe(pending);
    expect(next.lizhao.harborReturn).toBe('timeout');
    expect(validState(next)).toBe(true);
  }
});

it('withdrawal receipt wording does not turn a voluntary return into a loss', async () => {
  const { battleConclusion } = await import('../src/battle-conclusion');
  const before = dispatch(innerFeedbackCheckpoint(), { type: 'lizhao', action: { kind: 'fight' }, id: 'begin' });
  const intent = { type: 'lizhao', action: { kind: 'withdraw' }, id: 'withdraw' } as const;
  const after = dispatch(before, intent);
  after.lizhao.last = '这次撤回避免了败退。';
  expect(battleConclusion(before, after, intent)?.tone).toBe('neutral');
});
