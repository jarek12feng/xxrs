import { finishSpiritManual } from "./spirit-policy";
import { checkpointCache } from "./checkpoint-cache";
import { finishPactTrial } from "./foundation-pact-policy";
import { dispatch, validState, type Intent, type Gender, type Path, type State } from "../src/core";
import { cultivationProjection } from "../src/progression";
import { arrayRetreat } from "../src/retreat";
import { foundationStart, mistCheckpoint } from "./mist-checkpoint";
import { challenges } from "../src/foundation-journey/content";
import type { BattleId, JourneyAction } from "../src/foundation-journey/state";
import { findCombatRoute } from "./foundation-tactics-audit";

// Public commands from a controlled foundation fixture.
export function journeyPlayer(initial = mistCheckpoint(), useArray = false) {
  let state = initial,
    serial = 0;
  const send = (intent: Intent) => {
    let id: string;
    do {
      id = `foundation-check-${state.month}-${++serial}`;
    } while (state.seen.includes(id));
    const next = dispatch(state, { ...intent, id });
    if (!validState(next))
      throw new Error(`Invalid state after ${JSON.stringify(intent)}`);
    state = next;
    return state;
  };
  const act = (action: JourneyAction) =>
    send({ type: "foundationJourney", action });
  const cultivate = (target: number) => {
    if(target >= 400 && state.foundationJourney.growth.refined && state.secretPact.trial !== "complete") {
      finishPactTrial({get state(){return state;},send,act},true);
    }
    let guard = 0;
    while (state.foundationJourney.cultivation < target) {
      if (++guard > 100 || state.status !== "alive")
        throw new Error("Cultivation stalled or lifespan exhausted");
      const array = useArray ? arrayRetreat(state, "long", target) : null;
      if (array) {
        // Keep one short work assignment in hand for travel and field expenses.
        const work = Math.ceil((array.full.batchMonths * array.cost - state.stones) / array.wage) + 6;
        if (work > 0) {
          send({ type: "advance", activity: "work", months: Math.min(12, work) });
          continue;
        }
      }
      const plan = array?.plan ?? cultivationProjection(state, target);
      if (!plan.batchMonths) throw new Error("No cultivation time remains");
      const before = state.foundationJourney.cultivation;
      send({
        type: "advance",
        activity: "cultivate",
        months: plan.batchMonths,
        ...(array ? { spiritArray: true } : {}),
      });
      if (state.foundationJourney.cultivation <= before)
        throw new Error("Cultivation did not advance");
    }
  };
  const fight = (id: BattleId) => {
    if(id === "well" && state.social.gender === "male" && state.foundationJourney.heroine.purpose === "none")act({kind:"journeyPurpose",purpose:"longevity"});
    if(id === "application") finishSpiritManual({get state(){return state;},send});
    if(id === "application" && state.foundationJourney.inheritance !== "none")send({type:"equip",technique:state.foundationJourney.inheritance});
    if(id === "exit" && !state.foundationJourney.won.includes("application"))fight("application");
    cultivate(challenges[id].cultivation);
    while (state.injury) send({ type: "advance", activity: "rest", months: 1 });
    const cost = id === "frontier" && state.foundationJourney.growth.routes.frontier.choice === "careful"
      ? 0 : challenges[id].cost;
    while (state.stones < cost)
      send({ type: "advance", activity: "work", months: 3 });
    act({ kind: "battle", battle: id });
    if (!state.foundationJourney.duel) throw new Error(`Cannot start ${id}`);
    let plan = findCombatRoute(state);
    if (
      !plan &&
      state.foundationJourney.cultivation < challenges[id].stage * 200
    ) {
      // A public-command safe alternative to finding an exceptional cross-stage build.
      act({ kind: "withdraw" });
      cultivate(challenges[id].stage * 200);
      while (state.stones < cost)
        send({ type: "advance", activity: "work", months: 3 });
      act({ kind: "battle", battle: id });
      plan = findCombatRoute(state);
    }
    if (!plan) throw new Error(`No bounded-search route for ${id}`);
    for (const move of plan.moves) act({ kind: "move", move });
    if (!state.foundationJourney.won.includes(id))
      throw new Error(`Lost ${id}: ${state.foundationJourney.last}`);
  };
  return {
    get state() {
      return state;
    },
    send,
    act,
    cultivate,
    fight,
  };
}
export type CheckpointTechnique = "spring" | "blade" | "breath";
const foundationRoutes = checkpointCache<string>();
export function journeyCheckpoint(
  gender: Gender = "male",
  completed = false,
  path: Path = "wood",
  technique: CheckpointTechnique = "spring",
  seed = 42,
) {
  const play = () => replayJourney(mistCheckpoint(seed, path, gender), completed, technique);
  return seed === 42 ? foundationRoutes([gender, completed, path, technique].join('/'), play) : play();
}
export function replayJourney(initial: State, completed: boolean, technique: CheckpointTechnique, useArray = false) {
  const p = journeyPlayer(foundationStart(initial), useArray);
  if (!p.state.journey.known.includes(technique))
    p.send({ type: "learn", technique });
  p.send({ type: "equip", technique });
  if (!p.state.journey.known.includes("guard"))
    p.send({ type: "learn", technique: "guard" });
  p.send({ type: "equip", technique: "guard" });
  if (!completed) return p.state;
  p.act({ kind: "travel", destination: "ferry" });
  p.fight("well");
  p.act({ kind: "inherit", technique });
  p.fight("exit");
  p.act({ kind: "ferryOutcome", outcome: "escort" });
  p.cultivate(280);
  p.act({kind:"travel",destination:"snow"});
  p.act({kind:"routePrepare",route:"snow",method:"service"});
  p.act({kind:"routeChoose",route:"snow",choice:"careful"});
  p.fight("deer");
  while(p.state.herbs<6)p.send({type:"supplies"});
  p.act({kind:"routeProcess",route:"snow",method:"self"});
  if (initial.social.gender === "male") {
    p.act({kind:"travel",destination:"home"});
    p.act({kind:"mapPlan",plan:"public"});
    p.act({kind:"contact",contact:"letters"});
    p.act({kind:"depart"});
    p.cultivate(400);
    p.act({kind:"reunion"});
    p.act({kind:"expeditionPlan"});
  }
  p.cultivate(420);
  p.act({ kind: "travel", destination: "frontier" });
  p.act({ kind: "report" });
  p.act({ kind: "signal" });
  p.fight("frontier");
  p.act({ kind: "mentor" });
  p.fight("rescue");
  p.cultivate(500);
  p.act({ kind: "finish" });
  return p.state;
}
