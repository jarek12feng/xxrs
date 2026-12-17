import type { State } from "../../world";
import { heroArt, heroWalkSheet } from "../art";
/** Only the matching reviewed outfit; legacy female saves retain their static art. */
export function travelWalkSheet(s: Pick<State, "realm" | "social" | "age">): string | undefined {
  return heroWalkSheet(heroArt(s));
}
