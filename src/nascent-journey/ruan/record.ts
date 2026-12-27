import type { State } from "../../world";
import type { Move } from "../../combat";
import { fateLetterId, rivalFate } from "../../conclave/old-debt/fate";
import { properCause, type Cause } from "../../ties/record";

export const actions = {
  ruanTrace: "取药泥，合验两道旧痕",
  ruanBout: "接下阮芷的问剑帖",
  ruanGuard: "守住灯心",
  ruanDiscern: "辨出收势",
  ruanStrike: "反点剑脊",
  ruanStop: "收剑暂别",
  ruanAlly: "合署传谱，与阮芷结盟",
  ruanSolo: "留招自修，谢绝同行",
  ruanAdmit: "署名认下追击，交两宗公议",
  ruanPart: "归还剑帖，就此别过",
} as const;
export type RuanMove = keyof typeof actions;
export const turns = {
  ruanGuard: "guard",
  ruanDiscern: "discern",
  ruanStrike: "strike",
} as const;
export function isRuan(k: string): k is RuanMove {
  return Object.hasOwn(actions, k);
}
export function isExchange(k: string): k is keyof typeof turns {
  return Object.hasOwn(turns, k);
}
export const ruanSites = Object.fromEntries(
  Object.keys(actions).map((k) => [k, ["ferry"]]),
) as Record<RuanMove, ["ferry"]>;
export interface RuanRecord {
  opened: number;
  trace?: "wax" | "sword";
  bout?: "won" | "lost" | "left";
  duel?: import("../sword-exchange").SwordDuel;
  end?: "ally" | "solo" | "admit" | "part";
  decided?: number;
}
export function duelDeath(s: State) {
  const w = s.nascentJourney?.war;
  return s.social.gender === "male" && !!w && (w.feud === "slain" || w.feud === "honor" || w.feud === "ambush");
}
export function usedArray(s: State) {
  const w = s.nascentJourney?.war;
  return w?.feud === "ambush" || w?.borrowed === true;
}
export function cause(s: State): Cause | "duel" | undefined {
  if (s.realm !== 3 || !s.nascentSoul?.thunder?.cleared) return;
  if (duelDeath(s)) return "duel";
  const known = s.ties?.loss;
  if (known) return known.cause;
  const letters = s.correspondence?.letters;
  if (!Array.isArray(letters) || !letters.some((l) => l?.id === fateLetterId))
    return;
  const fate = rivalFate(s);
  if (fate) return properCause(s) ?? ("storm" in fate ? "storm" : undefined);
}
export const inherited = (s: State) =>
  s.conclave.rival?.wick?.choice === "teach";
export const waxCost = (s: State) =>
  s.ties?.loss?.proof === "record"
    ? 1
    : inherited(s) || s.ties?.loss?.proof === "testify"
      ? 2
      : 3;
export function opponent(s: State) {
  return {
    name: "阮芷",
    hp: inherited(s) ? 296 : 264,
    attack: inherited(s) ? 64 : 60,
    realm: 2 as const,
    stage: 3,
    pattern: ["guard", "discern", "strike"] as const,
  };
}
export const boutMoves: Record<Move, RuanMove> = {
  guard: "ruanGuard",
  discern: "ruanDiscern",
  strike: "ruanStrike",
};
export function available(s: State) {
  const j = s.nascentJourney;
  return (
    j.location === "ferry" &&
    !j.travel &&
    !j.ending.snapshot &&
    s.nascentSoul.ability === "done" &&
    s.status === "alive" &&
    !!cause(s)
  );
}
export function choices(s: State): RuanMove[] {
  const r = s.nascentJourney.ruan;
  if (r?.end) return [];
  if (r?.duel) return ["ruanGuard", "ruanStrike", "ruanDiscern", "ruanStop"];
  const out: RuanMove[] = [];
  if (!r?.trace) out.push("ruanTrace");
  if (r?.bout !== "won") out.push("ruanBout");
  if (r?.trace) out.push(cause(s) === "betray" || usedArray(s) ? "ruanAdmit" : "ruanAlly");
  if (r?.bout === "won") out.push("ruanSolo");
  return [...out, "ruanPart"];
}
export function ruanError(s: State, k: RuanMove) {
  if (!available(s) || !choices(s).includes(k)) return "此刻无法回应剑帖";
  if (s.nascentJourney.boat.lifted) return "先把船首残刃按回鞘中";
  if (k === "ruanTrace" && s.herbs < waxCost(s))
    return "灵草还缺 " + (waxCost(s) - s.herbs) + " 株，也可接帖辨招";
  return "";
}
