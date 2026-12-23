import { ferryTravel } from "../outer-sea/ferry-travel";
import { retreatPlan } from "../retreat";
import { actionError, type State } from "../world";
import {
  tideDepartureDeadline,
  tideKnown,
  tideQuote,
  tideSchedule,
} from "./index";

/** A voluntary shorter session, only where the learned tide table is visible.
 * The player still has to visit the quay and choose a survey after waking. */
export function tidePause(s: State, planned: number) {
  if (
    s.status !== "alive" ||
    s.realm !== 2 ||
    !tideKnown(s) ||
    ferryTravel(s)?.months !== 0
  )
    return;
  const cycle = tideSchedule(s.month);
  if (s.tideSurvey.edition >= cycle.edition) return;
  const left = tideDepartureDeadline(cycle.closes, "careful") - s.month - 1;
  if (left < 0) return;
  if (s.month >= cycle.opens) {
    const shallow = tideQuote(s, "careful");
    const deep = tideQuote(s, "deep");
    return { kind: "open" as const, left, shallow, deep };
  }
  const months = cycle.opens - s.month;
  if (
    months > planned ||
    !Number.isSafeInteger(planned) ||
    actionError(s, "cultivate")
  )
    return;
  const pause = retreatPlan(s, "long", undefined, months);
  if (pause.batchMonths !== months) return;
  return {
    kind: "wait" as const,
    months,
    gain: pause.batchGain,
    exitAge: pause.exitAge,
    remaining: pause.remainingAtExit,
    misses: planned > left,
    cost: tideQuote(s, "careful").cost,
  };
}
