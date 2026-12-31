import type { State } from "../world";
import type { Move } from "../combat";
import type { ArrayApproach, ArrayRelicAction } from "./array-current";
export type EscortCargo = "tied" | "guarded" | "pursued" | "scattered" | "stopped";
export interface Expedition {
  cargo?: EscortCargo;
  arrayApproach?: ArrayApproach;
  accepted: boolean;
  cleared: number;
  attempts: number;
  duel: import("../combat").BattleState & { hp: number; enemy: number; turn: number } | null;
  last: string;
  effect: "none" | "guard" | "strike" | "discern" | "hurt" | "win" | "loss";
}
export type ExpeditionAction =
  "accept" | "enter" | "withdraw" | "studyArray" | "healArray" | "followCart" | ArrayRelicAction | Move;
export const freshExpedition = (): Expedition => ({
  accepted: false,
  cleared: 0,
  attempts: 0,
  duel: null,
  last: "",
  effect: "none",
});
export function validExpedition(s: State): boolean {
  const q = s.expedition;
  return !!q && q.accepted === false && q.cleared === 0 && q.attempts === 0 && q.duel === null &&
    q.last === "" && q.effect === "none" && q.cargo === undefined && q.arrayApproach === undefined;
}
