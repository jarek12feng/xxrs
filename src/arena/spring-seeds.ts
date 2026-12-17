import type { State } from "../world";
import { raceOwner } from "./pei-path";

// Gong's cart needs a full circuit before the seeds in the shaft take root.
// This is knowledge, not another copy of the four herbs he won.
export function springRoots(s: State) {
  const entry = s.social.arena.races?.spring;
  return (
    !!entry && s.month >= entry.month + 9 && raceOwner(s, "spring") === "peer"
  );
}
