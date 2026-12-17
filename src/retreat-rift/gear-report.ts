import { combatArts } from "../combat";
import { gearImpact, type GearImpact } from "../feedback/gear-impact";
import type { State } from "../world";
import { replay, stroke, type Run, type Stroke } from "./encounter";

export function strokeImpact(s: State, before: Run, after: Run, prior?: GearImpact) {
  if (!after.exchange) return prior;
  const move = after.art ? combatArts[after.art].move : (after.previous as Stroke);
  return gearImpact(
    s,
    after.exchange,
    after.art,
    (state, basic) => stroke(state, before, basic ? move : (after.opener ?? after.art ?? move))?.exchange,
    prior,
  );
}

// Only on exit. Include previous layers and turns played before a reload, but never the new prize.
export function riftImpact(s: State, before: Run, last?: Run) {
  let gear: GearImpact | undefined;
  const r = s.rift;
  if (r?.phase === "active") {
    replay(s, r.realm, r.seed, r.path, r.initial, (a, b) => {
      gear = strokeImpact(s, a, b, gear);
    });
  }
  return last ? strokeImpact(s, before, last, gear) : gear;
}
