import { ferryTravel } from "../outer-sea/ferry-travel";
import { activityInterruption } from "../scene-activity";
import { passageTotal } from "../wayfaring/passage";
import type { State } from "../world";
import { conclaveEdition } from "./calendar";
import { conclaveQuote } from "./rules";

/** The known route to the court, including a saved outbound passage if there is one. */
export function conclaveTravel(
  s: State,
): { months: number; waitUntil: number | null } | null {
  const first = conclaveEdition(s, 1);
  if (
    !first ||
    !s.goldenCore.farShore ||
    s.lizhao.location !== "away" ||
    activityInterruption(s, { allowWhileMoored: true })
  )
    return null;
  if (s.conclave.location === "court" && !s.wayfaring.passage)
    return { months: 0, waitUntil: null };

  const fromFerry = s.outerSea.location === "ferry";
  const firstLeg = fromFerry ? 0 : ferryTravel(s)?.months ?? null;
  if (firstLeg === null) return null;
  const arrivalAtFerry = s.month + firstLeg;
  const departure = Math.max(
    arrivalAtFerry,
    first.openAt - passageTotal(s, "conclave:visit"),
  );
  const toCourt = conclaveQuote(
    {
      ...s,
      month: departure,
      age: s.age + departure - s.month,
      outerSea: { ...s.outerSea, location: "ferry" },
      wayfaring: fromFerry ? s.wayfaring : { ...s.wayfaring, passage: null },
    },
    { kind: "visit" },
  );
  return toCourt.error
    ? null
    : {
        months: firstLeg + toCourt.months,
        waitUntil: departure > arrivalAtFerry ? departure : null,
      };
}
