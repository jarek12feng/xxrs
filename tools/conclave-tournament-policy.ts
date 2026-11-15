import type { State } from "../src/core";
import {
  conclaveArts,
  conclaveExchange,
  type ConclaveAction,
} from "../src/conclave/rules";
/** Audit policy only: compare real previews, including equipped/learned arts. */
export function tournamentMove(s: State): ConclaveAction {
  const actions: Extract<ConclaveAction, { kind: "move" }>[] = (
    ["guard", "strike", "discern"] as const
  ).map((move) => ({ kind: "move", move }));
  for (const art of conclaveArts(s))
    if (!art.error) actions.push({ kind: "move", move: art.move, art: art.id });
  const d = s.conclave.duel!;
  return actions
    .map((action) => {
      const q = conclaveExchange(s, action.move, true, action.art)!;
      return {
        action,
        score:
          q.incoming >= d.hp + q.healing
            ? -10000
            : q.damage >= d.enemy
              ? 10000
              : (q.damage + q.healing - q.incoming * 1.8) / (d.combatScale ?? 1),
      };
    })
    .sort((a, b) => b.score - a.score)[0]!.action;
}
