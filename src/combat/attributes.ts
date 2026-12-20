import type { Move } from "./types";

interface Attributes {
  root: number;
  wisdom: number;
  study: number;
  mastery: number;
  effectiveSense: number;
}

function tier(value: number, steps: readonly number[]) {
  const index = steps.findIndex(step => value < step);
  return { value, bonus: index < 0 ? steps.length : index, next: index < 0 ? undefined : steps[index] };
}

/** Base units, shared by the character sheet and correctly timed active arts. */
export function artTraining(a: Attributes) {
  return {
    guard: a.root >= 8 ? 2 : 0,
    discern: a.wisdom >= 8 ? 2 : 0,
    study: tier(a.study, [2, 4]),
    mastery: tier(a.mastery, [4, 8, 12]),
    sense: tier(a.effectiveSense, [8, 15, 24, 42, 60]),
  };
}

export function artResponse(training: ReturnType<typeof artTraining>, move: Move) {
  switch (move) {
    case "guard":
      return { damage: 0, protection: training.guard, source: "根骨" };
    case "strike":
      return { damage: training.mastery.bonus, protection: 0, source: "剑意" };
    case "discern":
      return {
        damage: training.discern + training.study.bonus,
        protection: training.sense.bonus,
        source: training.discern ? (training.study.bonus ? "悟性与心得" : "悟性") : "心得",
      };
  }
}
