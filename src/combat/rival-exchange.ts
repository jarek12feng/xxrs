import type { SparOpponent } from "./creatures";
import type { State } from "../world";
import { tacticalPreview, type TacticalContext } from "./game";
import { correctResponse } from "./types";
import { flank } from "./flank";
import { duelExchange } from "./duel";
import { nextRival, rivalIntent } from "./rivals";

export function rivalExchange(s: State, name: string, context: TacticalContext, opponent?: SparOpponent) {
  const { battle, move, art, encounter, responseField } = context;
  const memory = battle.rival;
  const plan = rivalIntent(battle, name, battle.maxEnemy ?? encounter.hp, opponent);
  if (!memory || !plan) {
    const old = tacticalPreview(s, context);
    return old && { ...old, intent: undefined, resultText: undefined, rival: undefined };
  }
  const answered =
    correctResponse(encounter, battle.turn, move) ||
    (!art && !!responseField && flank(battle, responseField)?.gap === move);
  // Pay before the player's hit so the lethal check also suppresses retaliation and herb use.
  const cost = Math.min(battle.enemy - 1, (plan.skill.bloodCost ?? 0) * (battle.enemyScale ?? 1));
  const contact = cost ? { ...battle, enemy: battle.enemy - cost } : battle;
  const result = duelExchange(
    plan,
    contact,
    { move, art: art?.id, answered, intercept: !!context.interrupted },
    ({ power, armor, interrupted }) => {
      // Correctly handling the scene's tell also deflects the extra force of a committed attack.
      const force = answered ? Math.min(power, 0) : power;
      return tacticalPreview(s, {
        ...context,
        battle: contact,
        interrupted: context.interrupted ?? interrupted,
        encounter: { ...encounter, attack: encounter.attack + force },
        adjustments: armor
          ? [
              ...(context.adjustments ?? []),
              { phase: "exchange", damage: -armor, incoming: 0, note: armor > 0 ? "对手卸去了部分劲力。" : "对手收招露隙。" },
            ]
          : context.adjustments,
      });
    },
  );
  if (!result) return null;
  return {
    ...result,
    ...(cost
      ? {
          damage: result.damage + cost,
          note: `对方燃血 ${cost}。` + result.note,
          resultText: `燃血 ${cost} · ` + result.resultText,
        }
      : {}),
    rival: nextRival(memory, result.dueling, move, art?.id),
  };
}
