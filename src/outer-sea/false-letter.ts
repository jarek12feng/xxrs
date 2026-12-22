import { intentDuel } from "../proof-chronicle/intent-duel";
import type { Move } from "../combat";
import type { State } from "../world";

export type BloodAction = {
  kind: "blood";
  choice: "bloodEdge" | "bloodInk";
  moves: Move[];
};
export const bloodLimit = 6;
const attack = [
  ["discern", "灯下三人同时拔刀，只有一人的靴底在滴水。"],
  ["guard", "刀刃贴着石阶上撩，身后就是墙。"],
  ["strike", "袖弩落在地上，他伸手去捞，肋下空了。"],
  ["discern", "他将刀光印在水上。三道寒光，两道没有影子。"],
  ["guard", "连环刀从两肋兜了回来，退路已断。"],
  ["strike", "绳扣扯住刀柄，俞枭空门大开。"],
] as const;

export function bloodRecord(s: State) {
  return s.proofChronicle?.entries.find(
    (e) => e.fact === "bloodEdge" || e.fact === "bloodInk",
  )?.fact;
}

// An exchange of intent before blades touch. Only commit the winning sequence
// and the player's verdict together. No temporary vigor or supplies are saved.
export function challengeInk(s: State, moves: readonly Move[]) {
  if (s.realm === 2) return intentDuel(s, moves, attack, 202, 30);
}
