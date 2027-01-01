import type { State } from "../world";
import type { Vessel, Estate } from "./holdings";
export const actors = ["su", "qin", "he", "sect"] as const;
export type Patron = (typeof actors)[number];
export const lots = ["ore", "map", "scroll", "seed", "key"] as const;
export const smallBidLimit = 3300;
export type Lot = (typeof lots)[number];
export const goals = ["本命器", "传承", "药园", "灵脉", "同渡", ""] as const;
const events = [
  "usedRush",
  "reforged",
  "sideBlade",
  "sideSpring",
  "sideBreath",
  "sentSeal",
  "sown",
  "splitRoot",
  "flower",
  "wither",
  "medicine",
  "giftWen",
  "orchardShare",
  "steward",
  "mastered",
  "opened",
  "sealCore",
  "removed",
  "gateGem",
  "riftGem",
  "giftStone",
  "tradeLore",
  "leftGem",
  "sealedBook",
  "openBook",
  "leaveTool",
  "yieldFurnace",
  "lent",
  "cracked",
  "repairVein",
  "raidLost",
  "soldHorn",
  "horn",
  "giftHorn",
  "stormHorn",
  "forgeHorn",
  "leaveVein",
  "rentedGate",
  "owed",
  "fired",
  "trueName",
] as const;
export type Event = (typeof events)[number];
export interface Fortune {
  events: Event[];
  goal: (typeof goals)[number];
  lot: Partial<Record<Lot, Patron | "me" | "none">>;
  price: number;
  bidder: Patron | "";
  reserve: Record<Patron, number>;
  planted: number;
  age: number;
  furnace: number;
  vessel: Vessel | "";
  started: number;
  victories: number;
  contract: number;
  next: number;
  lots: number;
  duty: "none" | "elder" | "guest" | "free" | "home";
  station: Vessel | "";
  until: number;
  pulse: number;
  instinct: boolean;
  shelter: boolean;
}
export function freshFortune(): Fortune {
  return {
    events: [],
    goal: "",
    lot: {},
    price: 0,
    bidder: "",
    reserve: { su: 0, he: 0, qin: 0, sect: 0 },
    planted: 0,
    age: 0,
    furnace: 0,
    vessel: "",
    started: 0,
    victories: 0,
    contract: 0,
    next: 0,
    lots: 0,
    duty: "none",
    station: "",
    until: 0,
    pulse: 0,
    instinct: false,
    shelter: false,
  };
}
export const past = (s: State, e: Event) =>
  s.estate?.history?.events.includes(e) ?? false;
export const bought = (s: State, lot: Lot, id: Patron | "me" = "me") =>
  s.estate?.history?.lot[lot] === id;
export const lostUse = (s: State, k: Vessel) =>
  s.high?.homeward?.relic === k ||
  (s.estate?.history?.station === k && !past(s, "sentSeal")) ||
  (past(s, "leaveTool") && s.estate?.soul === k);
export function gemBalance(a: Estate) {
  const e = a.history?.events ?? [];
  const count = (items: Event[]) => items.filter((k) => e.includes(k)).length;
  return (
    count(["sealCore", "gateGem", "riftGem"]) -
    count(["usedRush", "giftStone", "tradeLore", "leftGem"])
  );
}
export function validFortune(s: State, a: Estate, version: number) {
  if (!Object.hasOwn(a, "history")) return true;
  const h = a.history;
  if (
    version < 179 ||
    !s.high ||
    !h ||
    !Array.isArray(h.events) ||
    h.events.some((k) => !events.includes(k)) ||
    new Set(h.events).size !== h.events.length
  )
    return false;
  const model = freshFortune();
  if (
    Object.keys(h).length !== Object.keys(model).length ||
    !Object.keys(model).every((k) => Object.hasOwn(h, k))
  )
    return false;
  for (const k of Object.keys(model) as (keyof Fortune)[]) {
    const n = h[k];
    if (
      typeof model[k] === "number" &&
      (typeof n !== "number" || !Number.isSafeInteger(n) || n < 0 || n > 1e8)
    )
      return false;
    if (typeof model[k] === "boolean" && typeof n !== "boolean") return false;
  }
  const has = (k: Event) => h.events.includes(k);
  if (
    !goals.includes(h.goal) ||
    !["none", "elder", "guest", "free", "home"].includes(h.duty) ||
    !h.lot ||
    typeof h.lot !== "object" ||
    Array.isArray(h.lot) ||
    Object.entries(h.lot).some(
      ([k, n]) =>
        !lots.includes(k as Lot) || ![...actors, "me", "none"].includes(n),
    ) ||
    !h.reserve ||
    Object.keys(h.reserve).length !== 4 ||
    !actors.every(
      (k) =>
        Number.isSafeInteger(h.reserve[k]) &&
        h.reserve[k] >= 0 &&
        h.reserve[k] <= 6,
    )
  )
    return false;
  if (
    ![h.station, h.vessel].every((k) =>
      ["", "tideSeal", "tideBlade", "spiritPearl"].includes(k),
    ) ||
    (h.station &&
      (!Array.isArray(s.treasures?.artifacts) ||
        (s.treasures.artifacts.includes(h.station) && !has("sentSeal")))) ||
    !!h.station !== !!h.until ||
    h.until > s.month + 120 ||
    h.planted > s.month ||
    h.started > s.month ||
    h.age > (s.month - h.planted) * 2 ||
    h.contract > 8 ||
    h.pulse > 4 ||
    h.furnace > s.month + 36 ||
    h.next > s.month + 60 ||
    h.lots > 3 ||
    (h.vessel && (!a.runes[h.vessel] || !h.started)) ||
    (!h.vessel && (h.started || h.victories)) ||
    !!h.price !== !!h.bidder ||
    !["", ...actors].includes(h.bidder) ||
    (h.price &&
      (s.high.scene !== "auction" ||
        h.price % 300 !== 0 ||
        h.price > smallBidLimit ||
        h.price < 1200 ||
        !h.bidder ||
        !(s.high.funds?.[h.bidder] >= h.price))) ||
    (h.age && !h.planted) ||
    (h.planted &&
      (!has("sown") ||
        !Array.isArray(s.abode?.built) ||
        !s.abode.built.includes("garden"))) ||
    (has("wither") && has("flower")) ||
    (has("giftStone") && s.high.bond === "none") ||
    (has("leaveTool") && !a.soul) ||
    (has("gateGem") && has("rentedGate")) ||
    (has("openBook") && has("sealedBook")) ||
    (has("trueName") &&
      (!h.vessel || h.victories < 2 || s.month < h.started + 60)) ||
    (h.vessel && a.soul && (a.soul !== h.vessel || !has("trueName"))) ||
    (h.station && !has("lent") && h.duty !== "guest") ||
    (has("gateGem") &&
      (!Array.isArray(s.high.marks) ||
        !s.high.marks.includes("open") ||
        s.high.marks.includes("sharp"))) ||
    (has("leaveTool") &&
      a.soul &&
      (!Array.isArray(s.treasures?.artifacts) ||
        s.treasures.artifacts.includes(a.soul))) ||
    (has("reforged") && (!h.vessel || !h.victories || s.realm !== 3)) ||
    (has("sentSeal") &&
      (!has("reforged") ||
        h.vessel !== "tideSeal" ||
        !has("lent") ||
        (h.station && h.station !== "tideSeal"))) ||
    (["sideBlade", "sideSpring", "sideBreath"] as const).filter(has).length >
      Number((a.art >= 2 || Object.values(a.archived ?? {}).some(n=>n>=2)) && s.realm === 3) ||
    (has("horn") && has("raidLost")) ||
    (["forgeHorn", "giftHorn", "stormHorn", "soldHorn"] as const).filter(has)
      .length > Number(has("horn")) ||
    (has("orchardShare") && !has("flower")) ||
    (has("flower") && !has("sown")) ||
    has("opened") !== has("riftGem") ||
    has("removed") !== has("sealCore") ||
    (has("sown") &&
      Number(!!h.planted) +
        Number(has("medicine")) +
        Number(has("wither")) +
        Number(has("leaveVein")) +
        Number(has("giftWen")) +
        Number(a.deeds.includes("tradeHeart")) !==
        1) ||
    (s.realm < 3 &&
      (h.duty !== "none" ||
        h.station ||
        has("sealCore") ||
        has("gateGem") ||
        has("riftGem") ||
        has("giftStone") ||
        has("usedRush"))) ||
    (!s.high.duel && (h.instinct || h.pulse || h.shelter))
  )
    return false;
  return true;
}
