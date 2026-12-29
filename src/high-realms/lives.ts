import type { State } from "../world";
export type Art = "blade" | "spring" | "breath";
export type Destiny = "lamp" | "frost" | "student";
export interface Life {
  since: number;
  due: number;
  cash: number;
  spent: number;
  stage:
    | "seeking"
    | "brewing"
    | "retreat"
    | "recovery"
    | "settled"
    | "dead"
    | "held"
    | "exiled"
    | "executed"
    | "disabled";
  attempts: number;
  made: number;
  end: number;
  passed: number;
  waves: number;
}
export interface Pupil extends Life {
  art: Art;
  gift: number;
  foundation: number;
  golden: number;
  foundationAttempts: number;
  goldenAttempts: number;
  instruction: boolean;
  patron: boolean;
  mission: "none" | "refused" | "away" | "returned" | "missed";
  back: number;
  legacy: number;
}
export interface Lives {
  lamp?: Life & {
    medicine: "none" | "held" | "used" | "returned" | "sold";
    evidence: boolean;
  };
  frost?: Life & {
    lastNeedle: number;
    copper: boolean;
    payment: number;
    spring: boolean;
  };
  student?: Pupil;
}
export function life(s: State, cash: number, end: number): Life {
  return {
    since: s.month,
    due: s.month + 12,
    cash,
    spent: 0,
    stage: "seeking",
    attempts: 0,
    made: 0,
    end,
    passed: 0,
    waves: 0,
  };
}
export const rank = (a: Pupil) =>
  a.made ? "元婴" : a.golden ? "金丹" : a.foundation ? "筑基" : "炼气";
export const frostAlive = (s: State) =>
  s.month < (s.high?.lives?.frost?.end ?? 3960);
export function canHelp(a?: Pupil) {
  return (
    !!a &&
    !!a.foundation &&
    a.stage !== "retreat" &&
    a.stage !== "recovery" &&
    !a.passed &&
    !["refused", "away"].includes(a.mission)
  );
}
const positions = [
  "seeking",
  "brewing",
  "retreat",
  "recovery",
  "settled",
  "dead",
  "held",
  "exiled",
  "executed",
  "disabled",
];
const methods = ["blade", "spring", "breath"];
export function validLives(s: State, version: number) {
  const v = s.high!,
    l = v.lives;
  if (!Object.hasOwn(v, "lives")) return true;
  const n = (x: number, max = 1e9) =>
    Number.isSafeInteger(x) && x >= 0 && x <= max;
  const flag = (x: unknown) => typeof x === "boolean";
  const has = (k: string) => v.marks.includes(k);
  if (
    version < 174 ||
    !l ||
    typeof l !== "object" ||
    Array.isArray(l) ||
    !Object.keys(l).length
  )
    return false;
  for (const [id, r] of Object.entries(l) as [Destiny, Life][]) {
    if (
      !["lamp", "frost", "student"].includes(id) ||
      !r ||
      !positions.includes(r.stage) ||
      ![r.cash, r.spent, r.due, r.end, r.attempts].every((x) => n(x)) ||
      r.since < v.started ||
      !n(r.since, s.month) ||
      !n(r.passed, s.month) ||
      !n(r.made, s.month) ||
      !n(r.waves, 3)
    )
      return false;
    if (
      (r.made && r.stage !== "dead" && r.stage !== "settled") ||
      (r.stage === "settled" && !r.made)
    )
      return false;
    if (r.made && (!r.attempts || r.made <= r.since || r.made >= r.end))
      return false;
    if (
      r.stage === "dead"
        ? r.passed !== r.end || r.end > s.month
        : r.passed || (r.stage !== "executed" && s.month >= r.end)
    )
      return false;
    if (
      ["retreat", "brewing", "recovery", "seeking"].includes(r.stage) &&
      r.due <= s.month
    )
      return false;
    if (
      id !== "lamp" &&
      (positions.indexOf(r.stage) > 5 ||
        !!r.made !== (r.waves === 3) ||
        (r.stage === "settled" && !r.made))
    )
      return false;
  }
  const a = l.lamp,
    f = l.frost,
    c = l.student;
  if (
    a &&
    (a.since >= 1320 ||
      a.end !== (a.made ? 4920 : 1320) ||
      a.waves ||
      !flag(a.evidence) ||
      !["none", "held", "used", "returned", "sold"].includes(a.medicine) ||
      (a.made && a.medicine !== "used") ||
      a.spent % 1200 !== 0 ||
      a.spent < Math.max(0, a.attempts - 1) * 1200 ||
      (a.evidence && a.stage === "held") ||
      a.stage === "brewing" ||
      (a.medicine === "held" && has("print") && a.spent < 1200) ||
      (a.medicine === "used" && !a.attempts) ||
      a.made >= 1320 ||
      (a.stage === "held" && (!has("cut") || v.scene !== "ash")) ||
      (a.stage === "retreat" &&
        a.medicine !== "held" &&
        a.medicine !== "used") ||
      (a.medicine === "held" && a.stage !== "retreat" && a.stage !== "dead"))
  )
    return false;
  if (f) {
    const reserved =
      f.spent - f.payment - (f.spring ? 3600 : 0) - 13200 * f.attempts;
    if (
      f.stage === "dead"
        ? ![0, 8400, 13200].includes(reserved)
        : reserved !==
          (f.stage === "brewing" ? 8400 : f.stage === "retreat" ? 13200 : 0)
    )
      return false;
  }
  if (
    f &&
    (f.since >= 3960 ||
      f.end !== (f.made ? 9960 : 3960) ||
      f.made >= 3960 ||
      !n(f.lastNeedle, s.month) ||
      (f.lastNeedle &&
        ((!has("tradedShell") && !has("sharedDraft")) ||
          f.lastNeedle < f.since)) ||
      !flag(f.copper) ||
      !flag(f.spring) ||
      ![0, 2400].includes(f.payment) ||
      (f.made && f.made <= f.lastNeedle) ||
      (f.payment && has("print")) ||
      (f.spring && !has("widow")) ||
      (f.attempts && (!f.lastNeedle || f.spent < 13200 * f.attempts)))
  )
    return false;
  if (c) {
    const base = c.since - 16 * 12;
    if (
      !has("teacher") ||
      !v.formed ||
      c.since < v.formed ||
      !methods.includes(c.art) ||
      c.art !== s.journey.main ||
      !n(c.gift, 6) ||
      !c.gift ||
      !n(c.foundation, s.month) ||
      !n(c.golden, s.month) ||
      !n(c.legacy, s.month) ||
      !n(c.foundationAttempts) ||
      !n(c.goldenAttempts) ||
      !flag(c.instruction) ||
      !flag(c.patron) ||
      !n(c.back) ||
      !["none", "refused", "away", "returned", "missed"].includes(c.mission)
    )
      return false;
    if (
      c.stage === "brewing" ||
      (c.goldenAttempts && !c.foundation) ||
      (c.attempts && !c.golden) ||
      c.spent <
        c.foundationAttempts * 240 +
          c.goldenAttempts * 2400 +
          c.attempts * 13200 +
          (c.back ? 600 : 0) ||
      c.end !==
        base +
          12 * (c.made ? 1000 : c.golden ? 500 : c.foundation ? 200 : 100) ||
      (c.foundation &&
        (!c.foundationAttempts ||
          c.foundation <= c.since ||
          c.foundation >= base + 1200)) ||
      (c.golden &&
        (!c.goldenAttempts ||
          !c.foundation ||
          c.golden <= c.foundation ||
          c.golden >= base + 2400)) ||
      (c.made && (!c.golden || c.made <= c.golden || c.made >= base + 6000)) ||
      (c.legacy && (!c.golden || c.legacy < c.golden || c.legacy >= c.end)) ||
      (c.mission === "away" &&
        (!c.foundation || c.back <= s.month || c.passed)) ||
      !!c.back !== ["away", "missed", "returned"].includes(c.mission) ||
      (c.mission === "returned" && (!c.golden || c.back > s.month)) ||
      (c.mission === "refused" && !has("scar"))
    )
      return false;
  }
  return true;
}
