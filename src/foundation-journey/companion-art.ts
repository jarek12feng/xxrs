import type { State } from "../world";
import { reunionCompanionPresent } from "./presence";

/** Existing Su Wanning poses, selected by the scene rather than save age. */
export function foundationCompanionArt(s: State, performance?: "work" | "travel") {
  const q = s.foundationJourney;
  const shared = (pose: string) => `/art/companionship/shentinglan-${pose}.webp`;
  const chapter = (pose: string) => `/art/foundation-journey/shentinglan-${pose}.webp`;
  if (performance) return shared(performance);
  if (q.location === "home") {
    if (q.growth.refined && q.heroine.map === "none") return shared("disagree");
    if (q.bond === "covenant") return chapter("vow");
    if (q.reunion || q.epilogue || reunionCompanionPresent(s)) return chapter("reunion");
    if (q.heroine.map !== "none") return shared("travel");
    if (q.inheritance !== "none") return chapter("growth");
    return shared("work");
  }
  if (q.location === "frontier" && q.rescue === 4) return chapter("reunion");
  return shared(q.heroine.map === "none" ? "work" : "travel");
}
