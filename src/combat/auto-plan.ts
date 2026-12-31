import { isChainArt } from "./chain";
import { combatArts, combatArtHerbs, combatArtSetupError, type CombatArt } from "./arts";
import { availableStyle, styleScore } from "./style-decision";
import { moves, type BattleOutcome, type BattleState, type TurnExchange } from "./types";

export { availableStyle };
export type AutoStrategy = "aggressive" | "balanced" | "cautious" | "style";
export type AutoChoice = {
  id: string;
  concealed?: boolean;
  practicedResponse?: boolean;
  learns?: boolean;
  guardsWithHerb?: boolean;
  setup?: {reason:string;value:number};
  detail?: string;
  disabled?: boolean;
  warning?: string;
  forecast?: TurnExchange & { outcome?: BattleOutcome; counterRisk?: boolean };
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
export interface AutoSituation {
  /** Explicit continuous play accepts the risk of a losing move. Default safety stops are unchanged. */
  commitToEnd?: boolean;
  activeSchool?: "blade"|"breath"|"spring";
  units?: Pick<BattleState, "combatScale" | "enemyScale">;
  rules: AutoRules;
  playerMax: number;
  enemy: number;
  enemyMax: number;
  heavy?: boolean;
  main?: string | null;
  previous?: string;
}

const lossWeight = { aggressive: 0, balanced: 1, cautious: 2, style: 1 };
type Decision = { id: string; reason?: string };

// An unread exchange exposes availability and herb prices, never the outcome.
// Keep the player's sequence and standing orders ahead of school habits.
function byHabit(ready: ReadonlySet<string>, hp: number, strategy: AutoStrategy, planned?: string, s?: AutoSituation, practiced?: string): Decision | undefined {
  const pick = (...ids: string[]) => ids.find(id => ready.has(id));
  if (planned && !isChainArt(planned) && ready.has(planned)) return { id: planned };
  const low = !!s && hp * 10 <= s.playerMax * 3;
  const finish = !!s && s.enemy * 10 <= s.enemyMax * 3;
  const prior = s?.previous;
  const main = strategy === "style" ? s?.main : null;
  let id: string | undefined;
  if (low && s?.rules.recover) id = pick("vialStream", "springBloom", "guard");
  if (!id && s?.heavy && s.rules.defend) id = pick("guard", "bellWard");
  if (!id && finish && s?.rules.pursue) id = pick("swordRush", "strike");
  if (!id && practiced) id = pick(practiced);
  if (!id && s?.heavy && strategy !== "aggressive") id = pick("guard", "bellWard", "discern");
  if (!id && strategy === "aggressive") id = pick("swordRush", "strike");
  if (!id && strategy === "cautious") id = prior === "guard" ? pick("discern") : pick("guard", "discern");
  if (!id && main === "blade") id = prior === "strike" ? pick("discern") : pick("swordRush", "strike");
  if (!id && main === "spring") id = prior === "guard"
    ? pick(...(low ? ["springBloom"] : []), "releaseEdge", "strike")
    : pick("guard", "discern");
  if (!id && main === "breath") id = prior === "guard" ? pick("qiWave", "discern") : pick("guard", "discern");
  id ??= pick(prior === "guard" ? "strike" : "discern", "guard", "strike");
  return id ? { id, reason: "循势出招" } : undefined;
}

export function autoDecision(
  options: readonly AutoChoice[],
  hp: number,
  strategy: AutoStrategy,
  remainingHerbs: number,
  planned?: string,
  situation?: AutoSituation,
): Decision | undefined {
  if (!(hp > 0)) return undefined;
  if (options.some(o => o.concealed)) {
    const ready = new Set<string>();
    for (const { id, disabled, forecast } of options) {
      if (disabled || !forecast || !(forecast.herbs <= remainingHerbs) || (isChainArt(id) && id !== "releaseEdge")) continue;
      if (Object.hasOwn(moves, id) || Object.hasOwn(combatArts, id)) ready.add(id);
    }
    const lesson = options.find(o => o.practicedResponse && ready.has(o.id));
    const chosen = byHabit(ready, hp, strategy, planned, situation, lesson?.id);
    // Hazard checks may veto this one command. They must not rank alternatives.
    const option = options.find(o => o.id === chosen?.id);
    if (!option?.forecast || option.warning) return;
    if (situation?.commitToEnd) return chosen;
    if (option.forecast.outcome === "loss" || option.forecast.incoming >= hp) return;
    // Leave enough room to change course before a blind commitment, unless
    // the player explicitly queued it or chose an aggressive strategy.
    if (strategy !== "aggressive" && option.id !== planned && option.forecast.incoming * 4 >= hp * 3) return;
    return chosen;
  }
  const recover = situation?.rules.recover && hp * 10 <= situation.playerMax * 3;
  const defend = situation?.rules.defend && situation.heavy;
  const pursue = situation?.rules.pursue && situation.enemy * 10 <= situation.enemyMax * 3;
  const style = strategy === "style" && situation ? situation.activeSchool ?? availableStyle(situation.main, options) : undefined;
  // Convert only the realm units. A tough opponent's larger pool is real.
  const units = situation?.units;
  const lossScale = (units?.enemyScale ?? 1) / (units?.combatScale ?? 1);
  let best: { decision: Decision; priority: number; score: number; herbs: number; loss: number } | undefined;
  for (const { id, disabled, warning, forecast, setup, learns, guardsWithHerb } of options) {
    if (disabled || !forecast || !(forecast.herbs <= remainingHerbs)) continue;
    const art = Object.hasOwn(combatArts, id) ? combatArts[id as CombatArt] : undefined;
    const herbGuard=id==="herb" && guardsWithHerb && forecast.herbs>0;
    if (!art && !Object.hasOwn(moves, id) && !herbGuard) continue;
    // 接招只按本合实时报价应变，不套用手排优先级。换伤与背水留给玩家。
    if (isChainArt(id)) {
      if (id !== "drawEdge" && id !== "bankEdge" && id !== "releaseEdge" && id !== "shedForce") continue;
    } else if (id === planned) return { id };

    // 回气只在承受这一击后结算。策略无安全招式时交还手动操作。
    const { damage, incoming, healing, herbs } = forecast;
    if (warning || incoming >= hp || forecast.outcome === "loss") continue;
    const loss = incoming - healing;
    const guard = herbGuard || id === "guard" || art?.move === "guard";
    // 只在有可用招式时触发条件，否则继续尝试下一条。
    // 抢攻会引来额外反扑。若要赔掉三分之一气势，先找别的安全招，仍允许收尾和手排。
    const exposed = strategy !== "aggressive" && forecast.counterRisk && incoming * 3 >= hp;
    // A visible, safe finish is also available in a defensive stance.
    // Preserve explicit standing orders and the separate blind policy.
    const finish = forecast.outcome === "win" && (situation?.activeSchool ||
      (situation?.commitToEnd && !recover && !defend && !pursue));
    const priority = finish ? (learns && !herbs ? 5 : 4) : recover && healing > 0 ? 3 : defend && guard ? 2 : pursue ? 1 : exposed ? -1 : 0;
    if (best && priority < best.priority) continue;
    const tactic = !priority && style && situation ? styleScore(style, id, forecast, hp, situation) : undefined;
    const plan = tactic && setup && !exposed && forecast.outcome==="ongoing" && incoming*2<hp ? setup : undefined;
    const score = tactic ? tactic.score + (plan?.value ?? 0) + (learns && incoming*3<hp?0.06:0) : (priority === 3 ? -loss : priority === 1 ? damage
      : damage - lossWeight[strategy] * loss * lossScale);
    if (
      !best || priority > best.priority || score > best.score ||
      (score === best.score && herbs < best.herbs) ||
      (score === best.score && herbs === best.herbs && loss < best.loss)
    ) best = { decision: tactic ? { id, reason: plan?.reason ?? tactic.reason } : { id }, priority, score, herbs, loss };
  }
  if (!best && situation?.commitToEnd) {
    const ready = new Set(options.filter(o => !o.disabled && !o.warning && o.forecast && o.forecast.herbs <= remainingHerbs).map(o => o.id));
    return byHabit(ready, hp, strategy, planned, situation);
  }
  return best?.decision;
}

export function chooseAutoMove(...args: Parameters<typeof autoDecision>): string | undefined {
  return autoDecision(...args)?.id;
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
