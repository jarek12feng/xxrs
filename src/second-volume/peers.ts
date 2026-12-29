import { peiPath } from "../arena/pei-path";
import { qiEnd } from "../arena/peer-dates";
import type { State } from "../world";

export function peiHere(s: State) {
  const { economy: e, flags: o } = s.qiJourney.volume!;
  if (o.studyAway || e.north !== "pei" || !e.ready || !o.paid) return false;
  const path = peiPath(s);
  if (path) return path.stage === "foundation";
  // A closed sale is the only dated evidence on the northern slope route.
  return s.month >= e.ready + 12 && s.month < qiEnd + 100 * 12;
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
