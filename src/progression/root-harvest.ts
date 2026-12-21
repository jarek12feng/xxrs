import type { State } from "../world";

// Both methods draw on a single living root. Sale and the actual voyage
// leave it intact. Keep the quote independent of which panel is opened first.
export const sharedRoot = 60;
export function rootHarvest(s: State) {
  if (
    s.realm !== 3 ||
    !s.nascentJourney.confluence ||
    s.daoLineage?.form !== "spring" ||
    s.journey.main !== "spring" ||
    (s.fieldPractice?.nascent && s.fieldPractice.nascent.form !== "spring")
  )
    return;
  return {
    picked: s.daoLineage.practice?.root === true,
    withdrawn: s.fieldPractice?.nascent?.choice === "retreat",
  };
}
