import type { State } from '../src/core';

/** Historical snapshots cannot carry an invitation issued by v122. */
export function withoutOriginRoad<S extends Partial<State>>(s:S): S {
  if (s.lizhao?.lotus) {
    const {lotus: _, ...lizhao} = s.lizhao;
    s = {...s,lizhao};
  }
  if (s.outerSea?.duel || s.conclave?.duel || s.lizhao?.duel || s.nascentSoul?.thunder?.battle || s.nascentSoul?.trial) {
    s = structuredClone(s);
    for (const d of [s.outerSea?.duel,s.conclave?.duel,s.lizhao?.duel,s.nascentSoul?.thunder?.battle]) if (d) {delete d.flanks; delete d.flow; delete d.cadence;}
    if (s.nascentSoul?.trial) delete s.nascentSoul.trial.anchors;
  }
  if (s.goldenStory?.reunion?.returnKnot || s.goldenStory?.reunion?.given) {
    const { given, returnKnot, ...reunion } = s.goldenStory.reunion;
    s = { ...s, goldenStory: { ...s.goldenStory, reunion } };
  }
  if (s.rift?.phase === "active" && (s.rift.rules === 2 || s.rift.rules === 6 || s.rift.rules === 7 || s.rift.rules === 8 || s.rift.rules === 9 || s.rift.rules === 10 || s.rift.rules === 11 || s.rift.rules === 12)) {
    const { rules: _, ...rift } = s.rift;
    s = { ...s, rift };
  }
  if (s.fieldPractice) { s = {...s}; delete s.fieldPractice; }
  if (!s.qiJourney?.originRoad) return s;
  const {originRoad: _, ...qiJourney} = s.qiJourney;
  return {...s, qiJourney};
}

/** Historic saves predate the first-win and challenge records introduced in v116. */
export function withoutShadows<S extends Partial<State>>(s:S): S {
  s = withoutOriginRoad(s);
  if (!s.qiJourney?.shadows) return s;
  const {shadows: _, ...qiJourney} = s.qiJourney;
  return {...s, qiJourney};
}

/** Use a current playthrough as a fixture without the v93 events and resulting mail. */
export function withoutWorldDispatch<S extends Partial<State>>(s: S): S {
  const { worldDispatch: _, suAgenda: __, ...old } = withoutShadows(s);
  if (old.correspondence) {
    old.correspondence = { letters: old.correspondence.letters.filter(letter => !letter.id.startsWith('su-agenda:')) };
  }
  return old as S;
}

/** Snapshot the fields available before v88 when building historical layouts from current playthroughs. */
export function withoutChronicle<S extends Partial<State>>(s: S): S {
  const { proofChronicle: _, ...old } = withoutWorldDispatch(s);
  if (old.qiJourney?.highWater || old.qiJourney?.breathStone) {
    const { highWater: _work, breathStone: _stone, ...qiJourney } = old.qiJourney;
    old.qiJourney = qiJourney;
  }
  if (old.nascentJourney?.war) {
    const { war: _war, ...journey } = old.nascentJourney;
    old.nascentJourney = journey;
  }
  if (old.correspondence) {
    old.correspondence = { letters: old.correspondence.letters.filter(letter => !letter.id.startsWith('proof:') && !letter.id.startsWith('war:') && !letter.id.startsWith('flood:') && !letter.id.startsWith('stone:')) };
  }
  return old as S;
}
