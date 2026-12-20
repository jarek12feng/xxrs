import {
  journeyCheckpoint,
  journeyPlayer,
  replayJourney,
  type CheckpointTechnique,
} from "./foundation-journey-checkpoint";
import { dispatch, validState, type Gender, type State } from "../src/core";
import { goldenQuote, type GoldenAction } from "../src/golden-core/rules";
import { checkpointCache } from "./checkpoint-cache";

import { mistCheckpoint } from "./mist-checkpoint";
const condensationStates = checkpointCache<string>();

export function condensationCheckpoint(
  main: CheckpointTechnique = "spring",
  gender: Gender = "male",
  useArray = false,
) {
  return condensationStates(`${main}:${gender}:${useArray}`, () => {
    const path = main === "blade" ? "sword" : "wood";
    const p = journeyPlayer(
      useArray ? replayJourney(mistCheckpoint(42, path, gender), true, main, true)
        : journeyCheckpoint(gender, true, path, main),
      useArray,
    );
    p.fight("culmination");
    p.cultivate(600);
    p.act({ kind: "travel", destination: "home" });
    p.act({ kind: "epilogue" });
    return p.state;
  });
}
export function goldenPlayer(initial: State) {
  let state = initial,
    serial = 0;
  const act = (action: GoldenAction) => {
    const error = goldenQuote(state, action).error;
    if (error) throw new Error(`${action.kind}: ${error}`);
    const next = dispatch(state, {
      type: "goldenCore",
      action,
      id: `golden-check-${state.month}-${++serial}`,
    });
    if (!validState(next))
      throw new Error(`Invalid state after ${action.kind}`);
    state = next;
    return state;
  };
  return {
    get state() {
      return state;
    },
    act,
  };
}
