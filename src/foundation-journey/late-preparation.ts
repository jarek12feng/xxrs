import { activityInterruption } from "../scene-activity";
import { pactTrialComplete } from "../secret-pact/state";
import { preferredTravelMode, travelLocation, travelQuote } from "../wayfaring/rules";
import type { State } from "../world";
import { battlePreparationMonths, challenges } from "./content";
import { growthQuote } from "./growth";
import { hasSteady } from "./growth-state";
import { foundationLateTarget } from "./middle-retreat";
import { journeyActionError } from "./progression";
import type { JourneyAction } from "./state";

const methods = [
  { method: "medicine", destination: "estate", label: "药庄 · 岑霁行功疗程", travelLabel: "前往晴川药庄" },
  { method: "practice", destination: "frontier", label: "古道 · 自行研习稳脉", travelLabel: "前往云外古道" },
] as const;

export function foundationSteadyOptions(s: State) {
  const q = s.foundationJourney;
  if (s.realm !== 1 || q.ferry < 4 || !q.growth.refined || !pactTrialComplete(s.secretPact) ||
    hasSteady(q) || activityInterruption(s)) return [];
  const ready = q.cultivation >= foundationLateTarget;
  const chosen = q.growth.steadyStudy;
  const trial = { kind: "battle", battle: "steady" } as const;
  const location = travelLocation(s);
  const available = methods.filter(({ method }) => chosen === "none" || chosen === method);
  available.sort((a, b) => Number(b.destination === location) - Number(a.destination === location));
  return available.map(row => {
    const { method, destination, travelLabel } = row;
    const study = { kind: "steadyStudy", method } as const;
    const here = location === destination;
    const mode = preferredTravelMode(s);
    const travel = here ? null : travelQuote(s, destination, mode);
    const cost = chosen === "none" ? growthQuote(s, study) : null;
    let action: JourneyAction;
    let label: string;
    if (travel) {
      action = { kind: "travel", destination, mode };
      label = travelLabel;
    } else if (chosen === "none") {
      action = study;
      label = method === "medicine" ? "请岑霁备好疗程" : "研习古道调息法";
    } else {
      action = trial;
      label = "开始调息考验";
    }
    return {
      ...row,
      months: (travel?.remaining ?? 0) + (cost?.months ?? 0) + battlePreparationMonths,
      canQuoteTravel: !travel || !travel.error,
      travelMonths: travel?.remaining ?? 0,
      stones: (cost?.stones ?? 0) + challenges.steady.cost,
      herbs: cost?.herbs ?? 0,
      chosen: chosen === method,
      next: ready ? { action, label, error: travel ? travel.error : journeyActionError(s, action) } : null,
    };
  });
}
