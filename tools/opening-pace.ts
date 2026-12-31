import { createGame, dispatch, type State, type Intent } from "../src/core";
import { foundationStep } from "./foundation-playthrough";

// Replay commands only. No save edits, simulated clicks or conversion to playtime.
export function openingRun(main: "spring" | "blade" | "breath", train: boolean) {
  let game = createGame("陆知微", "wood", 42, "insightful", "female");
  const steps: { input: Intent; game: State }[] = [];
  function send(input: Intent) {
    const next = dispatch(game, { ...input, id: "opening-" + (steps.length + 1) });
    if (next === game) throw Error("Blocked at " + steps.length + " " + JSON.stringify(input));
    game = next;
    steps.push({ input, game });
  }
  while (!game.journey.learning.book && steps.length < 30) {
    const action = foundationStep(game);
    send(action.type === "learning" ? { ...action, choice: main, equip: true } : action);
  }
  const practice = game;
  if (game.story.stage === "unmet")
    send({ type: "advance", activity: "cultivate", months: 3 });
  if (game.pending?.kind === "meeting") send(foundationStep(game));
  if (train) send({ type: "trainTechnique", technique: main });
  return { steps, practice, finish: game };
}
