import { validVows, type ShadowVow } from "./shadow-goal";
import { masters, isMaster, type Master } from "./masters";
import type { State } from "../world";
import type { Sign } from "../combat";

export const shadowSigns = { raider: "edge", badger: "root", python: "rain" } as const satisfies Record<
  string,
  Sign
>;
export type EarlyShadow = keyof typeof shadowSigns;
export type Shadow = EarlyShadow | Master;
export const earlyShadows = Object.keys(shadowSigns) as EarlyShadow[];
export const shadows = [...earlyShadows, ...(Object.keys(masters) as Master[])];
export type ShadowRecord = Partial<Record<Shadow, { first?: number; best?: number; vows?: ShadowVow[] }>>;
export function rememberWin(s: State, foe: EarlyShadow, turns: number) {
  const record = (s.qiJourney.shadows ??= {});
  record[foe] ??= { first: turns };
}
export function hasFaced(s: State, foe: Shadow) {
  if (isMaster(foe)) return s.realm >= masters[foe].realm;
  const q = s.qiJourney;
  if (foe === "raider") return s.expedition?.cleared > 0;
  return q.gates > 0 || q.essence || (foe === "badger" && q.vigor > 0);
}
export function validShadows(s: State) {
  const records = s.qiJourney.shadows;
  if (!records || typeof records !== "object" || Array.isArray(records) || !Object.keys(records).length)
    return false;
  return Object.keys(records).every((key) => {
    const foe = key as Shadow;
    const r = records[foe];
    if (
      (!isMaster(foe) && !Object.hasOwn(shadowSigns, foe)) ||
      !r ||
      typeof r !== "object" ||
      Array.isArray(r) ||
      !Object.keys(r).length ||
      !hasFaced(s, foe)
    )
      return false;
    return Object.entries(r).every(([k, n]) =>
      k === "vows"
        ? isMaster(foe) && !!r.best && validVows(n as ShadowVow[], foe, s.month)
        : typeof n === "number" &&
          ((k === "first" && !isMaster(foe)) || k === "best") &&
          Number.isSafeInteger(n) &&
          n >= 1 &&
          n <= (k === "first" ? (foe === "raider" ? 12 : 16) : 10),
    );
  });
}
