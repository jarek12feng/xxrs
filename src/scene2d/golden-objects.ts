import type { GoldenAction } from "../golden-core/rules";
import type { SeaAction } from "../outer-sea/rules";
import type { ConclaveAction } from "../conclave/rules";
/** Presentation-only exhaustive routing. New domain actions must choose a scene object. */
const golden: Record<GoldenAction["kind"], string> = {
  prepare: "path",
  route: "path",
  fight: "path",
  take: "path",
  farShore: "path",
  farShoreBySteps: "path",
  surveyCloudSteps: "survey",
  brew: "furnace",
  champion: "elder",
  guard: "elder",
  withdraw: "exit",
  site: "chamber",
  temper: "chamber",
  break: "chamber",
  move: "path",
};
const sea: Record<SeaAction["kind"], string> = {
  auctionNews:"merchant", guild:"merchant", guildReturn:"exit",
  readGuildChart: "guild-chart",
  guildToRuins: "guild-chart",
  meet: "friends",
  pact: "friends",
  report: "friends",
  reward: "treasure",
  attune: "treasure",
  method: "treasure",
  prepare: "path",
  enter: "path",
  enterByChart: "path",
  fight: "path",
  sail: "path",
  move: "path",
  home: "exit",
  homeBySteps: "exit",
  return: "exit",
  withdraw: "exit",
};
const conclave: Record<ConclaveAction["kind"], string> = {
  meet: "friends",
  route: "friends",
  training: "friends",
  contest: "arena",
  tournament: "arena",
  retire: "arena",
  fight: "arena",
  move: "arena",
  prepare: "path",
  enter: "path",
  attune: "treasure",
  method: "treasure",
  leave: "exit",
  withdraw: "exit",
  visit: "letter",
  wait: "chamber",
  mid: "chamber",
  late: "chamber",
};
export const goldenObject = (kind: GoldenAction["kind"]) => golden[kind];
export const seaObject = (kind: SeaAction["kind"]) => sea[kind];
export const conclaveObject = (kind: ConclaveAction["kind"]) => conclave[kind];
