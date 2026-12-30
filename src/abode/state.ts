import {bench,oldSchool} from "../household/record";
import type { State } from "../world";
export const facilities = {
  array: "聚灵阵",
  garden: "灵药园",
  forge: "地火炉",
  pool: "养剑池",
  stars: "观星台",
  ward: "护山阵",
  study: "悟道石室",
  cavern: "洞天阵眼",
} as const;
export type Facility = keyof typeof facilities;
export const uses = {
  rest: "收息",
  crop: "育药",
  sell: "分租",
  train: "行功",
  crystal: "凝晶",
  sword: "养剑",
  star: "观星",
} as const;
export type Use = keyof typeof uses;
export type Abode = {
  heard?: true;
  surveyed?: true;
  firstFire?: "saber" | "mine";
  built: Facility[];
  mode: Use;
  since: number;
  fruit: number;
  charge: number;
  harvested: boolean;
  lease: number;
  entrusted: "none" | "school" | "student" | "partner";
};
export function freshAbode(s: State): Abode {
  return {
    built: [],
    mode: "rest",
    since: s.month,
    fruit: 0,
    charge: 0,
    harvested: false,
    lease: 0,
    entrusted: "none",
  };
}
export function abode(s: State) {
  return (s.abode ??= freshAbode(s));
}
export const built = (s: State, k: Facility) =>
  s.abode?.built.includes(k) ?? false;
export function build(s: State, k: Facility) {
  if (!built(s, k)) abode(s).built.push(k);
}
export function validAbode(s: State, version: number) {
  if (!Object.hasOwn(s, "abode")) return true;
  const a = s.abode;
  if (
    !a ||
    version < 178 ||
    !s.qiJourney.volume ||
    !Array.isArray(a.built) ||
    a.built.some((k) => !Object.hasOwn(facilities, k)) ||
    a.built.length !== new Set(a.built).size ||
    !Object.hasOwn(uses, a.mode) ||
    typeof a.harvested !== "boolean" ||
    !["none", "school", "student", "partner"].includes(a.entrusted)
  )
    return false;
  if (
    ![a.since, a.fruit, a.charge, a.lease].every(
      (n) => Number.isSafeInteger(n) && n >= 0,
    ) ||
    a.since > s.month ||
    a.fruit > 3 ||
    a.charge > 1 ||
    a.lease > s.month + 60
  )
    return false;
  if (
    ((a.fruit || a.mode === "crop") && !built(s, "garden")) ||
    (a.mode === "train" && !built(s, "array")) ||
    (a.mode === "sword" && !built(s, "pool")) ||
    (a.mode === "star" && !built(s, "stars"))
  )
    return false;
  if (
    (a.mode === "sell" ||
      a.mode === "crystal" ||
      a.lease ||
      a.harvested ||
      built(s, "cavern") ||
      a.entrusted !== "none") &&
    s.realm < 3
  )
    return false;
  if (
    (a.mode === "crystal" && a.harvested) ||
    (a.lease && a.mode !== "sell") ||
    (a.charge && !["star", "sword"].includes(a.mode))
  )
    return false;
  if (
    !s.high &&
    (!s.second || a.built.length !== 1 || !s.estate?.deeds.includes("seeded"))
  )
    return false;
  if (s.estate?.deeds.includes("seeded")) {
    // The retained workshop is the first permanent installation. Older saves
    // used the active art as an invariant. Keep their original validity check.
    const origin = oldSchool(s);
    if (!origin || a.built[0] !== bench[origin]) return false;
    if (version < 189 && !a.built.includes(bench[s.journey.main as keyof typeof bench])) return false;
  }
  if (
    (a.harvested && !s.estate?.deeds.includes("heart")) ||
    (a.mode === "sell" && a.lease !== a.since + 60) ||
    (built(s, "cavern") && (!built(s, "array") || !s.estate))
  )
    return false;
  if (
    a.entrusted !== "none" &&
    (!a.built.length ||
      !s.high ||
      (a.entrusted === "student" && !s.high.lives?.student) ||
      (a.entrusted === "partner" && s.high.bond === "none"))
  )
    return false;
  const optional = (["heard", "surveyed"] as const).filter((k) =>
    Object.hasOwn(a, k),
  );
  if (
    optional.length &&
    (version < 185 ||
      !a.built.length ||
      !s.high ||
      optional.some((k) => a[k] !== true) ||
      (a.heard && s.high.power < 599 && s.realm < 3) ||
      (a.surveyed && s.high.bond !== "su"))
  )
    return false;
  const fire = Object.hasOwn(a, "firstFire");
  if (
    fire &&
    (version < 185 ||
      (a.firstFire !== "saber" && a.firstFire !== "mine") ||
      s.high?.bond !== "qin" ||
      !s.estate?.history?.vessel ||
      !s.high.marks?.includes?.("stoveHome") ||
      !built(s, "forge"))
  )
    return false;
  return (
    Object.keys(a).length ===
    Object.keys(freshAbode(s)).length + optional.length + Number(fire)
  );
}
