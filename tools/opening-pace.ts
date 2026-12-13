import { createGame, dispatch, type State, type Intent } from "../src/core";
import { foundationStep } from "./foundation-playthrough";
import { encounters } from "../src/expedition/content";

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
  for (const action of ["thanks", "market", "talk", "accept"] as const) send({ type: "road", action });
  const commission = game;
  for (const action of ["accept:sort", "step:sort:apart", "step:sort:pick"] as const) send({ type: "shortLoop", action });
  const paid = game;
  send({ type: "road", action: main === "spring" ? "preserveMedicine" : "deliver" });
  const joined = game;
  if (train) {
    send({ type: "shortLoop", action: "accept:ledger" });
    for (let i = 0; game.shortLoops.work && i < 6; i++) {
      if (game.pending) send(foundationStep(game));
      else send({ type: "shortLoop", action: game.shortLoops.work.step ? "step:ledger:omit" : "step:ledger:source" });
    }
    send({ type: "supplies" });
    send({ type: "trainTechnique", technique: main });
  }
  const packed = game;
  send({ type: "road", action: "pass" });
  send({ type: "expedition", action: "accept" });
  for (let i = 0; !game.expedition.duel && i < 4; i++)
    send(game.pending ? foundationStep(game) : { type: "expedition", action: "enter" });
  const escort = game;
  const pattern = encounters[0]!.pattern;
  for (let i = 0; game.expedition.duel && i < 12; i++)
    send({ type: "expedition", action: pattern[game.expedition.duel.turn % pattern.length]! });
  return { steps, practice, commission, paid, joined, packed, escort, finish: game };
}
