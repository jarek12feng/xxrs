import { seekerStep } from "./initiation-policy";
import { checkpointCache } from "./checkpoint-cache";
import { foundationStep } from "./foundation-playthrough";
// Pure public-command checkpoint shared by tests and the local browser preview.
import {
  createGame,
  dispatch,
  validState,
  type Intent,
  type RoadAction,
  type AdventureAction,
  type Gender,
  type Path,
  type Aptitude,
} from "../src/core";
type RescueChoice = "roots" | "supplies";
const mistRoutes = checkpointCache<string>();
export function mistCheckpoint(
  seed = 42,
  path: Path = "wood",
  gender: Gender = "male",
  stopAtPass = false,
  rescueChoice: RescueChoice = "supplies",
) {
  const play = () => replayMistCheckpoint(seed, path, gender, stopAtPass, rescueChoice);
  return seed === 42 ? mistRoutes([path, gender, stopAtPass, rescueChoice].join('/'), play) : play();
}
export function replayMistCheckpoint(
  seed = 42,
  path: Path = "wood",
  gender: Gender = "male",
  stopAtPass = false,
  rescueChoice: RescueChoice = "supplies",
  aptitude: Aptitude = "insightful",
) {
  let s = createGame("雾海行者", path, seed, aptitude, gender),
    id = 0;
  const send = (intent: Intent) => {
    if (++id > 500) throw new Error(`Checkpoint did not converge: ${JSON.stringify({intent,qi:s.qi,stones:s.stones,herbs:s.herbs,injury:s.injury,status:s.status,journey:s.qiJourney,main:s.journey.main,foundation:s.foundation,pending:s.pending})}`);
    s = dispatch(s, { ...intent, id: `checkpoint-${id}` });
    if (!validState(s))
      throw new Error(`Invalid checkpoint after ${JSON.stringify(intent)}`);
  };
  for (const action of [
    "inspect",
    "depart",
    "medicine",
    "prepare",
    "depart",
    "trail",
    "challenge",
    rescueChoice === "roots" ? "return" : "takeHerbs",
  ] as AdventureAction[])
    send({ type: "adventure", action });
  for(let i=0;i<6;i++){const step=seekerStep(s);if(!step)break;send(step);}
  for (const action of ["thanks", "market", "talk", "accept"] as RoadAction[])
    send({ type: "road", action });
  send({ type: "supplies" });
  for (const action of [
    "accept:cart",
    "step:cart:ropes",
    "step:cart:wait",
  ] as const)
    send({ type: "shortLoop", action });
  for (const action of [
    "deliver",
    "invite",
    "pass",
    "inspect",
    "camp",
    "friend",
  ] as RoadAction[])
    send({ type: "road", action });
  while (!s.journey.settled) send(foundationStep(s));
  while (s.injury) send({ type: "advance", activity: "rest", months: 3 });
  while (s.sense < 12)
    send({ type: "advance", activity: "meditate", months: 3 });
  while (s.study < 4) send({ type: "advance", activity: "study", months: 2 });
  while (s.stones < 100)
    send({ type: "advance", activity: "work", months: 12 });
  while (s.foundation < 24) send({ type: "prepare", kind: "retreat" });
  while (s.herbs < 12) send({ type: "supplies" });
  send({ type: "road", action: "pass" });
  if (stopAtPass) return s;
  for (const action of ["challenge", "lookout", "survey"] as RoadAction[])
    send({ type: "road", action });
  if(gender === "male") send({type:"foundationJourney",action:{kind:"meetHeroine",method:"insight"}});
  else {
    send({ type: "visit" });
    if (!s.social.scene) throw new Error("Companion meeting missing");
    send({ type: "choose", instanceId: s.social.scene.id, option: "listen" });
  }
  if (!s.adventure.road.surveyed) throw new Error("Road not completed");
  return s;
}
