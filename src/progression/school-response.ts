import type { State } from "../world";
import type { CombatAdjustment, Move } from "../combat";
import { cultivationStageIndex } from "./cultivation";

const chains = {
  blade: { from: "discern", to: "strike", hint: "辨影后反击，破招时追剑增伤", name: "剑势追锋" },
  breath: { from: "guard", to: "discern", hint: "守势后辨影，破招时卸劲减伤", name: "归元卸劲" },
  spring: { from: "strike", to: "guard", hint: "反击后守势，破招时可回气", name: "长春回气" },
} as const;

function school(s: State) {
  const key = s.journey.main;
  if (key === "blade" || key === "breath" || key === "spring") return chains[key];
}

export function schoolHint(s: State) {
  return school(s)?.hint ?? "";
}

// A learned sequence survives a major breakthrough. Each new realm's combat
// units scale the benefit, just as they scale the character's base power.
export function schoolResponse(
  s: State, previous: string, move: Move, correct: boolean,
): Extract<CombatAdjustment, { phase: "exchange" }> | undefined {
  const chain = school(s);
  if (!correct || chain?.from !== previous || chain.to !== move) return;
  const strength = Math.max(s.realm ? 1 : 0, cultivationStageIndex(s));
  if (!strength) return;
  return {
    phase: "exchange",
    damage: move === "strike" ? strength : 0,
    incoming: move === "discern" ? -strength : 0,
    recovery: move === "guard" ? strength : 0,
    note: chain.name,
  };
}
