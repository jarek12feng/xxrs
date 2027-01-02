import { validVisits, type Visit } from "../relationships/visits/record";
import { validFair, type FairRecord } from "../economy/consignments/record";
import {validHouse,type House} from "../household/record";
import { validTrail, type Trail } from "../wayfaring/volume-atlas";
import { opponent } from "./encounters";
import type { State } from "../world";
import { freshEconomy, validEconomy, type Economy } from "./ledger";
const scenes = [
  "river",
  "wave",
  "shore",
  "opening",
  "ironbank",
  "forge",
  "lamp",
  "promise",
  "cart",
  "cross",
  "wage",
  "home",
  "work",
  "gear",
  "friends",
  "study",
  "orbit",
  "letter",
  "tea",
  "visit",
  "appointment",
  "trial",
  "track",
  "spring",
  "roots",
  "duel",
  "yield",
  "stream",
  "cave",
  "rope",
  "sluice",
  "notes",
  "knife",
  "blade",
  "door",
  "coffer",
  "split",
  "dose",
  "hill",
  "brew",
  "heat",
  "knock",
  "endure",
  "flight",
  "land",
  "done",
  "auction",
  "cordSale",
  "debts",
  "reckon",
  "ridge",
] as const;
export type Scene = (typeof scenes)[number];
const marks = [
  "truePulse",
  "boat",
  "rope",
  "lamp",
  "vow",
  "taught",
  "betray",
  "press",
  "joint",
  "pledge",
  "saved",
  "cart",
  "sold",
  "hired",
  "repair",
  "borrow",
  "broken",
  "returned",
  "trained",
  "clue",
  "invited",
  "trust",
  "arm",
  "met",
  "offer",
  "alone",
  "trial",
  "entry",
  "badger",
  "help",
  "root",
  "shed",
  "potion",
  "duo",
  "cut",
  "signal",
  "tunnel",
  "learn",
  "copied",
  "rescued",
  "lied",
  "forgiven",
  "caught",
  "seized",
  "guardian",
  "core",
  "gem",
  "tome",
  "token",
  "key",
  "lost",
  "injured",
  "gift",
  "fire",
  "crop",
  "mature",
  "herb",
  "race",
  "win1",
  "win2",
  "map",
  "auction",
  "weed",
  "warm",
  "poison",
  "paid",
  "clasp",
  "trace",
  "water",
  "clear",
  "hunter",
  "toxin",
  "craft",
  "ready",
  "guard",
  "deal",
  "healed",
  "seller",
  "burn",
  "lostRace",
  "fail",
  "due",
  "shortcut",
  "keep",
  "ash",
  "retry",
  "cutoff",
  "left",
  "stable",
  "iron",
  "order",
  "paidIron",
  "spar",
  "mail",
  "shield",
  "spent",
  "pulseUp",
  "pulseDown",
  "traceRoot",
  "latch",
  "late",
  "scorched",
  "stoking",
  "stoked",
  "yanDead",
  "buried",
  "blood",
  "repaid",
  "escort",
  "chiDebt",
  "sworn",
  "witness",
  "settled",
  "tracked",
  "luPaid",
  "accused",
  "reconciled",
  "pawn",
  "seatGuard",
  "revisit",
  "dropped",
  "delivered",
  "duanDead",
  "atoned",
  "wages",
  "boughtBack",
  "byCart",
  "deposit",
  "loaned",
  "report",
  "peiPaid",
  "studyAway",
  "duanPaid",
  "sharedCore",
  "stump",
  "weave",
  "oldRoad",
  "fieldWard",
  "quietFoot",
  "studyCore",
  "heardYan",
  "sawGuard",
  "sawMarten",
  "sawCopper",
  "stoneEcho",
  "beltKnot",
  "hiredDuan",
] as const;
export type Mark = (typeof marks)[number];
export const foes = [
  "pei",
  "gong",
  "marten",
  "guard",
  "copper",
  "badger",
  "snake",
  "yan",
  "duan",
  "idol",
  "lord",
  "race",
  "spider",
  "thief",
  "rank",
  "banner",
  "hunter",
  "caravan",
  "rescue",
  "heron",
  "chi",
  "smith",
] as const;
export type Foe = (typeof foes)[number];
import { validShallows, type Shallows } from "../puzzles/shallows";
export interface Volume {
  fair?: FairRecord;
  mantra?: string;
  visits?: Visit[];
  house?: House;
  trail?: Trail;
  shallows?: Shallows;
  economy: Economy;
  scene: Scene;
  flags: Partial<Record<Mark, true>>;
  last: string;
  feedback: string;
  route: "medicine" | "sect" | "wander";
  book: "none" | "me" | "lu" | "duan" | "vendor" | "bed" | "burn";
  turn: number;
  edge: number;
  strain: number;
  date: number;
  deadline: number;
  foe: Foe;
  hp: number;
  enemy: number;
  roll: number;
  prev: string;
  loss: number;
  attempt: number;
  cue:
    | "guard"
    | "strike"
    | "discern"
    | "failure"
    | "reunion"
    | "minor-settle"
    | "water-drop"
    | "vault-bronze"
    | "cloth-lift"
    | "minor-break"
    | "promotion"
    | "routine-cultivate"
    | "sword-passing"
    | "stone-echo"
    | "apothecary-bell";
  step: number;
}
export const freshVolume = (): Volume => ({
  economy: freshEconomy(),
  scene: "river",
  flags: {},
  last: "",
  feedback: "",
  route: "medicine",
  book: "none",
  turn: 0,
  edge: 0,
  strain: 0,
  date: 0,
  deadline: 0,
  foe: "pei",
  hp: 0,
  enemy: 0,
  roll: 0,
  prev: "",
  loss: 0,
  attempt: 0,
  cue: "water-drop",
  step: 0,
});
export function activeVolume(s: State | null | undefined) {
  const v = s?.qiJourney?.volume;
  return !!(
    s &&
    s.status === "alive" &&
    v &&
    v.scene !== "done" &&
    (v.scene !== "opening" || s.qiJourney.narrative.initiation.kit !== "none")
  );
}
export function validVolume(s: State, version: number) {
  const v = s.qiJourney?.volume;
  if (!Object.hasOwn(s.qiJourney ?? {}, "volume")) return true;
  if (
    version < 165 ||
    !v ||
    typeof v !== "object" ||
    !validFair(s, version) ||
    (Object.hasOwn(v,"mantra") && (version < 194 || typeof v.mantra !== "string" || !v.mantra)) ||
    !v.flags ||
    typeof v.flags !== "object" ||
    Array.isArray(v.flags) ||
    (Object.hasOwn(v, "trail") && (version < 182 || !validTrail(v.trail, s.month, version))) ||
    !validVisits(s, version) || !validHouse(s, version) || !validShallows(s, version)
  )
    return false;
  if (
    version < 167 &&
    Object.keys(v.flags).some(
      (k) => marks.indexOf(k as Mark) > marks.indexOf("duanPaid"),
    )
  )
    return false;
  if (
    (version < 170 && (v.flags.beltKnot || v.flags.hiredDuan)) ||
    (v.flags.hiredDuan && !v.flags.escort) ||
    (v.flags.truePulse && (version<194 || (!s.realm && (v.scene!=="knock" || !v.edge)))) ||
    (v.flags.stoneEcho && !v.flags.oldRoad) ||
    (v.flags.stump && v.flags.crop) ||
    (v.flags.sharedCore && !v.flags.guardian) ||
    (v.flags.studyCore && v.flags.core)
  )
    return false;
  const init = freshVolume();
  if (
    Object.keys(v).length !==
      Object.keys(init).length +
        (v.fair ? 1 : 0) + (v.mantra ? 1 : 0) + (v.visits ? 1 : 0) + (v.house ? 1 : 0) + (v.shallows ? 1 : 0) + (v.trail ? 1 : 0) -
        (version === 165 ? 1 : 0) ||
    (version === 165
      ? Object.hasOwn(v, "economy") ||
        scenes.indexOf(v.scene) > scenes.indexOf("done") ||
        Object.keys(v.flags).some(
          (k) => marks.indexOf(k as Mark) > marks.indexOf("late"),
        )
      : !validEconomy(v)) ||
    !Object.entries(init).every(([k, t]) => {
      if (k === "economy" && version === 165) return true;
      const x = v[k as keyof Volume];
      return (
        typeof x === typeof t &&
        (typeof x !== "number" ||
          (Number.isSafeInteger(x) && x >= 0 && x <= 1e7)) &&
        (typeof x !== "string" || x.length < 500)
      );
    })
  )
    return false;
  if (
    v.scene !== "opening" &&
    !["river", "wave", "shore"].includes(v.scene) &&
    s.qiJourney.narrative?.initiation?.kit === "none"
  )
    return false;
  if (
    v.scene === "duel" &&
    !["", "guard", "strike", "discern"].includes(v.prev)
  )
    return false;
  if (s.social?.gender !== "male") return false;
  if (
    version >= 166 &&
    v.flags.stoking &&
    (v.scene !== "study" ||
      v.economy.ready <= s.month ||
      v.economy.cash.master < 12 ||
      !["shop", "sect"].includes(v.economy.north))
  )
    return false;
  if (version >= 166 && v.scene === "auction" && v.economy.ready > s.month)
    return false;
  if (v.scene === "knock" && (v.edge > 2 || v.strain > v.edge)) return false;
  if (
    ["knock", "endure"].includes(v.scene) &&
    (s.qiJourney.gates !== 2 || s.story?.stage !== "resolved")
  )
    return false;
  if (
    v.scene === "duel" &&
    ["copper", "marten", "guard"].includes(v.foe) &&
    s.qiJourney.gates >= 2
  )
    return false;
  if (version === 165 && ["rescue", "chi", "caravan"].includes(v.foe))
    return false;
  if (v.scene === "duel" && v.turn >= 10) return false;
  if (
    version >= 168 &&
    v.scene === "duel" &&
    (!foes.includes(v.foe) ||
      v.enemy > opponent(v, s.qiJourney.gates).hp ||
      v.edge > v.turn ||
      !v.turn !== (v.prev === ""))
  )
    return false;
  if (version >= 168 && v.scene === "hill" && !v.hp) return false;
  if (v.flags.gift && s.story?.choice !== "gift") return false;
  if (v.flags.paid && !v.flags.lostRace) return false;
  if (v.flags.crop && v.flags.herb) return false;
  if (v.scene === "split" && !s.qiJourney.essence) return false;
  return (
    scenes.includes(v.scene) &&
    foes.includes(v.foe) &&
    ["medicine", "sect", "wander"].includes(v.route) &&
    ["none", "me", "lu", "duan", "vendor", "bed", "burn"].includes(v.book) &&
    [
      "guard",
      "strike",
      "discern",
      "failure",
      "reunion",
      "minor-settle",
      "water-drop",
      "vault-bronze",
      "cloth-lift",
      "minor-break",
      "promotion",
      "routine-cultivate",
      "sword-passing",
      "stone-echo",
      "apothecary-bell",
    ].includes(v.cue) &&
    Object.entries(v.flags).every(
      ([k, x]) => x === true && marks.includes(k as Mark),
    ) &&
    (v.scene !== "endure" || v.strain > 0) &&
    v.strain <= 3 &&
    v.roll < 100 &&
    v.turn <= 16 &&
    v.hp <= 130 &&
    v.enemy <= 150 &&
    (v.scene !== "duel" || (v.hp > 0 && v.enemy > 0)) &&
    (["done", "flight", "land", "reckon"].includes(v.scene)
      ? s.realm > 0
      : !s.realm)
  );
}
