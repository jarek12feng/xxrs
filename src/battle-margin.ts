/** A decisive, unhurried win returns a small, bounded gain.
 *
 * This is a projection rule next to `battle-conclusion.ts`: it reads an already
 * settled battle snapshot and never decides win/loss, costs or the turn engine.
 * Command owners call it once, on the winning turn, with the same readiness the
 * battle started from; the reward is capped so it cannot substitute for training
 * or make repeated farming worthwhile.
 */
export interface MarginBattle {
  hp: number;
  turn: number;
}

export type BattleMargin = "clean" | "steady" | null;

/** 心得 is a knowledge track capped at 4 by the adventure and study rules. */
export const MARGIN_STUDY_CAP = 4;

export function battleMargin(
  battle: MarginBattle,
  maxHp: number,
  turnLimit: number,
): BattleMargin {
  if (battle.hp <= 0 || maxHp <= 0 || turnLimit <= 0) return null;
  const health = Math.min(1, battle.hp / maxHp);
  const quick = battle.turn * 2 <= turnLimit;
  if (health >= 0.6 && quick) return "clean";
  if (health >= 1 / 3 || battle.turn * 10 <= turnLimit * 7) return "steady";
  return null;
}

/** Mutates only the study counter on a command-owned draft and returns the line to show.
 *
 * 心得 is the one track this can safely feed: it is capped at 4, does not enter
 * battle costs, and is spent on real gates (炼丹、识阵、问法), so a clean win
 * buys insight rather than currency. Past the cap nothing further is paid.
 */
export function grantMarginReward(
  s: { study: number },
  battle: MarginBattle,
  maxHp: number,
  turnLimit: number,
): string {
  const tier = battleMargin(battle, maxHp, turnLimit);
  if (!tier) return "";
  const percent = Math.round(Math.min(1, battle.hp / maxHp) * 100);
  if (tier === "clean" && s.study < MARGIN_STUDY_CAP) {
    s.study += 1;
    return `收势干净：${battle.turn} 合内了结，气势尚余 ${percent}%，心得 +1。`;
  }
  return "";
}
