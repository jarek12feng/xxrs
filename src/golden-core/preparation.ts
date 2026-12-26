import type { State } from "../world";
import { goldenBreakthroughError } from "../progression/breakthrough";
import { formationMonths } from "./lineage";

export function medicineRoute(s: State) {
  const t = s.sectContest;
  const garden = s.foundationJourney.cultivation < 400
    ? "凝练灵元、修至筑基后期，便可赴凝露药圃取凝露芝心。"
    : "可赴凝露药圃取凝露芝心。";
  if (s.journey.branch === "none" || t.stage === "unheard" || t.claimed >= 2) return garden;
  if (t.stage === "finished" && t.best >= 2) return "内比已得两胜，可回师门领取凝露芝心。";
  return garden + "师门内比两胜也可获授一份。";
}

/** Short directions for a cultivator already at the foundation cap. */
export function formationPreparation(s: State) {
  const g = s.goldenCore;
  const block = goldenBreakthroughError(s);
  if (!s.foundationJourney.epilogue) return s.foundationJourney.location === "home"
    ? "在窗下卸下行囊，收束这段筑基行旅。" : "回听松行前居，在窗下卸下行囊。";
  if (g.champion === "pending") return block + "。";
  if (!g.pills) {
    if (!g.medicine) return medicineRoute(s);
    return s.study >= 2 ? "凝露芝心已备，可亲自炼丹或委托丹师。" : "凝露芝心已备，可委托丹师，或将心得修至 2 后亲自炼丹。";
  }
  if (g.site === "none") return g.havenCredit ? "凝丹丹药已备，可领取师门所赠灵地。" : "凝丹丹药已备，先租用静室或修复旧灵穴。";
  if (block) return block + "。";
  if (s.limit - s.age <= formationMonths) return `凝丹需闭关 ${formationMonths} 个月，余寿不足以出关。`;
  if (s.foundationJourney.location !== "home") return "丹药与灵地已备，回听松行前居叩关。";
  return g.guard
    ? `丹药、灵地与护持已齐，可叩关。耗丹药一枚及已备护持，闭关 ${formationMonths} 个月。`
    : `丹药与灵地已齐，可叩关，也可先备护持。耗丹药一枚，闭关 ${formationMonths} 个月。`;
}
