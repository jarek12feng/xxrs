import type { State } from "../core";
import { activeCombatScale } from "../combat";
import { tacticalPreview } from "../combat/game";
import type { Move } from "../expedition/content";

/** Pure practice projection. Hypothetical herbs never reach the command or save. */
export function practiceComparison(game: State, move: Move) {
  const unit = activeCombatScale(game);
  const context = {
    move,
    encounter: { hp: 100, attack: 12, pattern: ["guard" as const] },
    battle: { hp: 16 * unit, enemy: 100 * unit, turn: 0, combatScale: unit, enemyScale: unit },
    effect: "",
    arrayCore: false,
  };
  const basic = tacticalPreview(
    { ...game, journey: { ...game.journey, main: null } },
    context,
  );
  const actual = tacticalPreview(game, context);
  const needsHerb = game.journey.main === "spring" && game.herbs === 0;
  const supplied = needsHerb
    ? tacticalPreview({ ...game, herbs: 1 }, context)
    : null;
  return { basic, actual, needsHerb, supplied };
}
