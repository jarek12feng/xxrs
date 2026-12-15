import type { State } from "../../world";

export type Imprint = "trail" | "pulse";
export type Answer = "sign" | "silent";
export interface SnowCase {
  opened: number;
  cloth?: true;
  prints?: true;
  witnessed?: true;
  art?: Imprint;
  learned?: number;
  answer?: Answer;
  answered?: number;
}
export const passageMonths = 12;
export function validSnowCase(s: State) {
  const r = s.conclave.snowCase;
  const stamp = (n: unknown, min: number) =>
    typeof n === "number" && Number.isSafeInteger(n) && n >= min && n <= s.month;
  if (
    !r ||
    !s.conclave.introduced ||
    s.conclave.stage < 1 ||
    s.realm < 2 ||
    s.outerSea.notice == null ||
    !stamp(r.opened, s.outerSea.notice + 600)
  )
    return false;
  for (const k of ["prints", "cloth", "witnessed"] as const) if (Object.hasOwn(r, k) && r[k] !== true) return false;
  if (r.witnessed && !(r.cloth && r.prints)) return false;
  if (Object.hasOwn(r, "art") || Object.hasOwn(r, "learned")) {
    if (!r.witnessed || (r.art !== "trail" && r.art !== "pulse") || !stamp(r.learned, r.opened)) return false;
  }
  if (Object.hasOwn(r, "answer") || Object.hasOwn(r, "answered")) {
    if (
      s.conclave.stage < 2 ||
      (r.answer !== "sign" && r.answer !== "silent") ||
      r.learned === undefined ||
      !stamp(r.answered, r.learned + passageMonths)
    )
      return false;
  }
  return true;
}
export function atMedicineBoat(s: State) {
  const r = s.conclave.snowCase;
  return (
    s.realm === 2 &&
    s.lizhao.location === "harbor" &&
    r?.learned !== undefined &&
    s.month >= r.learned + passageMonths
  );
}
