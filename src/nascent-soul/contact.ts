import { companionYears } from "../friend-journey/years";
import { friendOnJourney, friendPresence } from "../friend-journey/presence";
import type { State } from "../world";
/** Shared reliable-news boundary. No calendar event implies death or a breakthrough. */
export function companionContact(s: State) {
  const { known, elapsed, age, confirmedGolden, lifespan } = companionYears(s);
  const reliable =
    known &&
    age < lifespan &&
    !["missing", "shelter"].includes(s.foundationJourney.whereabouts);
  return {
    known,
    elapsed,
    age,
    lifespan,
    confirmedGolden,
    reliable,
    invitationCurrent: s.nascentSoul.contactedAt !== null && s.month-s.nascentSoul.contactedAt<=120 && (s.friendJourney?.startedAt == null || s.nascentSoul.contactedAt >= s.friendJourney.startedAt+18),
    availableForMeeting: !friendOnJourney(s),
    present:
      friendPresence(s) === "none" && reliable &&
      ["home", "returned", "rescued"].includes(s.foundationJourney.whereabouts),
  };
}
