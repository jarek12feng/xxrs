import { freshHeroine, type HeroineJourney } from "./heroine";
import { freshFoundationGrowth, type FoundationGrowth } from "./growth-state";
import type { Move } from "../expedition/content";
import type { AppointmentSite, SpringAppointments } from "./spring-appointments";
import type { WellApproach } from "./well-entry";
export type Destination =
  "home" | "ferry" | "estate" | "snow" | "inn" | "frontier";
export type BattleId =
  | "moon"
  | "sluice"
  | "pactRival"
  | "application" | "salamander" | "deer" | "steady"
  | "culmination"
  | "well"
  | "exit"
  | "estate"
  | "snow"
  | "frontier"
  | "rescue"
  | "rankBlood"
  | "rankBeast"
  | "rank1"
  | "rank2"
  | "rank3"
  | "rank4"
  | "rank5";
export type Side = "estate" | "snow" | "inn";
export interface FoundationJourney {
  moon?:import("./moon/record").MoonPool;
  cliff?: import("./tide-cliff/record").Cliff;
  springAppointments?: SpringAppointments;
  growth: FoundationGrowth;
  heroine: HeroineJourney;
  epilogue: boolean;
  aftermath: Record<Side, boolean>;
  sharedMoment: boolean;
  cultivation: number;
  location: Destination;
  ferry: 0 | 1 | 2 | 3 | 4;
  inheritance: "none" | "spring" | "blade" | "breath";
  sister: "none" | "promised" | "reunited";
  evidence: ("paper" | "registry" | "control")[];
  consent: boolean;
  ferryOutcome: "none" | "open" | "escort" | "break";
  sides: Record<Side, { step: number; outcome: string }>;
  bond: "none" | "promised" | "covenant";
  contact: "none" | "letters" | "station";
  whereabouts: "home" | "away" | "returned" | "missing" | "shelter" | "rescued";
  departedAt: number | null;
  reunion: boolean;
  rescue: number;
  target: "none" | "party" | "companion";
  oldFriend: boolean;
  board: {
    last: string;
    wins: BattleId[];
    losses: number;
    best: Partial<Record<BattleId, number>>;
  };
  won: BattleId[];
  duel: import("../combat").BattleState & {
    spirit?:import("../combat").SpiritPool;
    ruleset: 1 | 2;
    id: BattleId;
    hp: number;
    enemy: number;
    turn: number;
    effect: string;
    aid: boolean;
    choice?: import("../turning-point/encounter").PactChoice;
    wellApproach?: WellApproach;
  } | null;
  aid: boolean;
  condensation: boolean;
  last: string;
}
export const freshFoundationJourney = (): FoundationJourney => ({
  growth: freshFoundationGrowth(),
  heroine: freshHeroine(),
  epilogue: false,
  aftermath: { estate: false, snow: false, inn: false },
  sharedMoment: false,
  cultivation: 0,
  location: "home",
  ferry: 0,
  inheritance: "none",
  sister: "none",
  evidence: [],
  consent: false,
  ferryOutcome: "none",
  sides: {
    estate: { step: 0, outcome: "" },
    snow: { step: 0, outcome: "" },
    inn: { step: 0, outcome: "" },
  },
  bond: "none",
  contact: "none",
  whereabouts: "home",
  departedAt: null,
  reunion: false,
  rescue: 0,
  target: "none",
  oldFriend: false,
  board: { last: "", wins: [], losses: 0, best: {} },
  won: [],
  duel: null,
  aid: false,
  condensation: false,
  last: "",
});
export type JourneyAction =
  | { kind: "passGate"; form: import("./pass-gate").GateForm }
  | { kind: "pactChoice"; choice: import("../turning-point/encounter").PactChoice }
  | import("./old-core").WakeCore
  | {kind:"meetHeroine"; method: import("../companionship/rules").Method}
  | {kind:"journeyPurpose"; purpose:"longevity"|"strength"|"private"}
  | {kind:"mapPlan"; plan:"public"|"detour"}
  | {kind:"expeditionPlan"}

  | {kind:"routePrepare"; route: import("./growth-state").ResourceRoute; method:"letter"|"supplies"|"service"|"relic"|"training"|"backflow"|"origin"|import("./origin-encounter").RoadMethod}
  | {kind:"routeChoose"; route: import("./growth-state").ResourceRoute; choice:"careful"|"swift"; lift?: import("./estate-lift").LiftBeat}
  | {kind:"routeProcess"; route: import("./growth-state").ResourceRoute; method:"self"|"service"|"sect"}
  | {kind:"routeRevisit"; route: import("./growth-state").ResourceRoute}
  | {kind:"steadyStudy"; method:"medicine"|"practice"}
  | {kind:"rankGift"; reward:"medicine"|"supplies"}

  | { kind: "revisit"; side: Side }
  | { kind: "springAppointmentWatch" }
  | { kind: "springAppointment"; site: AppointmentSite; month: number }
  | { kind: "sharedMoment" | "epilogue" }
  | { kind: "travel"; destination: Destination; mode?: import("../wayfaring/routes").TravelMode }
  | { kind: "battle"; battle: BattleId; wellApproach?: WellApproach }
  | { kind: "move"; move: Move; art?: import("../combat").CombatArt; order?:import("../combat").SpiritOrder }
  | { kind: "withdraw" }
  | { kind: "inherit"; technique: "spring" | "blade" | "breath" }
  | { kind: "evidence"; evidence: "paper" | "registry" | "control" }
  | { kind: "sister" | "reuniteSister" | "consent" }
  | { kind: "ferryOutcome"; outcome: "open" | "escort" | "break" }
  | { kind: "sideInvestigate"; side: Side }
  | { kind: "sideResolve"; side: Side; outcome: string }
  | { kind: "contact"; contact: "letters" | "station" }
  | {
      kind:
        | "propose"
        | "covenant"
        | "prepareTogether"
        | "depart"
        | "reunion"
        | "oldFriend"
        | "report"
        | "signal"
        | "supply"
        | "mentor"
        | "finish";
    };
