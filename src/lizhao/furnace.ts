import type { Move } from "../combat";
import type { Lizhao } from "./state";

// The puppet changes its footing only when enough of the black tide is
// following the player's last move. No separate combo or charge to persist.
const currents = {
  press: {
    tide: "guard",
    tell: "傀儡收拢石瓣，石臂沿你方才出手的方向压下。黑沫齐齐扑向袖口。",
  },
  draw: {
    tide: "discern",
    tell: "你护住丹田，傀儡却松开了石臂。袖上的黑沫被抽成细线，直连它胸口的炉轮。",
  },
} as const;
export type FurnaceCurrent = keyof typeof currents;

export function furnaceCurrent(d: Lizhao["duel"]): FurnaceCurrent | undefined {
  if (d?.kind !== "inner" || !d.turn || d.toxin < 40) return;
  if (d.effect === "strike") return "press";
  if (d.effect === "guard") return "draw";
}

export const furnaceTell = (current: FurnaceCurrent) => currents[current];

// Pressing can be turned aside, but never prevents the ordinary poison cost.
// Only poison actually expelled on the inward current can strike the furnace.
export function turnFurnace(current: FurnaceCurrent | undefined, move: Move, before: number, after: number, scale: number) {
  if (current === "press" && move === "guard")
    return { deflected: true, damage: 0, contact: "你将石臂的冲劲卸进池里，黑沫却黏在了袖口。", note: "借池水卸尽此合冲劲，积毒照计。" };
  if (current === "draw" && move === "discern") {
    const spent = Math.max(0, before - after);
    return { deflected: false, damage: spent * scale, contact: "你顺着细线逼出潮毒，炉轮里传来一阵碎响。", note: `倒灌入炉的毒息 ${spent}，反冲劲力 ${spent * scale}。` };
  }
}
