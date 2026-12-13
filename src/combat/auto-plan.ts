import { combatArts, combatArtHerbs, combatArtSetupError, type CombatArt } from "./arts";
import { moves, type BattleOutcome, type TurnExchange } from "./types";

export type AutoStrategy = "aggressive" | "balanced" | "cautious";
export type AutoChoice = {
  id: string;
  disabled?: boolean;
  warning?: string;
  forecast?: TurnExchange & { outcome?: BattleOutcome };
};
export type AutoRules = { recover: boolean; defend: boolean; pursue: boolean };
export const maxSequence = 18;

/** The cursor is derived from committed turns since Start, never from timer ticks. */
export function sequenceIndex(length: number, repeatFrom: number | null, elapsed: number) {
  if (elapsed < 0 || !length) return -1;
  if (elapsed < length) return elapsed;
  if (repeatFrom === null || repeatFrom < 0 || repeatFrom >= length) return -1;
  return repeatFrom + ((elapsed - length) % (length - repeatFrom));
}
interface AutoSituation {
  rules: AutoRules;
  playerMax: number;
  enemy: number;
  enemyMax: number;
  heavy?: boolean;
}

const lossWeight = { aggressive: 0, balanced: 1, cautious: 2 };

export function chooseAutoMove(
  options: readonly AutoChoice[],
  hp: number,
  strategy: AutoStrategy,
  remainingHerbs: number,
  planned?: string,
  situation?: AutoSituation,
): string | undefined {
  if (!(hp > 0)) return undefined;
  const recover = situation?.rules.recover && hp * 10 <= situation.playerMax * 3;
  const defend = situation?.rules.defend && situation.heavy;
  const pursue = situation?.rules.pursue && situation.enemy * 10 <= situation.enemyMax * 3;
  let best: { id: string; priority: number; score: number; herbs: number; loss: number } | undefined;
  for (const { id, disabled, warning, forecast } of options) {
    if (disabled || !forecast || !(forecast.herbs <= remainingHerbs)) continue;
    if (id === planned) return id;

    // 回气只在承受这一击后结算。策略无安全招式时交还手动操作。
    const { damage, incoming, healing, herbs } = forecast;
    if (warning || incoming >= hp || forecast.outcome === "loss") continue;
    const loss = incoming - healing;
    const guard = id === "guard" || (Object.hasOwn(combatArts, id) && combatArts[id as CombatArt].move === "guard");
    // 只在有可用招式时触发条件，否则继续尝试下一条。
    const priority = recover && healing > 0 ? 2 : defend && guard ? 1 : 0;
    if (best && priority < best.priority) continue;
    const score = priority === 2 ? -loss : !priority && pursue ? damage : damage - lossWeight[strategy] * loss;
    if (
      !best || priority > best.priority || score > best.score ||
      (score === best.score && herbs < best.herbs) ||
      (score === best.score && herbs === best.herbs && loss < best.loss)
    ) best = { id, priority, score, herbs, loss };
  }
  return best?.id;
}

/** 起手后的基础守势是否耗草视当合承伤而定，只预留确定要用的草。 */
export function reservedHerbs(ids: readonly string[]): number {
  return ids.reduce((sum, id) => sum + (Object.hasOwn(combatArts, id) ? combatArtHerbs(id as CombatArt) : 0), 0);
}

export function openingProblem(ids: readonly string[], previous: string, repeatFrom: number | null = null): string {
  // 空字符串是开局尚未出招，undefined 表示上一合由策略临场决定。
  let prior: string | undefined = previous;
  for (const [index, id] of ids.entries()) {
    if (!id) {
      prior = undefined;
    } else if (Object.hasOwn(moves, id)) {
      prior = id;
    } else {
      if (!Object.hasOwn(combatArts, id)) return `第${index + 1}合：未知招式`;
      const art = id as CombatArt;
      const error = prior === undefined ? "" : combatArtSetupError(art, prior);
      if (error) return `第${index + 1}合 · ${combatArts[art].name}：${error}`;
      prior = combatArts[art].move;
    }
  }
  if (repeatFrom !== null && prior !== undefined) {
    const next = ids[repeatFrom];
    if (next && Object.hasOwn(combatArts, next)) {
      const error = combatArtSetupError(next as CombatArt, prior);
      if (error) return `循环接回第${repeatFrom + 1}招 · ${error}`;
    }
  }
  return "";
}
