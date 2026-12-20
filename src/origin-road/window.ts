import type { State } from "../world";
import { spiritReadiness } from "../spirit/profile";

/** Only the last day to depart matters. The journey itself takes one month. */
export interface OriginRoad {
  at: number;
  outcome?: "root" | "chase" | "cash";
  decided?: number;
}

export const originDeadline = (road: OriginRoad) => road.at + 18 * 12;
export function roadTarget(s: State) {
  const practice = s.path === "wood" ? "medicine" : "wander";
  return s.aptitude === "perceptive" && spiritReadiness(s).effectiveSense >= 10 &&
    s.qiJourney.preparations.every(gate => gate[practice] === 3) ? 300 : 320;
}
export function originWindow(s: State) {
  const road = s.qiJourney.originRoad;
  if (!road || s.realm !== 0 || s.status !== "alive" || road.outcome || s.month > originDeadline(road))
    return null;
  return {
    title: s.path === "wood" ? "药谷移根之约" : "断峡护渡之约",
    deadline: originDeadline(road),
    target: roadTarget(s),
  };
}

export function validOriginRoad(s: State, version: number) {
  if (!Object.hasOwn(s.qiJourney ?? {}, "originRoad")) return true;
  const r = s.qiJourney.originRoad;
  if (version < 122 || !r || typeof r !== "object" || Array.isArray(r) ||
      s.qiJourney.gates !== 2 || !Number.isSafeInteger(r.at) || r.at < 0 || r.at > s.month ||
      !Number.isSafeInteger(originDeadline(r))) return false;
  if (Object.keys(r).length === 1) return Object.hasOwn(r, "at");
  return Object.keys(r).length === 3 && r.decided !== undefined && Number.isSafeInteger(r.decided) &&
    r.decided >= r.at && r.decided <= originDeadline(r) &&
    (r.outcome === "cash" ? r.decided <= s.month :
      r.outcome === (s.path === "wood" ? "root" : "chase") && r.decided < s.month);
}
