import type { State } from "../../world";
import { married } from "../../ties/record";

// A favour does not erase a broken pact or replace the scene with Su.
export function northernFavor(s: State) {
  if (s.social.gender !== "male" || married(s) || s.secretPact.aggressor !== "none") return;
  if (s.foundationJourney.cliff?.turns?.includes("he")) return "rope";
  if (s.secretPact.outcome === "yield") return "jade";
}
