import { draw } from "../combat/random";
import type { State } from "../world";
import { bought, type Lot } from "./fortune";
import { knows } from "./holdings";

// The same consignment is described on the invitation and under the hammer.
// Looking again or taking a commission must never roll a different seal.
const cases = ["ore", "map", "scroll"] as const;
export function sealedLot(s: State) {
  const first = draw(s.birthSeed ?? s.high!.started);
  return cases[Math.floor(draw(first.seed).value * cases.length)]!;
}
export function appraisal(s: State, k: Lot) {
  if (k !== "ore" && k !== "map" && k !== "scroll") return "";
  const real = sealedLot(s);
  if (s.estate?.history?.lot[k]) return real === k ? "匣底藏有雷篆" : "空印";
  if (knows(s, "keptRune") || s.sense >= 36)
    return real === k ? "七纹回环，是真印" : "断纹，空印";
  // The matching school recognises its own craft even with low perception.
  const craft = { blade: "ore", breath: "map", spring: "scroll" } as const;
  const known = craft[s.journey.main as keyof typeof craft];
  if (known === k) return real === k ? "本门手法，可认出真印" : "本门手法，可认出空印";
  return real === known ? "空印" : "印下有雷光，真假难分";
}
export function carriesScript(s: State) {
  return bought(s, sealedLot(s));
}
