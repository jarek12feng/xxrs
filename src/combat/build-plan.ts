import { accord, followThrough } from "./accord";
import { combatArtSetupError, type ArtContext, type CombatArt } from "./arts";
import type { BattleState, Move } from "./types";
import { canBurnBanner, type Forge } from "./companion-relic";
import { duelManaError } from "./duel";

// Project only our own committed cadence. No future tell, rolls or rewards.
export function preparation(
  c: ArtContext,
  after: BattleState,
  move: Move,
  forge: Forge | undefined,
  charge: number,
  pulse: number,
  oldPulse: number,
  continuation?: { reason: string; value: number },
) {
  if (after.turn >= 12 || after.hp <= 0 || after.enemy <= 0) return;
  // A school guard can also bank a first beat. In danger or when the
  // next attack risks full-drum recoil, don't budget both follow-ups.
  const stored = companionSetup(forge, charge);
  if (continuation) {
    const safe = after.hp * 10 > (after.maxHp ?? 0) * 3;
    return stored && charge === 1 && safe
      ? { reason: continuation.reason, value: continuation.value + stored.value }
      : continuation;
  }
  const next = {
    ...c,
    previous: move,
    flow: after.flow,
    cadence: after.cadence,
  };
  if (c.mainActive) {
    for (const id of ["tideCut", "sealAnchor", "pearlReflect"] as const) {
      const link = accord(next, id);
      if (link && !duelManaError(after.rival?.pools, id) && !combatArtSetupError(id, move))
        return { reason: "可接" + link.name, value: 0.065 };
    }
    for (const id of ["swordRush", "springBind", "qiWave"] as const) {
      const link = followThrough(next, id);
      if (link && !duelManaError(after.rival?.pools, id) && (id !== "springBind" || c.herbs))
        return { reason: "可接" + link.name, value: 0.05 };
    }
  }
  const echo = vesselEcho(next);
  if (echo === "pearl") return { reason: "照见下招", value: 0.035 };
  if (echo === "seal") return { reason: "可翻印", value: 0.045 };
  if (stored) return stored;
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

function companionSetup(forge: Forge | undefined, charge: number) {
  if (!forge?.active || charge <= forge.charge) return;
  if (forge.active === "case")
    return { reason: "藏剑待发", value: charge === 2 ? 0.06 : 0.04 };
  if (forge.active === "drum")
    return {
      reason: charge === 2 ? "鼓满可攻" : "蓄鼓",
      value: charge === 2 ? 0.07 : 0.035,
    };
  if (charge === 1) return { reason: "引魂待守", value: 0.035 };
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
    return {
      note: "翻印还劲",
      damage: correct ? 18 : 6,
      incoming: correct ? -13 : -5,
    };
}

// A committed stroke can be recalled even in fog. Only a correctly timed cut
// can interrupt an opponent who is actually gathering force.
export function vesselResponse(
  c: Pick<ArtContext, "tools" | "previous" | "tell">,
  move: Move,
  art: CombatArt | undefined,
  gathering: boolean,
) {
  if (c.tools.includes("tideBlade")) {
    if (move === "strike" && c.tell === move) {
      const interrupt =
        gathering && (art === "tideCut" || c.previous === "discern");
      return {
        note: interrupt ? "潮纹截断蓄势" : "潮纹破罡",
        damage: art === "tideCut" ? 22 : 11,
        incoming: -10,
        interrupt,
      };
    }
    if (c.previous === "strike" && move === "guard")
      return {
        note: "归剑护身",
        damage: c.tell === move ? 10 : 0,
        incoming: -12,
      };
  }
  if (c.tools.includes("tideSeal") && move === "guard" && c.tell === move)
    return { note: "镇潮卸浪", damage: 4, incoming: -9 };
  if (art === "pearlReflect" && c.tell === "guard")
    return { note: "重击穿珠", damage: 0, incoming: 12 };
}

export const vesselHint = {
  tideBlade: "辨后反击或御剑破招可断蓄势，追击露隙，转守卸力",
  tideSeal: "守住重击护身，镇潮后转攻或辨影卸劲反震",
  spiritPearl: "反照可看清下一合，硬接重击易伤",
};

// Concealment leaves only public stance history, equipment and visible resources.
export function blindResponse(
  c: ArtContext,
  f: Forge | undefined,
  d: BattleState,
  wave?: Move,
) {
  // The backwash has its own public cue, independent of the hidden blow.
  if (wave) {
    if (wave === "strike" && c.mainActive && c.main === "blade" &&
        !duelManaError(c.dueling, "swordRush")) return "swordRush";
    return wave;
  }
  const weak = d.hp * 2 <= (d.maxHp ?? 0);
  if (canBurnBanner(d) && f?.active === "banner" && f.charge === 1)
    return "guard";
  if (f?.active === "case" && f.charge === 2) return "guard";
  if (vesselEcho(c) === "blade") return "guard";
  if (
    c.mainActive &&
    c.main === "blade" &&
    c.tools.includes("tideBlade") &&
    c.previous === "strike"
  )
    return "guard";
  if (
    c.tools.includes("tideSeal") &&
    c.previous !== "guard" &&
    (weak || (c.opponent === "array" && c.main !== "blade"))
  )
    return "sealAnchor";
  if (!weak && c.tools.includes("spiritPearl") && c.previous !== "discern")
    return "pearlReflect";
  if (f?.active === "drum" && f.charge === 2) return weak ? "guard" : "discern";
}
