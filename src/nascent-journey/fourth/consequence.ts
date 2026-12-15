import type { Fourth } from "./record";
export const keepsHeart = (f: Fourth) =>
  f.tide === "both" || f.tide === "seize";
export const broken = (f: Fourth) =>
  f.invitation === "oath" && f.tide === "seize";
export function relation(f: Fourth) {
  if (broken(f) || (f.invitation === "oath" && f.end === "keep"))
    return "enemy";
  return f.end === "share" && f.tide !== "seize" ? "ally" : "rival";
}
export const distant = (f: Fourth) =>
  f.tide === "seize" || relation(f) === "enemy";
export function cultivationBonus(end?: Fourth["end"]) {
  return end === "keep" ? 0.08 : end === "share" ? 0.04 : 0;
}

export const supportLimit = (f?: Fourth) =>
  f?.end && relation(f) === "ally" ? (f.tide === "hold" ? 9 : 6) : 0;
export const closedBridge = (f?: Fourth) => !!f && relation(f) === "enemy";
export const detourCost = 40;
export const withdrew = (f?: Fourth) => !!f && f.tie !== "absent" && distant(f);
