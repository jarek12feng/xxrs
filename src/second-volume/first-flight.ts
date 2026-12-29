import type { State } from "../world";
import { inlandTravel } from "../wayfaring/routes";
import { travelProfile } from "../wayfaring/profile";
import { travelSpeeds } from "../wayfaring/geography";

// This is the first *long* flight. Even a legacy arrival at the oath without
// a recorded lesson has already flown the ridge in the opening chapter.
export function ferryFlight(s: State) {
  const traveler = travelProfile(s);
  if (s.realm === 1 && s.second?.scene === "oath")
    traveler.speeds.flight ??= travelSpeeds.foundationFlight;
  const quote = inlandTravel.plan({
    from: "home",
    to: "ferry",
    mode: "flight",
    traveler,
  });
  if (!quote.ok) throw new Error(quote.error);
  return quote.plan;
}
