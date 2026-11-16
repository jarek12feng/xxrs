import type { State } from '../core';
/** Returning to known inland roads is independent of the current cultivation chapter. */
export function inlandViewAvailable(s: State) {
  return s.realm === 1 || s.realm >= 2 && (s.realm < 3 || s.nascentSoul.ability === 'done') && s.outerSea.location === 'home' && s.conclave.location === 'away' &&
    s.lizhao.location === 'away' && s.goldenCore.expedition === 'idle';
}
