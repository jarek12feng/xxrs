import { executeBattleAction, startRealmBattle, type Move } from "../combat";
import { tacticalPreview, readiness } from "../combat/game";
import { earnedName } from "../techniques/earned";
import type { State } from "../world";

export function intentDuel(
  s: State,
  moves: readonly Move[],
  attack: readonly (readonly [Move, string])[],
  hp: number,
  power: number,
) {
  if (!Array.isArray(moves) || moves.length > attack.length) return;
  let battle = startRealmBattle(s, readiness(s).hp, hp);
  let previous = "none",
    outcome: "ongoing" | "win" | "loss" = "ongoing",
    note = "",
    technique: string | undefined;
  for (const move of moves) {
    if (outcome !== "ongoing" || !["guard", "strike", "discern"].includes(move))
      return;
    const expected = attack[battle.turn]![0];
    const turn = executeBattleAction(
      battle,
      0,
      { turnLimit: attack.length, resolution: "journey" },
      () =>
        tacticalPreview(s, {
          battle,
          move,
          effect: previous,
          useHerbs: false,
          encounter: { attack: power, hp: hp, pattern: [expected] },
          counterplay: { foe: "human", realm: s.realm },
        }),
    );
    if (!turn) return;
    previous = move;
    battle = turn.battle;
    outcome = turn.outcome;
    technique = earnedName(turn.exchange.note);
    note =
      (move === expected ? "破招" : "失手") +
      " · 削势 " +
      turn.damage +
      " · 承伤 " +
      turn.incoming +
      (technique ? " · " + technique : "");
  }
  const next = attack[battle.turn];
  return {
    battle,
    previous,
    outcome,
    note,
    technique,
    tell: next?.[0],
    clue: next?.[1],
  };
}
