import { combatArts, type Move } from "../combat";
import type { State } from "../world";
import { mortalCombatRisk } from "../mortality";
import { seaBattleTell } from "./retreat-rehearsal";
import { seaOpeningDuel, seaRound } from "./rules";

const moves: Record<Move, string> = { guard: "守势", strike: "反击", discern: "辨影" };

export function canReviewInnerVault(s: State) {
  return s.status === "alive" && s.realm === 2 && s.outerSea.location === "ferry" &&
    s.outerSea.cleared === 1 && !s.outerSea.duel && !!s.outerSea.innerReview;
}

/** Historical facts stay apart from a what-if exchange with today's equipment and supplies. */
export function innerVaultReview(s: State) {
  const review = s.outerSea.innerReview;
  if (!review || !canReviewInnerVault(s)) return null;
  const actual = review.kind === "round" ? review : null;
  const duel = actual?.frame ?? seaOpeningDuel(s, 2);
  const example = { ...s, outerSea: { ...s.outerSea, duel } };
  const choices = (["guard", "strike", "discern"] as const).map(move => {
    const turn = seaRound(example, move)!;
    return {
      move,
      label: moves[move],
      exchange: turn.exchange,
      left: turn.battle.hp,
      risk: mortalCombatRisk(turn, { timeout: "十六合未破阵，将伤退" }),
    };
  });
  const openingNote = review.kind === "opening" && review.rounds > 0
    ? `上次交锋的旧记止于第 ${review.rounds} 合，可用眼下行装试试入内府时的第一招。`
    : "你在石卫落招前撤回。可用眼下行装试试入内府时的第一招。";
  return {
    actual: actual ? {
      round: actual.frame.turn + 1,
      label: actual.art ? combatArts[actual.art].name : moves[actual.move],
      matched: actual.matched,
      incoming: actual.incoming,
      remaining: actual.remaining,
    } : null,
    openingNote,
    tell: seaBattleTell(duel),
    choices,
  };
}
