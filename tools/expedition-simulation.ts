import { seekerStep } from './initiation-policy';
import { foundationStep } from "./foundation-playthrough";
import { createGame, dispatch, validState, type State, type Intent, type Path, type Aptitude, type AdventureAction, type RoadAction } from "../src/core";
import { encounters } from "../src/expedition/content";
export function expeditionSession(
  seed = 42,
  path: Path = "wood",
  aptitude: Aptitude = "insightful",
) {
  const player = expeditionPlayer(createGame("护送验收", path, seed, aptitude), 0);
  const { send } = player;
  for (const action of [
    "inspect",
    "depart",
    "medicine",
    "prepare",
    "depart",
    "trail",
    "challenge",
    "return",
  ] as AdventureAction[])
    send({ type: "adventure", action });
  for(let i=0;i<6;i++){const step=seekerStep(player.state);if(!step)break;send(step);}
  send({ type: "learning", choice: path === "sword" ? "blade" : "spring" });
  // The opening medicine route is available to both paths through its own preparation.
  for (const action of ["thanks", "market", "talk", "accept"] as RoadAction[])
    send({ type: "road", action });
  send({ type: "supplies" });
  for (const action of [
    "accept:cart",
    "step:cart:ropes",
    "step:cart:wait",
  ] as const)
    send({ type: "shortLoop", action });
  for (const action of ["deliver", "pass", "inspect", "camp"] as RoadAction[])
    send({ type: "road", action });
  return player;
}

function expeditionPlayer(state: State, id: number) {
  const path = state.path;
  function send(intent: Intent) {
    if (++id > 800) throw Error("Simulation did not converge");
    state = dispatch(state, { ...intent, id: `expedition-sim-${id}` });
    // 药车短差占去两月，渡口的开场会议会在这之后落月；脚本玩家先应约，再继续原来的操作。
    if (intent.type === "expedition" && state.pending) {
      while (state.pending && id < 800) {
        const step = foundationStep(state);
        if (!step) break;
        state = dispatch(state, { ...step, id: `expedition-sim-${++id}` });
      }
      state = dispatch(state, { ...intent, id: `expedition-sim-${++id}` });
    }
    if (!validState(state))
      throw Error(`Invalid state after ${JSON.stringify(intent)}`);
    if (state.expedition.cleared > 0 && !state.expedition.duel && !state.pending && !state.journey.learning.relic) {
      state = dispatch(state, { type: "learning", choice: path === "sword" ? "sword" : "vial", id: `expedition-gift-${++id}` });
    }
    return state;
  }
  function resolve() {
    while (state.pending) send(foundationStep(state));
  }
  function prepare() {
    while (!state.journey.settled) send(foundationStep(state));
    while (state.injury) send({ type: "advance", activity: "rest", months: 3 });
    while (state.sense < 6)
      send({ type: "advance", activity: "meditate", months: 1 });
    while (state.study < 2)
      send({ type: "advance", activity: "study", months: 1 });
    while (state.stones < 80) send({type:"advance",activity:"work",months:12});
    while (state.foundation < 6) send({ type: "prepare", kind: "retreat" });
  }
  function fight(correct = true) {
    for (let i = 0; state.expedition.duel && i < 12; i++) {
      const d = state.expedition.duel,
        e = encounters[state.expedition.cleared]!;
      const needed = e.pattern[d.turn % e.pattern.length]!;
      send({
        type: "expedition",
        action: correct ? needed : needed === "strike" ? "guard" : "strike",
      });
    }
  }
  return {
    get state() {
      return state;
    },
    fork: () => expeditionPlayer(structuredClone(state), id),
    send,
    prepare,
    resolve,
    fight,
  };
}
export function balanceSample() {
  const rows: {
    path: Path;
    aptitude: Aptitude;
    seed: number;
    cleared: number;
    adventureMonths: number;
    netStones: number;
    injury: number;
  }[] = [];
  for (const path of ["wood", "sword"] as Path[])
    for (const aptitude of ["sturdy", "insightful", "perceptive"] as Aptitude[])
      for (let seed = 1; seed <= 10; seed++) {
        const p = expeditionSession(seed, path, aptitude);
        p.prepare();
        const start = p.state;
        p.send({ type: "expedition", action: "accept" });
        p.send({ type: "expedition", action: "enter" });
        p.fight();
        p.send({ type: "expedition", action: "studyArray" });
        p.send({ type: "expedition", action: "enter" });
        p.fight();
        rows.push({
          path,
          aptitude,
          seed,
          cleared: p.state.expedition.cleared,
          adventureMonths: p.state.month - start.month,
          netStones: p.state.stones - start.stones,
          injury: p.state.injury,
        });
      }
  return rows;
}
if (typeof process !== "undefined" && process.argv.includes("--run"))
  console.log(JSON.stringify(balanceSample(), null, 2));
