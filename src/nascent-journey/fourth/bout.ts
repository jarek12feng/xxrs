import type { State } from "../../world";
import { result } from "../../conclave/old-debt/record";

export const LIMIT = 6;
export function challenger(s: State) {
  const f = s.nascentJourney.fourth;
  const tide = f?.tide === "hold";
  const mark = result(s) === "lost";
  return {
    name: "贺崇（第四舟）",
    realm: 3 as const,
    stage: 0,
    hp:
      314 +
      (f?.reply === "regret" ? 18 : 0) +
      (tide ? 52 : 0) +
      (mark ? 18 : 0),
    attack: 66 + (tide ? 4 : 0) + (mark ? 2 : 0),
    pattern: ["guard", "discern", "strike"] as const,
  };
}
