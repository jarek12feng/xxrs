import type { State } from "../world";
import { rivalFate } from "../conclave/old-debt/fate";
import {
  courierMonths,
  eligible,
  ended,
  married,
  properCause,
  routeFor,
} from "./record";

export function settleTies(before: State, s: State) {
  if (s.life !== before.life || !eligible(s)) return;
  if (
    s.status === "alive" &&
    s.realm === 2 &&
    ended(s) &&
    !s.conclave.rival &&
    !s.conclave.depth &&
    !s.nascentSoul.thunder.discovered &&
    !s.ties?.voyage &&
    (before.realm < 2 || !ended(before))
  ) {
    (s.ties ??= {}).voyage = { start: s.month };
  }
  const v = s.ties?.voyage;
  if (v && (!v.route || s.high?.marks.includes("suHe")) && s.month >= v.start + 3) v.route = routeFor(s, v);
  if (s.nascentSoul.trialWon && s.ties?.focus === "listen") {
    delete s.ties.focus;
    if (!Object.keys(s.ties).length) delete s.ties;
  }
  if (!married(s)) return;
  if (before.realm === 2 && s.realm === 3) {
    const fate = rivalFate(s),
      cause = properCause(s) ?? (fate && "storm" in fate ? "storm" : undefined);
    if (cause) s.ties!.loss = { at: s.month, cause };
  }
  const loss = s.ties?.loss;
  if (loss && loss.heard === undefined && s.month >= loss.at + courierMonths)
    loss.heard = loss.at + courierMonths;
}
