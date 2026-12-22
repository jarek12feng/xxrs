import type { CombatAdjustment, Move } from "../combat";
import type { SeaDuel } from "./state";

// Only the last move and the visible tell matter, including on re-entry from a save.
export function stoneGuardResponse(d: SeaDuel, expected: Move) {
  if (!d.turn || !d.effect || d.effect === expected) return;
  if (d.depth === 1)
    return {
      hint: "石纹照着你上招合拢，换招可避开。",
      blocked: d.effect,
      penalty: { phase: "exchange", damage: -32, incoming: 14,
        note: "石纹封招，伤害 −32、承伤 +14。" },
    } as const;
  if (d.effect === "discern")
    return {
      hint: expected === "strike" ? "旧纹映出假枢。趁石臂抬起击真枢，再辨会受反震。" : "旧纹逆转，继续辨势会受反震。石臂要落了，先护体。",
      blocked: "discern",
      penalty: { phase: "exchange", damage: -48, incoming: 27,
        note: "神念碰上假枢，伤害 −48、承伤 +27。" },
    } as const;
  if (d.effect === "guard")
    return {
      hint: expected === "strike" ? "此刻反击可破枢，连守会遭叠潮。" : "潮水漫过脚背，连守会遭叠潮。",
      blocked: "guard",
      penalty: { phase: "exchange", damage: -16, incoming: 13,
        note: "叠潮越过护体灵光，伤害 −16、承伤 +13。" },
    } as const;
}

export function stoneGuardAdjustments(d: SeaDuel, expected: Move, move: Move): CombatAdjustment[] {
  const response = stoneGuardResponse(d, expected);
  if (response?.blocked === move) return [response.penalty];
  if (d.depth === 2 && d.combatScale && move !== expected) {
    const note = {guard:"潮头越肩",strike:"石缝闭合",discern:"暗槽翻浪"}[expected];
    return [{ phase: "exchange", damage: -24, incoming: 22, note: note + "，伤害 −24、承伤 +22。" }];
  }
  if (d.depth === 2 && response?.blocked === "guard" && move === "strike" && expected === move)
    return [{ phase: "exchange", damage: 6, incoming: 0,
      note: "你借挡下的潮头撞开石枢，反击伤害 +6。" }];
  return [];
}
