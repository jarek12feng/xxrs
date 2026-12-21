import type { State } from "../world";
export const sealPrice = 96;
export const sealYears = 12;
export const sealTarget = 320;
export type SealUse = "seal:stones" | "seal:years";
export const isSealUse = (a: string): a is SealUse => a === "seal:stones" || a === "seal:years";
export function hasSeal(s: State) {
  const q = s.qiJourney;
  return (
    !s.realm &&
    !!q.originRoad &&
    q.gates === 2 &&
    q.vaultFind === "readSeal" &&
    !q.sealUse &&
    s.qi < sealTarget
  );
}
export function sealError(s: State, a: SealUse) {
  if (!hasSeal(s)) return "借岁阵不可用";
  if (s.limit - s.age <= 1 + (a === "seal:years" ? 12 * sealYears : 0)) return "余寿不足以出阵";
  if (a === "seal:stones" && !s.qiJourney.people.core) return "缺失灵阵枢";
  return a === "seal:stones" && s.stones < sealPrice ? "灵石不足" : "";
}
export function openSeal(s: State, a: SealUse) {
  s.qiJourney.sealUse = a;
  s.qi = sealTarget;
  if (a === "seal:years") s.limit -= sealYears * 12;
  else s.qiJourney.people.core = false;
  return (
    (a === "seal:years" ? "鬓边几根长发转白。寿限缩短十二年。" : "九十六枚灵石化成白灰，阵枢在掌中裂成两半。") +
    "阵图燃尽，窗前月又圆。修为已至 320。"
  );
}
