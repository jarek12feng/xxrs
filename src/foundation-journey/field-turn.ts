import type { State } from "../world";
import { expectedMove } from "./tactics";
import { frontierResponses } from "./frontier-current";
import { loopBeat, type Move, type CombatAdjustment } from "../combat";
import type { BattleId } from "./state";
import { interruption } from "../turning-point/encounter";

const traces: Partial<Record<BattleId, string>> = {
  well: "旧刻缝灌满寒水",
  application: "阵光倒卷，封住旧脉",
  estate: "旧渠满溢，灵流回撞",
  frontier: "石足压实旧落点",
  rescue: "旧支点正往下塌",
};

// Only a missed return down the covered line is intercepted. A legal
// secondary response (e.g. the frontier fork) is still safe.
export function exposedLine(s: State) {
  const d = s.foundationJourney.duel;
  if (
    s.realm !== 1 ||
    d?.ruleset !== 2 ||
    !d.combatScale ||
    !d.rhythm ||
    d.rhythm.length < 2 ||
    interruption(d)
  )
    return;
  const cue = traces[d.id];
  if (!cue) return;
  const pair = d.rhythm.slice(-2);
  // Reading the same fading marks already has its own cost at the well.
  const predictable =
    !(d.id === "well" && pair === "dd") &&
    (d.rhythm.length === 2 || !!loopBeat(d.rhythm));
  const move = pair[0] === "s" ? "反击" : pair[0] === "g" ? "守势" : "辨影";
  return {
    pair,
    cue: predictable ? cue : undefined,
    warning: predictable ? cue + "，" + move + "失准会遭反噬。" : "",
  };
}

export function channelTurn(
  s: State,
  pair: string,
  move: Move,
): CombatAdjustment | undefined {
  if (new Set(pair + move[0]).size !== 3) return;
  // Only the school pivot receives the bonus, and only on a real opening.
  const base = { phase: "exchange", whenCorrect: true } as const;
  switch (s.journey.main) {
    case "blade":
      if (move === "strike")
        return {
          ...base,
          damage: 13,
          incoming: 0,
          note: "剑走空脉，剑锋穿过两重余劲，伤害 +13。",
        };
      break;
    case "spring":
      if (move === "guard")
        return {
          ...base,
          damage: 4,
          incoming: -12,
          note: "回根结壁，借余劲护住心脉，伤害 +4、承伤 −12。",
        };
      break;
    case "breath":
      if (move === "discern")
        return {
          ...base,
          damage: 8,
          incoming: -6,
          note: "分念归窍，牵开暗劲倒引灵压，伤害 +8、承伤 −6。",
        };
  }
}

export function fieldSound(s: State, move: Move) {
  const line = exposedLine(s);
  if (!line) return;
  const hit = frontierResponses(s)?.includes(move) ?? expectedMove(s) === move;
  if (!hit)
    return line.cue && line.pair[0] === move[0] ? "bronze-crack" : undefined;
  if (channelTurn(s, line.pair, move))
    return (
      {
        strike: "edge-flight",
        guard: "vine-return",
        discern: "mirror-breath",
      } as const
    )[move];
}
