import type { State } from "../world";

// Only a confirmed letter can extend the period of reliable personal contact.
export function companionYears(s: State) {
  const known = s.social.met && s.social.metMonth !== null;
  const elapsed = known ? Math.max(0, s.month - s.social.metMonth!) : 0;
  const age = (s.social.gender === "male" ? 24 : 26) * 12 + elapsed;
  const goldenAt = (
    s.goldenStory as typeof s.goldenStory & {
      companionGoldenAt?: number | null;
    }
  )?.companionGoldenAt;
  const confirmedGolden =
    known &&
    typeof goldenAt === "number" &&
    Number.isSafeInteger(goldenAt) &&
    goldenAt >= s.social.metMonth! &&
    goldenAt <= s.month;
  const lifespan = (confirmedGolden ? 500 : 200) * 12;
  return { known, elapsed, age, confirmedGolden, lifespan };
}
