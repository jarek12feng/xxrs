import { moves, type BattleOutcome, type CombatArt, type Move, type TurnExchange } from "../../combat";

export type ResolvedExchange = TurnExchange & {
  battle?: { hp: number };
  exchange?: { correct?: boolean; sourceArt?: string; imprintName?: string } & Partial<TurnExchange>;
  outcome?: BattleOutcome;
};

interface Reading extends TurnExchange {
  source?: string;
  remaining?: number;
  answered?: boolean;
  outcome?: BattleOutcome;
}
export interface ReviewedTurn extends Reading {
  name: string;
  art?: CombatArt;
  alternative?: Reading & { name: string };
}

function read(round: ResolvedExchange): Reading {
  const { damage, incoming, healing, herbs } = round;
  const source = [round.exchange?.sourceArt, round.exchange?.imprintName].filter(Boolean).join("、");
  return { damage, incoming, healing, herbs, ...(source ? { source } : {}), remaining: round.battle?.hp,
    answered: round.exchange?.correct, outcome: round.outcome };
}

/** Post-save presentation only. Never retain a battle, a game state or a resolver. */
export function reviewTurn(
  name: string, art: CombatArt | undefined, round: ResolvedExchange,
  base?: ResolvedExchange | null, label?: string,
  basic?: (move: Move) => ResolvedExchange | null,
): ReviewedTurn {
  const actual = { name, art, ...read(round) };
  if (art && base && label) return {
    ...actual, alternative: { name: label, ...read(base) },
  };
  // At a missed response, compare only a legal basic move from the original
  // position. Don't turn simultaneous trades, hidden rolls or special orders
  // into claims that a different move would win the encounter.
  if (!basic || art || actual.answered !== false || actual.outcome === "win") return actual;
  for (const move of Object.keys(moves) as Move[]) {
    if (moves[move] === name) continue;
    const other = basic(move);
    if (!other?.exchange?.correct || other.outcome === "loss") continue;
    if (other.damage <= actual.damage && (other.battle?.hp ?? 0) <= (actual.remaining ?? 0)) continue;
    return { ...actual, alternative: { name: moves[move], ...read(other) } };
  }
  return actual;
}

export function reviewStart(steps: ReviewedTurn[], highlight?: number) {
  const reversal = steps.findIndex(step => step.outcome === "win" && step.alternative?.outcome === "loss");
  if (reversal >= 0) return reversal;
  const missed = steps.findIndex(step => !step.art && step.alternative);
  if (missed >= 0) return missed;
  if (highlight && steps[highlight - 1]) return highlight - 1;
  return steps.reduce((index, step, i) =>
    step.incoming - step.healing > steps[index]!.incoming - steps[index]!.healing ? i : index, 0);
}
