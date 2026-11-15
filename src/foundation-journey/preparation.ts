import type { State } from "../world";
import { retreatPlan } from "../retreat";
import { challenges, rankIds } from "./content";
import { maleMainline } from "./heroine";
import { hasSteady } from "./growth-state";
import { pactTrialComplete } from "../secret-pact/state";

function mainlineTarget(s: State) {
  const q = s.foundationJourney;
  if (!q.growth.refined) return 200;
  if (!pactTrialComplete(s.secretPact)) return 0;
  if (q.cultivation < 400) return 400;
  if (!hasSteady(q)) return 0;
  if (!q.condensation) return 500;
  return q.won.includes("culmination") ? 600 : 0;
}
export function journeyPreparation(s: State, board = false) {
  const q = s.foundationJourney;
  if (
    s.status !== "alive" ||
    s.realm !== 1 ||
    s.pending ||
    s.social.scene ||
    s.social.arena.duel ||
    s.expedition.duel ||
    q.duel
  )
    return null;
  const nextRank = rankIds[q.board.wins.length];
  const hasBattle = board
    ? !!nextRank
    : q.ferry === 1 ||
      q.ferry === 2 ||
      q.rescue === 2 ||
      q.rescue === 3 ||
      (q.condensation && !q.won.includes("culmination")) ||
      (["estate", "snow"] as const).some(
        (side) => q.location === side && q.sides[side].step === 1,
      );
  const needsHerbs = hasBattle && s.journey.main === "spring" && s.herbs < 4;
  const target = board
    ? nextRank
      ? challenges[nextRank].stage * 200
      : 0
    : q.ferry === 2
      ? challenges.exit.stage * 200
      : q.ferry >= 4
        ? !q.growth.refined
          ? 200
          : maleMainline(s)
            ? mainlineTarget(s)
            : q.rescue < 3
              ? 240
              : q.rescue === 3
                ? challenges.rescue.stage * 200
                : !q.condensation
                  ? 600
                  : 0
        : 0;
  const missing = Math.max(0, target - q.cultivation);
  const forecast = retreatPlan(s, "regular", target);
  const months = forecast.batchMonths;
  return {
    optionalBattle: board || q.ferry === 2 || q.rescue === 3,
    target,
    missing,
    months,
    gain: forecast.batchGain,
    forecast,
    injury: s.injury,
    restMonths: Math.min(12, s.injury),
    needsHerbs,
    needsFunds: s.stones < (needsHerbs ? 12 : 4),
  };
}
