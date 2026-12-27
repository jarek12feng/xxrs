import type {War} from "./war/record";
import {validWar} from "./war/validate";
import type {Fourth} from "./fourth/record";
import {validFourth} from "./fourth/validate";
import {validHearing, type Hearing} from "./hearing/record";
import {validRuan} from "./ruan/validate";
import type {RuanRecord} from "./ruan/record";
import {validStar, type StarRecovery} from "./star-recovery";
import { validPeople, type PeopleRecord } from "./people-history";
import type { OldSites } from "./old-sites";
import { validOldSites } from "./old-site-state";
import { freshEnding, validEnding, type EndingState } from "./ending-state";
import { canReachEstate, freshFullWorks, validFullWorks, type FullWorksState } from "./fullworks-state";
import { freshPilgrimage, validPilgrimage, type PilgrimageState } from "./pilgrimage-state";
import { freshGate, validGateFacts, type GateSurvey } from "./gate-state";
import { freshWorks, validWorksFacts, type WorksState } from "./works-state";
import type { State } from "../world";
import { freshNascentGrowth, validNascentGrowth, nascentRoomLocation } from "./growth";

import { freshVoyage, validVoyageFacts, type ValleyEvidence, type SteleEvidence, type TwoBankVoyage } from "./voyage-state";

export const journeyPlaces = ["home", "ferry", "orchard", "furnace", "pass", "valley", "steles", "trialBank", "gate", "estate", "swordyard"] as const;
export type JourneyPlace = typeof journeyPlaces[number];
export type FurnaceSeam = "none" | "sea" | "mountain";
export type FurnaceOutcome = "none" | "blade" | "shared" | "rubbing";
import {validSkyRoad, type SkySite} from "./sky-road";
export interface NascentJourney {
  skyFinds?: SkySite[];
  skyRoad?:SkySite[];
  starRecovery?:StarRecovery;
  people?: PeopleRecord;
  ruan?:RuanRecord;
  fourth?:Fourth;
  war?:War;
  hearing?:Hearing;
  oldSites?: OldSites;
  location: JourneyPlace;
  travel: null | { to: JourneyPlace; total: number; remaining: number };
  boat: { landed: boolean; inscription: boolean; blade: boolean; lifted: boolean; letter: boolean; tree: boolean };
  furnace: {
    fixed: boolean; reading: boolean; seam: FurnaceSeam; turned: boolean;
    dispersed: boolean; outcome: FurnaceOutcome; bridgeBroken: boolean; recalled: boolean;
  };
  valley: ValleyEvidence;
  steles: SteleEvidence;
  /** The new practice starts with the return voyage. Existing late saves retain their pace. */
  confluence?: true;
  voyage: TwoBankVoyage;
  gate: GateSurvey;
  works: WorksState;
  fullWorks: FullWorksState;
  pilgrimage: PilgrimageState;
  ending: EndingState;
  pass: { sheltered: boolean; cleared: boolean };
  growth: ReturnType<typeof freshNascentGrowth>;
  note: string;
}

export function freshNascentJourney(): NascentJourney {
  return {
    location: "home", travel: null,
    boat: { landed: false, inscription: false, blade: false, lifted: false, letter: false, tree: false },
    furnace: {
      fixed: false, reading: false, seam: "none", turned: false, dispersed: false,
      outcome: "none", bridgeBroken: false, recalled: false,
    },
    valley: { surveyed:false, rill:false, startled:false, held:false, lured:false, outcome:"none" },
    steles: { roped:false, layers:0, inside:false, recalled:false },
    voyage: freshVoyage(), gate: freshGate(), works: freshWorks(), fullWorks: freshFullWorks(), pilgrimage: freshPilgrimage(), ending:freshEnding(),
    pass: { sheltered: false, cleared: false },
    growth: freshNascentGrowth(), note: "",
  };
}

export function nascentJourneyBusy(s: Pick<State, "nascentJourney">) {
  const journey = s.nascentJourney;
  return !!journey && (journey.location !== "home" || journey.travel !== null);
}

export const foundFurnace = (j: NascentJourney) => !!j.fourth || j.boat.blade || j.boat.inscription || j.boat.tree || ["salvaged","copied"].includes(j.ending?.legacy?.chart?.station ?? "") || (j.works.paid && j.works.plan === "beacon");
export const knownOrchard = (j: NascentJourney) => j.boat.letter || (j.gate.response !== "none" && j.voyage.bank === "orchard") ||
  (j.works.paid && j.works.plan === "lamp");

/** Remote sites share one entrance on the quay. A damaged bridge costs one detour on the way down. */
export function journeyMonths(from: JourneyPlace, to: JourneyPlace, broken: boolean): number | null {
  if (from === "home" && to === "ferry" || from === "ferry" && to === "home") return 0;
  if (from === "ferry" && to === "orchard" || from === "orchard" && to === "ferry") return 2;
  if (from === "home" && to === "swordyard" || from === "swordyard" && to === "home") return 3;
  if (from === "ferry" && to === "estate" || from === "estate" && to === "ferry") return 3;
  if (from === "ferry" && to === "furnace") return 3;
  if (from === "furnace" && to === "ferry") return broken ? 4 : 3;
  if (from === "home" && to === "pass" || from === "pass" && to === "home") return 2;
  if (from === "ferry" || to === "ferry") {
    const coast = from === "ferry" ? to : from;
    if (coast === "valley" || coast === "steles" || coast === "trialBank" || coast === "gate") return 4;
  }
  return null;
}

/** A waiting conversation may interrupt a journey. Existing expeditions and travel cannot occupy it. */
export function nascentJourneyConflict(s: State, allowHomeRetreat = false) {
  return !nascentRoomLocation(s, allowHomeRetreat) ||
    !!(s.treasures?.auction?.entered && !s.treasures.auction.closed ||
      s.ascension || s.nascentSoul?.trial || s.nascentSoul?.attempt || s.nascentSoul?.thunder?.battle ||
      s.social?.arena?.duel || s.expedition?.duel || s.foundationJourney?.duel || s.sectContest?.duel ||
      s.goldenCore?.expedition !== "idle" || s.goldenCore?.duel || s.conclave?.duel || s.outerSea?.duel ||
      s.itemGrowth?.trial || s.itemGrowth?.golden?.duel || s.spirit?.trial || s.adventure?.rescue ||
      s.qiJourney?.cultivation?.work || s.qiJourney?.node || s.qiJourney?.narrative?.duel ||
      s.qiJourney?.narrative && s.qiJourney.narrative.location !== "home" || s.secretPact?.site !== "away");
}
export function validNascentJourney(value: unknown, world?: State): value is NascentJourney {
  if (!value || typeof value !== "object") return false;
  const j = value as NascentJourney;
  const b = j.boat, f = j.furnace, p = j.pass, t = j.travel;
  if (Object.hasOwn(j, "confluence") && (j.confluence !== true || !(j.growth?.cultivation >= 1200) || !j.voyage?.returned)) return false;
  if (!validStar(j, world?.version) || !journeyPlaces.includes(j.location) || typeof j.note !== "string" ||
      !validNascentGrowth(j.growth) || !b || !f || !p || !validVoyageFacts(j,world?.month) || !validGateFacts(j,world) || !validWorksFacts(j) || !validFullWorks(j) || !validPilgrimage(j) || !validEnding(j,world) ||
      (j.growth.cultivation >= 1800 && (!j.works.complete || !j.gate.solved)) ||
      [b.landed, b.inscription, b.blade, b.lifted, b.letter, b.tree, f.fixed, f.reading, f.turned,
        f.dispersed, f.bridgeBroken, f.recalled, p.sheltered, p.cleared].some(x => typeof x !== "boolean") ||
      !["none", "sea", "mountain"].includes(f.seam) ||
      !["none", "blade", "shared", "rubbing"].includes(f.outcome)) return false;
  if (!validSkyRoad(j,world) || !validWar(j,world)||!validPeople(j,world)||!validRuan(j,world)||!validFourth(j,world)||!validHearing(j,world,foundFurnace(j))) return false;
  if (!validOldSites(j,world)) return false;
  if (t !== null && (!t || !journeyPlaces.includes(t.to) || !Number.isSafeInteger(t.total) || t.total < 1 ||
      journeyMonths(j.location, t.to, f.bridgeBroken) !== t.total || !Number.isSafeInteger(t.remaining) ||
      t.remaining < 0 || t.remaining > t.total)) return false;
  if (!b.landed && (j.location !== "home" || t || b.inscription || b.blade || b.letter) ||
      b.lifted && (!b.blade || j.location !== "ferry" || t !== null) ||
      (j.location === "estate" || t?.to === "estate") && !canReachEstate(j) ||
      b.tree && !b.letter || (j.location === "orchard" || t?.to === "orchard") && !knownOrchard(j) ||
      (j.location === "furnace" || t?.to === "furnace" || f.fixed || f.reading) && !foundFurnace(j) ||
      f.reading !== (f.seam !== "none") || f.reading && (f.seam === "mountain") !== f.fixed ||
      (f.turned || f.dispersed) && !f.reading || f.dispersed && (f.turned || j.location !== "furnace") ||
      f.outcome !== "none" && !f.turned || f.recalled && f.outcome === "none" ||
      f.bridgeBroken !== (f.outcome === "blade" && !f.fixed) ||
      f.recalled && j.growth.cultivation < 180 ||
      (p.sheltered || p.cleared || j.location === "pass" || t?.to === "pass") && j.growth.cultivation < 600 ||
      p.sheltered && !p.cleared && j.location !== "pass" || p.cleared && !p.sheltered) return false;
  if (world && (world.realm !== 3 || world.nascentSoul?.ability !== "done")) {
    return j.location === "home" && !t && !b.landed && !b.inscription && !b.blade && !b.letter &&
      j.note === "" && j.growth.cultivation === 0 && j.growth.insight === 0 && j.growth.remainder === 0;
  }
  return !world || (j.location === "home" && !t) || !nascentJourneyConflict(world);
}
