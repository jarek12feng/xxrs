import type { BattleState, Move, TurnExchange } from "../../combat";
import { combatUnit } from "../../combat";
import type { Imprint } from "./record";

const strength = 5;
const cap = strength * combatUnit(2);
export const technique = {
  trail: { name: "踏雪寻踪", rule: `首合辨影，次合反击得手，额外造成至多${cap}点伤害。` },
  pulse: { name: "续脉残篇", rule: `首合守势，次合正确应对且双方仍能再战，回气至多${cap}点。` },
};
type Duel = BattleState & { effect: string };
export function snowTell(art: Imprint | undefined, d: Duel) {
  if (!art || d.turn > 1) return "";
  if (d.turn === 0)
    return art === "trail" ? "落脚时，鞋尖挑起的尘土有如雪院微雪。" : "腕间一紧，正如贺崇按住寸关时。";
  if (d.effect === "discern" && art === "trail") return "雪痕未散，反击若中可借步追身。";
  if (d.effect === "guard" && art === "pulse") return "腕脉方温，应对得当可续一口气。";
  return "";
}

// Follow-up only against human opponents. Both the preview and settlement use this same quote.
export function snowExchange<T extends TurnExchange & { correct: boolean; note: string }>(
  art: Imprint | undefined,
  d: Duel,
  move: Move,
  q: T,
): T {
  if (!art || d.turn !== 1 || !q.correct) return q;
  const limit = strength * (d.combatScale ?? 1);
  if (art === "trail" && d.effect === "discern" && move === "strike") {
    const extra = Math.min(limit, d.enemy - q.damage);
    if (extra > 0)
      return { ...q, damage: q.damage + extra, note: q.note + `踏雪寻踪，循足印追身，伤害 +${extra}。` };
  }
  if (art === "pulse" && d.effect === "guard" && d.hp > q.incoming && d.enemy > q.damage) {
    const healed = Math.min(limit, (d.maxHp ?? d.hp) - d.hp + q.incoming - q.healing);
    if (healed > 0)
      return { ...q, healing: q.healing + healed, note: q.note + `续脉残篇接上前势，回气 +${healed}。` };
  }
  return q;
}
