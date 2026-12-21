import type { State } from "../src/core";
import {
  knockTraits,
  trialCombatPower,
} from "../src/nascent-journey/ending-combat";
import { trialScore } from "../src/nascent-journey/ending-state";

/** Build the frozen pre-v127 forecasts when using a new walk to test older layouts. */
export function restoreOldForecast(state: State) {
  const e = state.nascentJourney.ending;
  const k = e.snapshot!;
  delete k.knockRules;
  delete k.gateLimit;
  Object.assign(
    k,
    knockTraits(k.foundation, k.sense, true),
    trialCombatPower({ ...state, injury: k.injury }, undefined, true),
  );
  e.rounds.forEach((round, i) => {
    round.score = trialScore(k, i, round.operation);
  });
}
