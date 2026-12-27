import { intentDuel } from "../proof-chronicle/intent-duel";
import type { Move } from "../combat";
import type { State } from "../world";

export type BloodAction = {
  kind: "blood";
  choice: "bloodEdge" | "bloodInk" | "bloodHand";
  moves: Move[];
};
export const bloodLimit = 6;
const attack = [
  ["discern", "灯下人影一分为三，只有一双靴子在滴水。"],
  ["guard", "刀刃贴着石阶上撩，身后就是墙。"],
  ["strike", "刀锋擦过石阶，火星迸开。他抬肘收刀，肋下空了。"],
  ["discern", "他将刀光印在水上。三道寒光，两道没有影子。"],
  ["guard", "连环刀从两肋兜了回来，退路已断。"],
  ["strike", "末一刀去势已尽，刀尖拖在石阶上，胸前空门大开。"],
] as const;

export function bloodRecord(s: State) {
  return s.proofChronicle?.entries.find(
    (e) => e.fact === "bloodEdge" || e.fact === "bloodInk" || e.fact === "bloodHand",
  )?.fact;
}

export function bloodError(s: State, a: BloodAction) {
  if (a.choice === "bloodHand")
    return s.version >= 157 && Array.isArray(a.moves) && a.moves.length === 0
      ? ""
      : "交锋前可将验印手书交托案房";
  return (a.choice === "bloodInk" || a.choice === "bloodEdge") &&
    challengeInk(s, a.moves)?.outcome === "win"
    ? ""
    : "须先破俞枭刀势";
}

// An exchange of intent before blades touch. Only commit the winning sequence
// and the player's verdict together. No temporary vigor or supplies are saved.
export function challengeInk(s: State, moves: readonly Move[]) {
  if (s.realm === 2) return intentDuel(s, moves, attack, 202, 30);
}
