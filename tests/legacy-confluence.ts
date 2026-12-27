import { migrateSave, type State } from "../src/core";
import { beforeCrossing } from "./legacy-world";

// Archived command sequences were timed for characters already at 1200
// before v128. Load that checkpoint through the real migration path.
export function legacyLateArrival(s: State) {
  if (
    s.nascentJourney.growth.cultivation !== 1200 ||
    !s.nascentJourney.confluence
  )
    throw Error("Expected first arrival at late Nascent");
  const old = beforeCrossing(s);
  delete old.tideLetters;
  delete old.birthSeed;
  delete old.nascentJourney.confluence;
  return migrateSave({ ...old, version: 127 });
}
