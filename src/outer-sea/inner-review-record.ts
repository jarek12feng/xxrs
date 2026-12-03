import { combatArts, type CombatArt, type Move } from "../combat";
import type { OuterSea, SeaDuel } from "./state";

export type InnerReview =
  | { kind: "opening"; rounds: number }
  | {
      kind: "round";
      frame: SeaDuel;
      move: Move;
      art?: CombatArt;
      matched: boolean;
      incoming: number;
      remaining: number;
    };

export function validInnerReview(o: OuterSea) {
  const review = o.innerReview;
  if (!review || o.cleared !== 1 || !o.prepared)
    return false;
  const int = (n: unknown, low: number, high: number) =>
    Number.isSafeInteger(n) && Number(n) >= low && Number(n) <= high;
  if (review.kind === "opening")
    return o.duel === null && int(review.rounds, 0, 15);
  if (review.kind !== "round" ||
    !["guard", "strike", "discern"].includes(review.move) ||
    (review.art !== undefined && (typeof review.art !== "string" || !Object.hasOwn(combatArts, review.art) || combatArts[review.art].move !== review.move)) ||
    typeof review.matched !== "boolean") return false;
  const d = review.frame;
  if (!d || d.depth !== 2 || !int(d.turn, 0, 15) ||
    !["", "guard", "strike", "discern"].includes(d.effect) ||
    (o.duel && (o.duel.depth !== 2 || d.turn >= o.duel.turn))) return false;
  if (d.combatScale === undefined) {
    if (d.enemyScale !== undefined || d.maxHp !== undefined || d.maxEnemy !== undefined) return false;
  } else if (![1, 10, 100, 1000].includes(d.combatScale) || ![1, 10, 100, 1000].includes(d.enemyScale ?? 0) ||
    !int(d.maxHp, d.hp, 1e9) || !int(d.maxEnemy, d.enemy, 1e9)) return false;
  return int(d.hp, 1, 300 * (d.combatScale ?? 1)) &&
    int(d.enemy, 1, 300 * (d.enemyScale ?? 1)) &&
    int(review.incoming, 0, 1e9) &&
    int(review.remaining, Math.max(1, d.hp - review.incoming), d.maxHp ?? 300);
}

/** Retain the most recent mistimed action, or one real action when all matched. */
export function rememberInnerRound(o: OuterSea, frame: SeaDuel, result: {
  move: Move;
  art?: CombatArt;
  matched: boolean;
  incoming: number;
  remaining: number;
}) {
  const earlier = o.innerReview;
  if (result.matched && earlier?.kind === "round" && !earlier.matched) return;
  o.innerReview = { kind: "round", frame: { ...frame }, ...result };
}
