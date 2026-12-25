import { combatArts, flank, prediction, type CombatArt, type CombatAdjustment, type Move } from "../combat";
import type { SeaDuel } from "./state";

// A prescribed response remains sound even after the dragon learns it.
// Keep this decision identical in previews, live exchanges and rehearsals.
export function seaCanRead(d:SeaDuel, expected:Move) {
  if (d.depth!==2 || flank(d,"sea")) return true;
  const key=prediction(d,"sea");
  return !!key && (combatArts[key as CombatArt]?.move ?? key)!==expected;
}

export function takesSeaOpening(d: SeaDuel, move: Move, art?: CombatArt) {
  return !art && flank(d, "sea")?.gap === move;
}

export function pinnedScale(d:SeaDuel, expected:Move) {
  return d.flow && d.depth===2 && expected==="discern" &&
    (d.cadence==="sealAnchor.strike" || d.cadence?.endsWith(".sealAnchor.strike"));
}

export function stoneGuardResponse(d: SeaDuel, expected: Move) {
  if (!d.turn || !d.effect || d.effect === expected) return;
  if (d.depth === 1)
    return {
      hint: "螯尖循着你上招的去路合拢，换招可避开。",
      blocked: d.effect,
      penalty: { phase: "exchange", damage: -32, incoming: 14,
        note: "双螯封招，伤害 −32、承伤 +14。" },
    } as const;
  if (d.effect === "discern")
    return {
      hint: expected === "strike" ? "逆鳞映出一排假珠，神念一触便会反震。" : "逆鳞带起水幕，探入其中的神念被弹了回来。",
      blocked: "discern",
      penalty: { phase: "exchange", damage: -48, incoming: 27,
        note: "神念碰上假枢，伤害 −48、承伤 +27。" },
    } as const;
  if (d.effect === "guard")
    return {
      hint: expected === "strike" ? "鳞甲退开，第二重暗潮却已绕过护体灵光。" : "潮水漫过脚背，连守会遭叠潮。",
      blocked: "guard",
      penalty: { phase: "exchange", damage: -16, incoming: 13,
        note: "叠潮越过护体灵光，伤害 −16、承伤 +13。" },
    } as const;
}

export function stoneGuardAdjustments(d: SeaDuel, expected: Move, move: Move): CombatAdjustment[] {
  const response = stoneGuardResponse(d, expected);
  if (response?.blocked === move) return [response.penalty];
  if (d.depth === 2 && d.combatScale && move !== expected) {
    const note = {guard:"潮头越肩",strike:"鳞甲闭合",discern:"暗槽翻浪"}[expected];
    return [{ phase: "exchange", damage: -24, incoming: 22, note: note + "，伤害 −24、承伤 +22。" }];
  }
  if (d.depth === 2 && response?.blocked === "guard" && move === "strike" && expected === move)
    return [{ phase: "exchange", damage: 6, incoming: 0,
      note: "你借挡下的潮头撞开逆鳞，反击伤害 +6。" }];
  return [];
}
