import type { BattleState, Move, CombatAdjustment } from "./types";

// One contract, shared with the old bound relics. Charge lives only in the current duel.
export const companions = {
  case: {
    name: "藏锋剑匣",
    price: 1800,
    hint: "抢攻藏剑，破招时少折剑力，最多两剑。转守或辨影时尽发，卸力护身，破招卸得更多。",
  },
  drum: {
    name: "沉江鼓",
    price: 2000,
    hint: "守势蓄鼓。一响后紧接抢攻，破招可借力。两响后抢攻震敌，失手反震。",
  },
  banner: {
    name: "返魂幡",
    price: 2400,
    hint: "辨影破招引魂，承伤加重。气势三成及以下转守，燃幡保命回气，每战一次。",
  },
} as const;
export type Companion = keyof typeof companions;
export type Forge = {
  owned: Companion[];
  active: Companion | null;
  charge: number;
};
export function validForge(
  f: Forge | undefined,
  turns: number,
  bonded: boolean,
  wins: number,
) {
  if (
    !f ||
    typeof f !== "object" ||
    Object.keys(f).length !== 3 ||
    !(wins >= 2) ||
    !Array.isArray(f.owned) ||
    !f.owned.length ||
    f.owned.length > 3 ||
    f.owned.some(
      (id) => typeof id !== "string" || !Object.hasOwn(companions, id),
    ) ||
    new Set(f.owned).size !== f.owned.length ||
    (f.active !== null && (bonded || !f.owned.includes(f.active)))
  )
    return false;
  return (
    Number.isInteger(f.charge) &&
    f.charge >= 0 &&
    f.charge <= 2 &&
    (!f.charge || (turns >= f.charge && !!f.active))
  );
}
export function canBurnBanner(d: Pick<BattleState, "hp" | "maxHp">) {
  return d.hp > 0 && d.hp * 10 <= (d.maxHp ?? 0) * 3;
}
type RelicTurn = Pick<BattleState, "hp" | "maxHp"> & { effect: Move | "" };
export function companionHint(f: Forge, d: RelicTurn) {
  const n = f.charge;
  switch (f.active) {
    case "case":
      return n ? "匣中" + n + "剑 · 守或辨放剑" : "抢攻藏剑";
    case "drum":
      if (n === 2) return "鼓满 · 抢攻震敌，失手反震";
      if (n === 1 && d.effect === "guard") return "一响 · 攻破招借力，守蓄满";
      return "鼓响" + n + " · 守势蓄鼓";
    case "banner":
      if (n === 1)
        return canBurnBanner(d) ? "转守可燃幡保命" : "气势三成及以下转守燃幡";
      return n ? "幡火已尽" : "辨影破招引魂";
  }
}
// All candidates quote from the same charge. Only the selected command commits the result.
export function companionTurn(
  f: Forge,
  move: Move,
  correct: boolean,
  d: RelicTurn,
  shifts: CombatAdjustment[],
) {
  const n = f.charge;
  function effect(
    note: string,
    damage: number,
    incoming: number,
    next: number,
    recovery = 0,
    preserve = false,
  ) {
    shifts.push({
      phase: "exchange",
      note,
      damage,
      incoming,
      recovery,
      preserve,
    });
    return next;
  }
  switch (f.active) {
    case "case":
      if (move === "strike" && n < 2)
        return effect("剑匣藏锋", correct ? -2 : -6, 0, n + 1);
      if (move !== "strike" && n) return effect("剑匣齐发", 18 * n, correct ? -13 * n : -5 * n, 0);
      break;
    case "drum":
      if (move === "guard" && n < 2) return effect("沉江蓄响", 0, -5, n + 1);
      if (move === "strike" && n === 1 && correct && d.effect === "guard")
        return effect("鼓应回锋", 10, -8, 0);
      if (move === "strike" && n === 2)
        return correct
          ? effect("鼓震江心", 22, -24, 0)
          : effect("鼓声倒卷", 0, 10, 0);
      break;
    case "banner":
      if (move === "discern" && correct && !n)
        return effect("返魂引火", 0, 4, 1);
      if (move === "guard" && n === 1 && canBurnBanner(d))
        return effect("燃幡续命", 0, 0, 2, 12, true);
  }
  return n;
}
