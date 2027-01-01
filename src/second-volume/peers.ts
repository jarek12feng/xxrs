import { volumePeiStage } from "../arena/pei-path";
import type { State } from "../world";

export function peiHere(s: State) {
  const { economy: e, flags: o } = s.qiJourney.volume!;
  if (o.studyAway || e.north !== "pei" || !e.ready || !o.paid) return false;
  return volumePeiStage(s) === "foundation";
}

export function yanHere(s: State) {
  const { economy: e, flags: o } = s.qiJourney.volume!;
  const foundation = e.swallow + 12;
  // No birth date is recorded. A cultivator who advanced before the qi
  // limit has at least another century. After that, don't infer presence.
  return (
    !o.yanDead &&
    !!e.swallow &&
    s.month >= foundation &&
    s.month < foundation + 100 * 12
  );
}
