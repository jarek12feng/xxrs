import { keepsHeart } from "./consequence";
import type { State } from "../../world";
import { resolveTurn, type Move } from "../../combat";
import { tacticalPreview, readiness } from "../../combat/game";
import { result } from "../../conclave/old-debt/record";
import { promotion } from "./record";

export const LIMIT = 6;
export function challenger(s: State) {
  const f = s.nascentJourney.fourth;
  const tide = f?.tide === "hold";
  const mark = result(s) === "lost";
  return {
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
export function heTell(s: State) {
  const f = s.nascentJourney.fourth,
    d = f?.duel;
  if (!d) return "";
  const way = promotion(s);
  if (d.turn === 1 && way === "wick")
    return "他反扣灯芯。是你亲手教他的回灯式，抢攻会被反震。真影在灯下。";
  if (d.turn === 1 && way === "mirror")
    return "碎镜照出两道掌影。贸然抢攻，便会击中自己的倒影。";
  return [
    "潮头比剑影先到。脚下木板已弯成了弓。",
    way === "pair"
      ? "他并起两道缆影，只有一道沾了水。"
      : "三道影子中只有一道踏碎了水光。",
    "他催潮过了头，袖下空出一线。",
  ][d.turn % 3]!;
}
export function heRound(s: State, move: Move) {
  const f = s.nascentJourney.fourth;
  if (!f?.duel) return null;
  const d = f.duel;
  const adjustments: {
    phase: "exchange";
    damage: number;
    incoming: number;
    note: string;
  }[] = [];
  const shift = (damage: number, incoming: number, note: string) =>
    adjustments.push({ phase: "exchange", damage, incoming, note });
  if (keepsHeart(f)) shift(7, -2, "潮心随你行功。");
  if (f.invitation === "race" && d.turn === 0) shift(16, 0, "你占住头潮。");
  if (f.invitation === "word" && d.turn === 1 && move === "discern")
    shift(18, -8, "信上的水线与灯影正好相合。");
  if (f.invitation === "oath" && f.tide !== "seize" && move === "guard")
    shift(0, -6, "同舟缆替你卸力。");
  if (
    d.turn === 1 &&
    move === "strike" &&
    ["wick", "mirror"].includes(promotion(s) ?? "")
  )
    shift(-20, 16, "贺崇借影反震。");
  const exchange = tacticalPreview(s, {
    battle: d,
    power: readiness(s, 1),
    encounter: challenger(s),
    move,
    effect: "none",
    useHerbs: false,
    adjustments,
  })!;
  return resolveTurn(d, exchange, { turnLimit: LIMIT, resolution: "journey" });
}
