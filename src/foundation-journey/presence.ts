import type { State } from "../world";
import { resourceRoutes } from "./growth-state";

/** The first shared survey precedes handing over the map; later solo visits do not summon her. */
export function routeCompanionPresent(s: State) {
  const q = s.foundationJourney;
  return (
    s.realm === 1 &&
    s.status === "alive" &&
    s.social.gender === "male" &&
    !q.duel &&
    s.secretPact.site === "away" &&
    q.heroine.meeting !== "none" &&
    q.heroine.map === "none" &&
    ["home", "returned", "rescued"].includes(q.whereabouts) &&
    resourceRoutes.some(
      (route) => q.location === route && q.growth.routes[route].prepared,
    )
  );
}

/** The agreed meeting is visible once due; talking still commits the reunion. */
export function reunionCompanionPresent(s: State) {
  const q = s.foundationJourney;
  return s.realm === 1 && s.status === "alive" && s.social.gender === "male" &&
    s.secretPact.site === "away" && !q.duel && q.location === "home" &&
    q.heroine.meeting !== "none" && q.whereabouts === "away" && !q.reunion &&
    q.departedAt !== null && s.month >= q.departedAt + 3;
}
