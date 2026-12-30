import type { State } from "../../world";
import { firstRosterEnds } from "../../timeline/first-roster";

// Ordered windows, not monthly events. Skipped visits never turn into promises.
export const windows = [
  "feet",
  "bell",
  "shoot",
  "ford",
  "soil",
  "fourth",
  "margin",
  "seed",
  "banner",
  "test",
  "return",
  "pupil",
  "night",
  "pass",
  "last",
] as const;
export type Window = (typeof windows)[number];
export const names = {
  pei: "裴逐风",
  gong: "巩砚",
  xu: "许照岚",
  shao: "邵平",
  lin: "林穗",
  su: "苏婉宁",
  qin: "秦照晚",
  student: "沈砚舟",
  he: "贺崇",
  school: "青岳后学",
};
export type Visitor = keyof typeof names;
export const owners: Record<Window, readonly Visitor[]> = {
  feet: ["pei"],
  bell: ["gong"],
  shoot: ["xu"],
  ford: ["gong"],
  soil: ["xu"],
  fourth: ["pei"],
  margin: ["shao"],
  seed: ["lin"],
  banner: ["gong"],
  test: ["shao"],
  return: ["lin"],
  pupil: ["student", "school"],
  night: ["su", "qin", "he", "school"],
  pass: ["school"],
  last: ["school"],
};
export type Visit = { at: Window; who: Visitor; month: number; pick: 0 | 1 };
export function prior(s: State, at: Window) {
  return s.qiJourney.volume?.visits?.find((item) => item.at === at);
}
export function validVisits(s: State, version: number) {
  const b = s.qiJourney.volume!;
  if (!Object.hasOwn(b, "visits")) return true;
  const rows = b.visits;
  if (
    version < 190 ||
    !Array.isArray(rows) ||
    !rows.length ||
    rows.length > windows.length ||
    s.social?.gender !== "male"
  )
    return false;
  let last = -1,
    time = -1;
  for (const row of rows) {
    if (!row || typeof row !== "object" || Object.keys(row).length !== 4)
      return false;
    const { at, month, pick, who } = row,
      i = windows.indexOf(at);
    if (
      i <= last ||
      !Number.isSafeInteger(month) ||
      month < time ||
      month > s.month ||
      (pick !== 0 && pick !== 1) ||
      !owners[at].includes(who)
    )
      return false;
    if (
      i < 3 &&
      (month >= firstRosterEnds ||
        month < [2, 45, 150][i]! ||
        month >= [45, 150, firstRosterEnds][i]!)
    )
      return false;
    if (
      month < 0 ||
      ((at === "ford" || at === "soil") && month >= firstRosterEnds)
    )
      return false;
    if (i >= 3 && (!s.second || s.realm < 1)) return false;
    if (i >= 6 && (!s.high || s.realm < 2 || month < s.high.started))
      return false;
    if (i >= 10 && (s.realm < 3 || month < s.high!.formed)) return false;
    if (
      (who === "su" || who === "qin") &&
      (s.high!.bond !== who || month < s.high!.wedding)
    )
      return false;
    if (who === "student") {
      const pupil = s.high!.lives?.student;
      if (
        !pupil ||
        month < pupil.since ||
        month >= pupil.end ||
        (pupil.passed && month >= pupil.passed)
      )
        return false;
    }
    if (i >= 6 && i < 10 && s.high!.formed && month > s.high!.formed)
      return false;
    if (
      s.high &&
      s.realm === 3 &&
      ((at === "pupil" && s.high.power < 599) ||
        (at === "night" && s.high.power < 1200) ||
        (at === "pass" && s.high.power < 1800) ||
        (at === "last" && s.high.power < 2399))
    )
      return false;
    if (
      s.high &&
      s.realm === 2 &&
      ((at === "seed" && s.high.power < 300) ||
        (at === "banner" && s.high.power < 600) ||
        (at === "test" && s.high.power < 900))
    )
      return false;
    last = i;
    time = month;
  }
  return true;
}
