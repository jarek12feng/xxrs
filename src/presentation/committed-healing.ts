import type { BattleState } from "../combat";

type Result = {
  battle: BattleState;
  outcome: string;
  herbs: number;
  healing: number;
};

/** The submitted command alone is not evidence of recovery. Match the resolved
 * turn to the saved battle, including cases where incoming damage hid the heal. */
export function committedHealing(
  round: Result | null | undefined,
  live: Pick<BattleState, "hp" | "enemy" | "turn"> | null | undefined,
  spent: number,
) {
  if (!round || round.battle.hp <= 0 || !round.healing) return;
  if (!live) return round.outcome !== "ongoing" ? round.healing : undefined;
  const { turn, hp, enemy } = round.battle;
  if (round.outcome === "ongoing" && live.turn === turn && live.hp === hp &&
      live.enemy === enemy && spent === round.herbs) return round.healing;
}
