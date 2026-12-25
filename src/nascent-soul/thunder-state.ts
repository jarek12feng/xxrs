import type { BattleState as importBattleState } from "../combat";
import type { State } from "../world";
import { combatArts, type CombatArt, type Move } from "../combat";
export const maxThunderVigor = (unit = 1) => 10000 * unit;
export const nascentRiteMonths = 30;
export const lifeWardCost = 60 * 12;
export const nascentLifespanGain = 500 * 12;
export interface ThunderBattle extends importBattleState {
  kind: "practice" | "tribulation";
  /** Absent on saves already fighting under the original thunder rules. */
  ruleset?: 2 | 3;
  rootSpent?: true;
  seam?: "intact" | "split";
  wave: number;
  hp: number;
  maxHp: number;
  enemy: number;
  turn: number;
  effect: "" | Move;
}
export interface ThunderPath {
  lifeWard?: { at: number; limitBefore: number; spentAt?: number };
  discovered: boolean;
  method: "none" | "continuity" | "stillness";
  practiced: boolean;
  battle: ThunderBattle | null;
  cleared: boolean;
  legacyCompleted: boolean;
  last: {
    serial: number;
    move: Move;
    art?: CombatArt;
    damage: number;
    incoming: number;
    wave: number;
    outcome: "ongoing" | "wave" | "win" | "loss";
  } | null;
}
export const freshThunderPath = (): ThunderPath => ({
  discovered: false,
  method: "none",
  practiced: false,
  battle: null,
  cleared: false,
  legacyCompleted: false,
  last: null,
});
export function validThunderPath(s: State, n: ThunderPath) {
  const int = (v: unknown, max = 1e9) =>
    Number.isSafeInteger(v) && Number(v) >= 0 && Number(v) <= max;
  if (
    !n ||
    ["discovered", "practiced", "cleared", "legacyCompleted"].some(
      (k) => typeof n[k as keyof ThunderPath] !== "boolean",
    ) ||
    !["none", "continuity", "stillness"].includes(n.method)
  )
    return false;
  if (
    (n.method !== "none" && !n.discovered) ||
    (n.practiced && n.method === "none") ||
    (n.cleared && !n.practiced)
  )
    return false;
  if (s.realm < 2)
    return JSON.stringify(n) === JSON.stringify(freshThunderPath());
  if (n.legacyCompleted && s.realm !== 3) return false;
  if (n.cleared && s.realm !== 3) return false;
  if (s.realm === 3 && !n.cleared && !n.legacyCompleted) return false;
  if (Object.hasOwn(n, "lifeWard")) {
    const w = n.lifeWard;
    if (!w || typeof w !== "object" || Array.isArray(w) ||
        Object.keys(w).some(key => !["at", "limitBefore", "spentAt"].includes(key)) ||
        !int(w.at, s.month) || w.at < (s.goldenCore?.formedAt ?? 0) ||
        !int(w.limitBefore) || !n.discovered || n.method === "none" ||
        !s.nascentSoul.trialWon || n.legacyCompleted ||
        // Later rifts and the final gate can take more life after this payment.
        w.limitBefore - lifeWardCost < s.limit - (n.cleared ? nascentLifespanGain : 0) ||
        w.limitBefore - lifeWardCost <= s.age - (s.month - w.at) + nascentRiteMonths ||
        ((n.cleared || n.battle?.kind === "tribulation") && w.at + nascentRiteMonths > s.month) ||
        (n.battle?.kind === "tribulation" && n.battle.ruleset !== 3) ||
        (Object.hasOwn(w, "spentAt") && (!int(w.spentAt, s.month) ||
          w.spentAt! < w.at + nascentRiteMonths || !s.nascentSoul.failures)))
      return false;
  }
  if (
    n.last !== null &&
    (!n.last ||
      !int(n.last.serial) ||
      n.last.serial < 1 ||
      !["guard", "strike", "discern"].includes(n.last.move) ||
      (Object.hasOwn(n.last, "art") && (typeof n.last.art !== "string" ||
        !Object.hasOwn(combatArts, n.last.art) || combatArts[n.last.art].move !== n.last.move)) ||
      !int(n.last.damage) ||
      !int(n.last.incoming) ||
      !int(n.last.wave, 2) ||
      !["ongoing", "wave", "win", "loss"].includes(n.last.outcome))
  )
    return false;
  if (!n.battle) return true;
  const b = n.battle;
  return (
    s.realm === 2 &&
    s.status === "alive" &&
    s.nascentSoul.trial === null &&
    s.nascentSoul.attempt === null &&
    n.method !== "none" &&
    !n.cleared &&
    !n.legacyCompleted &&
    ["practice", "tribulation"].includes(b.kind) &&
    (b.ruleset === undefined || ([2, 3].includes(b.ruleset!) && b.kind === "tribulation")) &&
    (!Object.hasOwn(b, "seam") || (s.version >= 151 && b.ruleset === 3 &&
      (b.seam === "intact" || (b.seam === "split" && b.wave === 2)))) &&
    int(b.wave, b.kind === "practice" ? 0 : 2) &&
    int(b.hp, maxThunderVigor(b.combatScale)) &&
    b.hp > 0 &&
    int(b.maxHp, maxThunderVigor(b.combatScale)) &&
    b.maxHp >= b.hp &&
    int(b.enemy, 1000 * (b.enemyScale ?? 1)) &&
    b.enemy > 0 &&
    int(b.turn, 11) &&
    ["", "guard", "strike", "discern"].includes(b.effect) &&
    (b.kind !== "tribulation" || n.practiced)
  );
}
