import type { State } from "../world";
import { retreatPlan } from "../retreat";
import { retreatRisks } from "../correspondence/retreat-risks";
import { pupilAt } from "../nascent-journey/pupils";
import { roadNews } from "./road-news";
export {roadNews};
export const pupilYears = [1, 20, 80] as const;

// Show only the reporter and the arrival time. The outcome belongs to the
// ordinary news feed, after the world really reaches that month.
export function retreatPause(s: State, horizon: number) {
  if (s.realm < 1 || horizon < 2 || s.status !== "alive" || s.pending) return;
  let months = horizon;
  let source = "";
  const consider = (at: number, name: string) => {
    const due = at - s.month;
    if (due > 0 && due < months) {
      months = due;
      source = name;
    }
  };
  const pupil = pupilAt(s);
  const taught = s.nascentJourney.oldSites?.lessons?.taughtAt;
  if (pupil && taught !== undefined) {
    for (const years of pupilYears)
      consider(taught + years * 12, pupil.name + "门下");
  }
  for (const event of roadNews(s)) consider(event.at, event.source);
  if (!source || retreatRisks(s, months).length) return;
  const plan = retreatPlan(s, "long", undefined, months);
  if (plan.batchMonths !== months || plan.stopsForMeeting || plan.stopsForStory)
    return;
  return { source, months, gain: plan.batchGain };
}
