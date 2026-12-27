import { expect, it } from 'vitest';
import { legacyView } from '../src/nascent-journey/ending-legacy';
import { endingScene } from '../src/nascent-journey/ending-scene';
import { restoreOldForecast } from './legacy-knock';
import { SAVE_VERSION } from '../src/save-version';
import { createGame, dispatch, migrateSave, validState, type Intent, type State } from '../src/core';
import { foundationStep } from '../tools/foundation-playthrough';
import { journeyCheckpoint, journeyPlayer } from '../tools/foundation-journey-checkpoint';
import { createCultivator } from '../tools/cultivator-fixture';
import { awayMonths, chronicleView, hasFact } from '../src/proof-chronicle/rules';
import { proofGate } from '../src/proof-chronicle/reflection';
import { deliverChronicleEchoes, marketEcho } from '../src/proof-chronicle/settlement';
import { nascentJourneyQuote, type NascentJourneyMove } from '../src/nascent-journey/rules';
import lamp from '../docs/nascent-completion-20261120/normal-lamp-complete.json';

it.each(["longLife","summit","unbound","devotion","inquiry"] as const)("筑基道誓 %s 可选一次，不追罚旧事",choice=>{
  const player=journeyPlayer(journeyCheckpoint());
  const before=player.state;
  player.send({type:"proofChronicle",action:{kind:"vow",choice}});
  const s=player.state;
  expect(hasFact(s,choice)).toBe(true);
  expect([s.injury,s.month,s.stones]).toEqual([before.injury,before.month,before.stones]);
  expect(migrateSave(JSON.parse(JSON.stringify(s)))).toEqual(s);
  expect(()=>migrateSave({...s,version:156})).toThrow();
  expect(dispatch(s,{type:"proofChronicle",action:{kind:"vow",choice:"keeping"},id:"second-vow"})).toBe(s);
});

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

it('v87 archives preserve their existing choices and reject v88-only data', () => {
  const v87 = { ...createCultivator('旧旅人', 'wood'), version: 87 };
  const migrated = migrateSave(v87);
  expect(migrated.version).toBe(SAVE_VERSION);
  expect(migrated.proofChronicle).toBeUndefined();
  expect(() => migrateSave({ ...v87, proofChronicle: { entries: [{ fact: 'pouch', month: 0, realm: 0 }] } })).toThrow();
});

function gateCheckpoint() {
  const s = go(migrateSave(lamp), 'returnHome', 'visitFerry', 'visitGate');
  // The original lamp playthrough predates the folio. Add witnessed facts for this gate branch fixture.
  s.proofChronicle = { entries: [
    { fact: 'leaveHome', month: 100, realm: 0 },
    { fact: 'witness', month: 200, realm: 1 },
    { fact: 'ferryOpen', month: 220, realm: 1 },
  ] };
  return s;
}
function go(s: State, ...moves: NascentJourneyMove[]) {
  return moves.reduce((state, kind) => send(state, { type: 'nascentJourney', action: { kind } }), s);
}

it.each([
  [['leaveHome', 'witness'], 'stay', 'leaveHome'],
  [['witness', 'ferryOpen'], 'teach', 'witness'],
  [[], 'ascend', undefined],
] as const)('天门按亲守和亲传的具体承诺落定 %s → %s', (kept, target, reason) => {
  let s = gateCheckpoint();
  expect(nascentJourneyQuote(s, 'startKnock').error).toContain('心象');
  const baseline = { month: s.month, age: s.age, seed: s.seed };
  for (let i = 0; i < 3; i++) {
    const fact = proofGate(s).next!.fact;
    s = migrateSave(send(s, { type: 'proofChronicle', action: { kind: 'reflect', keep: kept.some(x => x === fact), fact } }));
    expect(s.proofChronicle?.reflectionMode).toBe('intent');
  }
  expect(proofGate(s)).toMatchObject({ direction: target, reason: reason ? { fact: reason } : undefined });
  expect(s).toMatchObject(baseline);
  if (target === 'stay') s = go(s, 'leaveChronicle');
  else {
    const injury = s.injury;
    s = go(s, 'startKnock', 'splitSeam', 'guardRecall', 'anchorReverse');
    expect(s.injury).toBe(injury);
  }
  expect(s.nascentJourney.ending.outcome).toBe(target);
  expect(migrateSave(s)).toEqual(s);
  if (target === 'teach') {
    expect(legacyView(s).description).toContain('归索图');
    expect(endingScene(s).focus).not.toContain('未竟');
    expect(chronicleView(migrateSave(s)).find(entry => entry.fact === 'teach')?.detail).toContain('门背的刻线');
    let failed = gateCheckpoint();
    for (const fact of ['leaveHome', 'witness', 'ferryOpen'] as const) {
      failed = send(failed, { type: 'proofChronicle', action: { kind: 'reflect', fact, keep: fact === 'witness' } });
    }
    failed = go(failed, 'startKnock', 'splitRush', 'abandonTrace', 'guardRecall', 'abandonTrace', 'anchorGlare', 'abandonTrace');
    expect(failed.nascentJourney.ending.outcome).toBe('teach');
    expect(legacyView(failed).description).toContain('补法');
    expect(endingScene(failed).focus).toContain('未竟');
    expect(chronicleView(migrateSave(failed)).find(entry => entry.fact === 'teach')?.detail).toContain('哪一步还来得及退');
  }
  const forged = structuredClone(s);
  forged.proofChronicle!.reflections = target === 'stay'
    ? { leaveHome: false, witness: false, ferryOpen: false }
    : { leaveHome: true, witness: false, ferryOpen: false };
  expect(validState(forged)).toBe(false);
});

it('v88 已答心象续用原判定，回人界的叩门快照继续有效', () => {
  const s = gateCheckpoint();
  s.proofChronicle!.images = ['leaveHome', 'witness', 'ferryOpen'];
  s.proofChronicle!.reflections = { leaveHome: true };
  let old = migrateSave({ ...s, version: 88 });
  expect(proofGate(old).byIntent).toBe(false);
  for (const fact of ['witness', 'ferryOpen'] as const) {
    old = send(old, { type: 'proofChronicle', action: { kind: 'reflect', keep: false, fact } });
  }
  expect(proofGate(old).direction).toBe('teach');
  const crossed = go(old, 'startKnock');
  expect(crossed.nascentJourney.ending.snapshot?.returnToTeach).toBe(true);
  restoreOldForecast(crossed);
  const resumed = migrateSave({ ...crossed, version: 88 });
  expect(resumed).toEqual(crossed);
  expect(go(resumed, 'splitSeam', 'guardRecall', 'anchorReverse').nascentJourney.ending.outcome).toBe('teach');
});

it('已答心象拒绝跳页和改写，同一组旧物永远依原顺序', () => {
  const s = gateCheckpoint();
  expect(dispatch(s, { id: 'skip-page', type: 'proofChronicle', action: { kind: 'reflect', fact: 'witness', keep: true } })).toBe(s);
  const first = send(s, { type: 'proofChronicle', action: { kind: 'reflect', fact: 'leaveHome', keep: true } });
  const restored = migrateSave(JSON.parse(JSON.stringify(first)));
  expect(restored.proofChronicle?.images).toEqual(['leaveHome', 'witness', 'ferryOpen']);
  const reordered = structuredClone(restored);
  reordered.proofChronicle!.images = ['leaveHome', 'ferryOpen', 'witness'];
  expect(validState(reordered)).toBe(false);
  const skipped = structuredClone(restored);
  skipped.proofChronicle!.reflections = { leaveHome: true, ferryOpen: false };
  expect(validState(skipped)).toBe(false);
  expect(dispatch(restored, { id: 'revise-page', type: 'proofChronicle', action: { kind: 'reflect', fact: 'leaveHome', keep: false } })).toBe(restored);
  expect(() => migrateSave({ ...first, version: 88 })).toThrow();
});

it('护归的反噬随破禁实扣伤，延期来信与坊市听闻对应同一件事', () => {
  const player = journeyPlayer(journeyCheckpoint());
  player.send({ type: 'proofChronicle', action: { kind: 'vow', choice: 'shelter' } });
  player.act({ kind: 'travel', destination: 'ferry' });
  player.fight('well');
  player.act({ kind: 'inherit', technique: 'spring' });
  player.fight('exit');
  const before = player.state;
  player.act({ kind: 'ferryOutcome', outcome: 'break' });
  const after = player.state;
  expect(after.injury).toBe(Math.min(6, before.injury + 1));
  expect(after.foundationJourney.last).toContain('违誓反噬');
  expect(after.correspondence.letters.some(letter => letter.id === 'proof:ferrybreak')).toBe(false);
  expect(hasFact(after, 'ferryBreak')).toBe(true);
  expect(migrateSave(after)).toEqual(after);
  const waiting = send(after, { type: 'advance', activity: 'work', months: 3 });
  expect(waiting.correspondence.letters.find(letter => letter.id === 'proof:ferrybreak')?.body).toContain('半截铜线');
  expect(marketEcho(waiting)).toContain('无名渡');
});
