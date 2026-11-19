import type { State } from "../core";
import { previewEquipment } from "../equipment";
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
  const withoutSword = move === "strike" && game.journey.equipped === "sword"
    ? tacticalPreview({ ...game, journey: { ...game.journey, equipped: null } }, context)
    : null;
  const firstSword = move === "strike" && game.journey.main === "blade" && !game.realm && !game.journey.relics.sword
    ? previewEquipment(game, [{kind: "acquire", id: "sword"}, {kind: "equip", id: "sword"}])
    : null;
  const withFirstSword = firstSword && !firstSword.error ? tacticalPreview(firstSword.next, context) : null;
  return { basic, actual, needsHerb, supplied, withoutSword, withFirstSword };
}
