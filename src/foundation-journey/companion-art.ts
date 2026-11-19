import type { State } from "../world";
import { reunionCompanionPresent } from "./presence";

/** Choose the companion and clothing for the saved scene. */
export function foundationCompanionArt(s: State, performance?: "work" | "travel") {
  const q = s.foundationJourney;
  if (s.social.gender === "female") return "/art/companionship/yinzhaochuan-travel.webp";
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
  if (q.location === "frontier" && q.rescue === 4) return shared("travel");
  return shared(q.heroine.map === "none" ? "work" : "travel");
}
