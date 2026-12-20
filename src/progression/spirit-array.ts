import type { State } from "../world";
import { monthlyWorkIncome } from "../preparation-rates";
import { spiritReadiness } from "../spirit/profile";

type Practitioner = Pick<State, "realm" | "path" | "wisdom" | "study" | "sense" |
  "spirit" | "mastery" | "foundation" | "stones">;

/** The array is hired for one retreat only. A trained sword gains speed,
 * while solid roots cut a wood cultivator's consumption. */
export function spiritArray(s: Practitioner) {
  const wood = s.path === "wood";
  const thrift = wood ? Math.min(4, Math.floor(s.foundation / 6)) : 0;
  const edge = wood ? 0 : Math.min(3, Math.floor(s.mastery / 4));
  const control = Math.min(6, Math.floor(spiritReadiness(s).effectiveSense / 6));
  const insight = (s.wisdom >= 8 ? 2 : 0) + s.study;
  const wage = monthlyWorkIncome(s);
  const cost = Math.ceil(wage * (20 - thrift) / 100);
  const bonus = 45 + 3 * (control + insight) + edge * 9 + (s.realm === 0 ? thrift * 4 : 0);
  return { cost, bonus, affordable: Math.floor(s.stones / cost), wage, thrift, edge, control, insight };
}
