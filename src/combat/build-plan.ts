import { accord, followThrough } from "./accord";
import { combatArtSetupError, type ArtContext } from "./arts";
import type { BattleState, Move } from "./types";
import { canBurnBanner, type Forge } from "./companion-relic";

// Project only our own committed cadence. No future tell, rolls or rewards.
export function preparation(
  c: ArtContext,
  after: BattleState,
  move: Move,
  forge: Forge | undefined,
  charge: number,
  pulse: number,
  oldPulse: number,
) {
  if (after.turn >= 12 || after.hp <= 0 || after.enemy <= 0) return;
  const next = {
    ...c,
    previous: move,
    flow: after.flow,
    cadence: after.cadence,
  };
  if (c.mainActive) {
    for (const id of ["tideCut", "sealAnchor", "pearlReflect"] as const) {
      const link = accord(next, id);
      if (link && !combatArtSetupError(id, move))
        return { reason: "可接" + link.name, value: 0.065 };
    }
    for (const id of ["swordRush", "springBind", "qiWave"] as const) {
      const link = followThrough(next, id);
      if (link && (id !== "springBind" || c.herbs))
        return { reason: "可接" + link.name, value: 0.05 };
    }
  }
  const echo = vesselEcho(next);
  if (echo === "pearl") return { reason: "照见下招", value: 0.035 };
  if (echo === "seal") return { reason: "可翻印", value: 0.045 };
  if (forge?.active && charge > forge.charge) {
    if (forge.active === "case") return { reason: "藏剑待发", value: 0.045 };
    if (forge.active === "drum")
      return {
        reason: charge === 2 ? "鼓满可攻" : "蓄鼓",
        value: charge === 2 ? 0.07 : 0.035,
      };
    if (charge === 1) return { reason: "引魂待守", value: 0.035 };
  }
  if (c.mainActive && pulse > oldPulse)
    return {
      reason:
        c.main === "spring"
          ? "留种待守"
          : c.main === "blade"
            ? "蓄剑痕"
            : "蓄阵势",
      value: 0.035,
    };
}

// Read only the last committed art, never a stance that merely resembles it.
export function vesselEcho(c: Pick<ArtContext, "cadence" | "tools">) {
  const last = c.cadence?.split(".").at(-1);
  if (last === "pearlReflect" && c.tools.includes("spiritPearl"))
    return "pearl";
  if (last === "tideCut" && c.tools.includes("tideBlade")) return "blade";
  if (last === "sealAnchor" && c.tools.includes("tideSeal")) return "seal";
}

export function vesselTurn(
  echo: ReturnType<typeof vesselEcho>,
  move: Move,
  correct: boolean,
) {
  if (echo === "blade") {
    if (move === "strike") return { note: "追潮露隙", damage: 12, incoming: 8 };
    if (move === "guard") return { note: "收潮护身", damage: 0, incoming: -10 };
  }
  if (echo === "seal" && move !== "guard")
    return { note: "翻印还劲", damage: correct ? 18 : 6, incoming: 0 };
}

export const vesselHint = {
  tideBlade: "出剑后追击会露隙，转守可卸力",
  tideSeal: "镇潮后转攻或辨影可翻印反震",
  spiritPearl: "下一合照破暗招",
};

// Concealment leaves only public stance history, equipment and visible resources.
export function blindResponse(
  c: ArtContext,
  f: Forge | undefined,
  d: BattleState,
) {
  const weak = d.hp * 2 <= (d.maxHp ?? 0);
  if (canBurnBanner(d) && f?.active === "banner" && f.charge === 1)
    return "guard";
  if (f?.active === "case" && f.charge === 2) return "guard";
  if (vesselEcho(c) === "blade" && weak) return "guard";
  if (!weak && c.tools.includes("spiritPearl") && c.previous !== "discern")
    return "pearlReflect";
  if (f?.active === "drum" && f.charge === 2) return weak ? "guard" : "discern";
  if (
    c.tools.includes("tideSeal") &&
    c.previous !== "guard" &&
    weak &&
    c.opponent === "array"
  )
    return "sealAnchor";
}
