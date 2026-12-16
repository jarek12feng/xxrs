import type { Adventure } from "../adventure";
import { senseLimit } from "../spirit/profile";
import type { State } from "../world";

export const rescueLimit = 12;
export const rescueBoost = 3;
export const methodName = { medicine: "避瘴药", guide: "归绳", ward: "护体" };
export type RescueMethod = keyof typeof methodName;

export function canRelayCord(a: Adventure) {
  return a.step === "shrine" && a.method === "guide" && !a.ready && !a.rescue;
}

/** The final method pays once, when the player settles the herb garden. */
export function rescueGrowth(s: State, method: RescueMethod) {
  const effect = {
    medicine: { stat: "study", name: "辨药心得", amount: 1, cap: 4, source: "从配药中学到" },
    guide: { stat: "sense", name: "神识", amount: 1, cap: senseLimit(s.realm, s.spirit), source: "与陆迟分工练就观察力，" },
    ward: { stat: "foundation", name: "根基", amount: 2, cap: 24, source: "护体实践使" },
  } as const;
  const {stat, name, amount, cap, source} = effect[method];
  const gain = Math.max(0, Math.min(cap - s[stat], amount));
  const text = name + (gain ? " +" + gain : "已满");
  return { stat, gain, text, receipt: source + text + "（上限 " + cap + "）。" };
}
