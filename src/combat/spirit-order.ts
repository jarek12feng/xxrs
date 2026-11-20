import type { Move } from "./types";

export const spiritOrders = {
  rest: "留念",
  shelter: "护念守身",
  anchor: "护念守标",
  echo: "映隙",
  field: "定域",
} as const;
export type SpiritOrder = keyof typeof spiritOrders;
export interface SpiritPool {
  points: number;
  echo: boolean;
  field: number;
}
export const freshSpirit = (): SpiritPool => ({
  points: 4,
  echo: false,
  field: 0,
});
export function validSpirit(v: unknown): v is SpiritPool {
  const p = v as SpiritPool | undefined;
  return (
    !!p &&
    Number.isInteger(p.points) &&
    p.points >= 0 &&
    p.points <= 6 &&
    typeof p.echo === "boolean" &&
    Number.isInteger(p.field) &&
    p.field >= 0 &&
    p.field <= 1
  );
}
const costs: Record<SpiritOrder, number> = {
  rest: 0,
  shelter: 2,
  anchor: 2,
  echo: 2,
  field: 3,
};
export function orderReason(
  p: SpiritPool,
  order: SpiritOrder,
  growth: number,
  site: boolean,
) {
  if (!Object.hasOwn(spiritOrders, order)) return "没有这种副令。";
  if ((order === "field" || order === "anchor") && !site)
    return "眼前没有阵眼。";
  if (order === "field" && growth < 1200) return "元婴后期方能定域。";
  if (order === "echo" && growth < 600) return "元婴中期方能分念映隙。";
  return p.points < costs[order] ? "这一合的神念不足。" : "";
}
export function spiritExchange(
  p: SpiritPool,
  order: SpiritOrder,
  move: Move,
  correct: boolean,
) {
  return {
    pool: {
      points: Math.min(6, p.points - costs[order] + 1),
      echo: order === "echo" && move === "discern" && correct,
      field: order === "field" ? 1 : 0,
    },
    counter: p.echo && move === "strike" ? 1.2 : 1,
    body: order === "shelter" ? 0.7 : 1,
    anchor: order === "anchor" ? 0.7 : 1,
    held: order === "field" || p.field > 0,
  };
}
