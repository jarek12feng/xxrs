import type { State } from "../../world";
import { fateLetterId, rivalFate } from "../../conclave/old-debt/fate";
import { properCause, type Cause } from "../../ties/record";
export interface RuanRecord {
  opened: number;
  trace?: "wax" | "sword";
  bout?: "won" | "lost" | "left";
  duel?: import("../sword-exchange").SwordDuel;
  end?: "ally" | "solo" | "admit" | "part";
  decided?: number;
}
export function duelDeath(s: State) {
  const w = s.nascentJourney?.war;
  return s.social.gender === "male" && !!w && (w.feud === "slain" || w.feud === "honor" || w.feud === "ambush");
}
export function usedArray(s: State) {
  const w = s.nascentJourney?.war;
  return w?.feud === "ambush" || w?.borrowed === true;
}
export function cause(s: State): Cause | "duel" | undefined {
  if (s.realm !== 3 || !s.nascentSoul?.thunder?.cleared) return;
  if (duelDeath(s)) return "duel";
  const known = s.ties?.loss;
  if (known) return known.cause;
  const letters = s.correspondence?.letters;
  if (!Array.isArray(letters) || !letters.some((l) => l?.id === fateLetterId))
    return;
  const fate = rivalFate(s);
  if (fate) return properCause(s) ?? ("storm" in fate ? "storm" : undefined);
}
export const inherited = (s: State) =>
  s.conclave.rival?.wick?.choice === "teach";
export function opponent(s: State) {
  return {
    name: "阮芷",
    hp: inherited(s) ? 296 : 264,
    attack: inherited(s) ? 64 : 60,
    realm: 2 as const,
    stage: 3,
    pattern: ["guard", "discern", "strike"] as const,
  };
}
