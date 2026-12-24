import type { Intent, State } from "../src/core";
import { nascentJourneyQuote } from "../src/nascent-journey/rules";

// Historical routes used survey months to cover a shortfall. After array relief
// this action disappears if the player can already pay the full installation.
export function surveyAlreadyFunded(s: State, c: Intent) {
  return c.type === "nascentJourney" && c.action.kind === "surveyFull" &&
    !nascentJourneyQuote(s, "fundFull").error;
}
