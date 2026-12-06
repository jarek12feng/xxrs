import { expect } from "vitest";
import { dispatch, validState, type Intent, type State } from "../../src/core";
import { foundationStep } from "../../tools/foundation-playthrough";

type Ending = "self" | "gift" | "missed";

export function replayFoundationEndings(initial: State, idPrefix: string) {
  function advance(state: State, intent: Intent, step: number) {
    const next = dispatch(state, { ...intent, id: idPrefix + step });
    expect(validState(next)).toBe(true);
    return next;
  }

  let departure = initial;
  let step = 0;
  while (departure.pending?.kind !== "departure" && departure.status === "alive" && step < 400) {
    const intent = foundationStep(departure, true);
    expect(foundationStep(departure, false)).toEqual(intent);
    departure = advance(departure, intent, ++step);
  }
  expect(departure.pending?.kind).toBe("departure");

  function finish(ending: Ending) {
    let state = structuredClone(departure);
    let serial = step;
    while (!state.journey.settled && state.status === "alive" && serial < 400) {
      const intent = ending === "missed" && state.pending?.kind === "departure"
        ? { type: "choose", instanceId: state.pending.id, option: "stay" } as const
        : foundationStep(state, ending === "gift");
      state = advance(state, intent, ++serial);
    }
    expect(state.journey.settled).toBe(true);
    expect(state.story.choice).toBe(ending === "missed" ? "self" : ending);
    if (ending === "missed") expect(state.story.luchi).toBe("distant");
    return state;
  }

  return { self: finish("self"), gift: finish("gift"), missed: finish("missed") };
}
