import type { State } from "../world";

export const chaseMonths = 3;

// The previous duel is the only durable proof that the bottle was actually
// fought over. Leaving the coffer, dropping it or retreating is not a defeat.
export function chaseDeadline(s: State) {
  const v = s.qiJourney.volume!;
  const f = v.flags;
  if (
    s.realm ||
    v.foe !== "race" ||
    !v.turn ||
    (v.hp && v.turn < 10) ||
    f.late ||
    !f.gem ||
    !f.tome ||
    !f.lost ||
    f.dropped ||
    f.yanDead ||
    f.key ||
    !v.economy.swallow
  )
    return;
  const last = v.economy.swallow - chaseMonths - 1;
  if (s.month <= last) return last;
}

export function chasingYan(s: State) {
  const v = s.qiJourney.volume!;
  return (
    v.foe === "race" &&
    v.flags.late &&
    v.flags.tome &&
    v.flags.lost &&
    s.qiJourney.gates === 2
  );
}
