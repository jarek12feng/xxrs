import type { State } from '../src/core';

/** Use a current playthrough as a fixture without the v93 events and resulting mail. */
export function withoutWorldDispatch<S extends Partial<State>>(s: S): S {
  const { worldDispatch: _, suAgenda: __, ...old } = s;
  if (old.correspondence) {
    old.correspondence = { letters: old.correspondence.letters.filter(letter => !letter.id.startsWith('su-agenda:')) };
  }
  return old as S;
}

/** Snapshot the fields available before v88 when building historical layouts from current playthroughs. */
export function withoutChronicle<S extends Partial<State>>(s: S): S {
  const { proofChronicle: _, ...old } = withoutWorldDispatch(s);
  if (old.correspondence) {
    old.correspondence = { letters: old.correspondence.letters.filter(letter => !letter.id.startsWith('proof:')) };
  }
  return old as S;
}
