import type { Move } from "../combat";
import type { Path } from "./state";

export const ascensionAge = 601 * 12;

export const pathClue = {
  none: "",
  force: "强攻开隙，连攻反震，转守卸力",
  earth: "守住阵眼，再借脉还击",
  mind: "辨真收念，识破来招再进身",
};

// The small world rehearses the same choices as the actual threshold.
// Supply the engine with terrain modifiers, including the cost of a missed read.
export function crossingStyle(
  path: Path,
  gate: string,
  move: Move,
  expected: Move,
  turn: number,
  previous: Move | "",
  shift: (damage: number, incoming: number, note: string) => void,
) {
  const read = expected === move;
  if (path === "force") {
    if (move === "strike")
      shift(
        gate === "split" ? 28 : 20,
        previous === "strike" ? 15 : 4,
        previous === "strike" ? "崩纹反震" : "破界开锋",
      );
    else if (previous === "strike" && move === "guard")
      shift(9, -18, "回锋卸震");
    else if (gate === "split") shift(8, 0, "开天");
  }
  if (path === "earth") {
    if (move === "guard") shift(-3, -16, "定住阵眼");
    else if (previous === "guard") shift(22, -9, "借脉反击");
    else if (gate === "protect" || turn === 0) shift(0, -9, "地脉承震");
  }
  if (path === "mind") {
    if (move === "discern") shift(read ? 24 : 5, read ? -22 : -6, "照见本念");
    else if (previous === "discern" || read) shift(10, -8, "真念归身");
    else if (move === "strike") shift(-8, 5, "虚影牵心");
  }
}
