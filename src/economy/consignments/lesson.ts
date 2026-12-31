import type { State } from "../../world";
import {
  applyTechnique,
  techniqueChangeError,
  techniqueCosts,
} from "../../techniques";

// The winning bid includes tuition. Only the herbs come from the student's
// inventory. The ordinary training rule owns ranks and prerequisites.
export function prepaidLesson(s: State, id: "guard" | "herb") {
  const lesson = { kind: "train", id } as const;
  const fee = techniqueCosts.train;
  const student = () => ({
    realm: s.realm,
    study: s.study,
    journey: s.journey,
    growth: s.growth,
    stones: fee.stones,
    herbs: s.herbs,
  });
  const prerequisite = techniqueChangeError(
    { ...student(), herbs: fee.herbs },
    lesson,
  );
  return {
    blocked: prerequisite || (s.herbs < fee.herbs ? "研修另须两株灵草" : ""),
    train() {
      const current = student();
      const { error } = applyTechnique(current, lesson);
      if (error) throw Error(error);
      s.herbs = current.herbs;
    },
  };
}
