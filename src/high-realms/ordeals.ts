import type { State } from "../world";

// Same hazards for the protagonist and fellow cultivators.
export function thunderForce(wave: number) {
  return { hp: 215 + 18 * wave, attack: 58 + 5 * wave };
}
export function gateForce(id: string) {
  return { hp: id === "mark" ? 834 : 767, attack: id === "protect" ? 91 : 87 };
}

// null means the current is unbound. Other encounters have no current to bind.
export function trialWard(s: State, key: string) {
  if (key !== "seals" && key !== "storm1" && key !== "split") return;
  if (s.high?.focus) return "推演定脉";
  if (s.estate?.forge?.active || s.treasures.ascendant?.active)
    return "御器定脉";
  const main = s.journey.main;
  // Fellow cultivators carry their years of practice in mastery. They have
  // no protagonist-only training ledger to fill before entering a trial.
  if (main && (s.growth.training[main] >= 2 || s.mastery >= 6))
    return "功底定脉";
  if (
    s.estate?.art &&
    s.conclave.method !== "still" &&
    s.outerSea.method !== "clear"
  )
    return "心法定脉";
  return null;
}

export function wardHint(s: State, key: string) {
  const ward = trialWard(s, key);
  return ward === null ? "逆流伤脉，可推演一重、启用研修心法或亲手导流" : ward;
}
