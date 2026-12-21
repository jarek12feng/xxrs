import type { State } from "../world";
export const sealPrice = 96;
export const sealYears = 12;
export const sealTarget = 320;
export type SealUse = "seal:stones" | "seal:years";
export const sealGain = { "seal:years": 30, "seal:stones": 24 };
export function sealResult(s: State, use: SealUse) {
  return Math.max(s.qi, Math.min(sealTarget, s.qi + sealGain[use]));
}
export const isSealUse = (a: string): a is SealUse => a === "seal:stones" || a === "seal:years";
export function canKeepSeal(s: State) {
  return !s.realm && s.qiJourney.vaultFind === "readSeal" && !s.qiJourney.sealUse &&
    s.fieldPractice?.qi?.choice !== "retreat" && s.qi < sealTarget;
}
export function hasSeal(s: State) {
  const q = s.qiJourney;
  return !!q.originRoad && q.gates === 2 && canKeepSeal(s);
}
export function sealError(s: State, a: SealUse) {
  if (!hasSeal(s)) return "借岁阵不可用";
  if (s.limit - s.age <= 1 + (a === "seal:years" ? 12 * sealYears : 0)) return "余寿不足以出阵";
  if (a === "seal:stones" && !s.qiJourney.people.core) return "缺失灵阵枢";
  return a === "seal:stones" && s.stones < sealPrice ? "灵石不足" : "";
}
export function openSeal(s: State, a: SealUse) {
  s.qiJourney.sealUse = a;
  s.qi = sealResult(s, a);
  if (a === "seal:years") s.limit -= sealYears * 12;
  else s.qiJourney.people.core = false;
  return (
    (a === "seal:years" ? "鬓边几根长发转白。寿限缩短十二年。" : "九十六枚灵石化成白灰，阵枢在掌中裂成两半。") +
    `阵图燃尽，窗前月又圆。修为已至 ${s.qi}。泉底回流已入阵。`
  );
}
