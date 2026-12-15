import type { State } from "../world";
import {
  courierMonths,
  eligible,
  ended,
  former,
  married,
  unbound,
  routeFor,
  properCause,
} from "./record";
import { rivalFate } from "../conclave/old-debt/fate";

function exact(o: unknown, keys: string[]) {
  return (
    !!o &&
    typeof o === "object" &&
    !Array.isArray(o) &&
    Object.keys(o).every(
      (k) =>
        keys.includes(k) &&
        Object.getOwnPropertyDescriptor(o, k)?.value !== undefined,
    )
  );
}
export function validTies(s: State) {
  if (!Object.hasOwn(s, "ties")) return true;
  const t = s.ties;
  if (
    !t ||
    !exact(t, ["choice", "decided", "focus", "voyage", "clash", "loss"]) ||
    !Object.keys(t).length ||
    !eligible(s)
  )
    return false;
  const date = (x: number) =>
    Number.isSafeInteger(x) &&
    x >= (s.foundationJourney.departedAt ?? 0) &&
    x <= s.month;
  if ((t.choice !== undefined) !== (t.decided !== undefined)) return false;
  if (t.choice !== undefined) {
    if (
      !["wait", "apart", "release"].includes(t.choice) ||
      !date(t.decided!) ||
      s.social.answers.pledge !== "yes" ||
      s.social.bonded === former(s)
    )
      return false;
    if (
      (former(s) || unbound(s)) &&
      (s.foundationJourney.bond !== "none" ||
        s.nascentSoul.covenant.meeting !== "none" ||
        !["none", "solitary", "deferred"].includes(s.nascentSoul.ceremony))
    )
      return false;
  }
  if (
    t.focus !== undefined &&
    (!ended(s) || !["listen", "learned"].includes(t.focus))
  )
    return false;
  const v = t.voyage;
  if (v !== undefined) {
    if (
      !exact(v, ["start", "gift", "route"]) ||
      !ended(s) ||
      s.realm < 2 ||
      !date(v.start) ||
      v.start < (t.decided ?? 0)
    )
      return false;
    if (v.gift !== undefined && v.gift !== "sendMap" && v.gift !== "sendBoat")
      return false;
    if (v.route !== (s.month >= v.start + 3 ? routeFor(s, v) : undefined))
      return false;
  }
  if (
    t.clash !== undefined &&
    (!married(s) ||
      s.conclave.rival?.answer !== "refuse" ||
      !["challenge", "defend", "mercy", "betray"].includes(t.clash))
  )
    return false;
  const l = t.loss,
    fate = married(s) && s.realm === 3 ? rivalFate(s) : undefined;
  const cause = fate
    ? (properCause(s) ?? ("storm" in fate ? "storm" : undefined))
    : undefined;
  if (l === undefined) return !cause;
  if (
    !cause ||
    !exact(l, ["at", "cause", "heard", "proof", "deed"]) ||
    l.cause !== cause ||
    !date(l.at) ||
    l.at < v!.start + 3
  )
    return false;
  if (l.heard === undefined)
    return s.month < l.at + courierMonths && !l.proof && !l.deed;
  if (!date(l.heard) || l.heard < l.at || l.heard > l.at + courierMonths)
    return false;
  if (l.proof === undefined) return l.deed === undefined;
  return (
    (l.proof === "record" || l.proof === "testify") &&
    (l.deed === undefined ||
      l.deed === "returnSeal" ||
      (l.deed === "escort" && cause !== "betray"))
  );
}
