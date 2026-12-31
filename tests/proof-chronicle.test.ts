import { expect, it } from 'vitest';
import { createGame, dispatch, migrateSave, validState, type Intent, type State } from '../src/core';
import { foundationStep } from '../tools/foundation-playthrough';
import { awayMonths, hasFact } from '../src/proof-chronicle/rules';
import { deliverChronicleEchoes, marketEcho } from '../src/proof-chronicle/settlement';

let serial = 0;
function send(s: State, intent: Intent) {
  const next = dispatch(s, { ...intent, id: `proof-test-${++serial}-${intent.type}` });
  expect(next, JSON.stringify(intent)).not.toBe(s);
  expect(validState(next)).toBe(true);
  return next;
}

it('贯通小周天记药囊，返乡须实际停修三月，突破后新信延迟至下一传讯点', () => {
  let s = createGame('青檀', 'wood', 42, 'insightful');
  for (let i = 0; i < 400; i++) {
    const step = foundationStep(s);
    if (step.type === 'proofChronicle') break;
    s = send(s, step);
  }
  expect(s.qi).toBe(360);
  expect(hasFact(s, 'pouch')).toBe(true);
  expect(s.proofChronicle!.entries.filter(entry => entry.fact === 'pouch')).toHaveLength(1);
  expect(dispatch(s, { type: 'break', pill: true, id: 'skip-home' })).toBe(s);
  s = send(s, { type: 'ascension', action: 'start' });
  for (let i = 0; i < 3; i++) s = send(s, { type: 'ascension', action: 'press' });
  const away = send(s, { type: 'proofChronicle', action: { kind: 'home', choice: 'returnHome' } });
  expect(awayMonths(away)).toBe(3);
  expect(dispatch(away, { type: 'advance', activity: 'cultivate', months: 1, id: 'skip-wait' })).toBe(away);
  expect(dispatch(away, { type: 'ascension', action: 'commit', id: 'skip-return' })).toBe(away);
  const wait = { type: 'proofChronicle', action: { kind: 'waitHome' } } as const;
  const home = send(migrateSave(away), wait);
  expect(home.month - away.month).toBe(3);
  expect(home.age - away.age).toBe(3);
  expect(home.qi).toBe(away.qi);
  expect(home.pills).toBe(away.pills);
  expect(home.seed).toBe(away.seed);
  expect(home.ascension).toEqual(away.ascension);

  // Deterministic successful resolving seed from the same ready state.
  let success: State | undefined;
  for (let seed = 42; seed < 250000; seed += 1003) {
    const ready = { ...home, seed };
    const next = dispatch(ready, { type: 'ascension', action: 'commit', id: 'proof-break' });
    if (next.realm === 1) { success = next; break; }
  }
  expect(success).toBeDefined();
  expect(hasFact(success!, 'foundation')).toBe(true);
  expect(success!.correspondence.letters.some(letter => letter.id === 'proof:foundation')).toBe(false);
  const mail = structuredClone(success!);
  mail.month += 3;
  deliverChronicleEchoes(mail);
  deliverChronicleEchoes(mail);
  expect(mail.correspondence.letters.filter(letter => letter.id === 'proof:foundation')).toHaveLength(1);
  expect(marketEcho(mail)).toContain('听松山');
});
