import { validForge } from "../combat";
import { validHomes, taken, type Households } from "./peers/house";
import {
  freshFortune,
  gemBalance,
  validFortune,
  type Fortune,
} from "./fortune";
import type { State } from "../world";
import { validStoneAmount, stoneBalanceLimit } from "./stones";

// stones is the spendable value in small change (lower + 100 × middle).
// Whole upper and supreme crystals NEVER take part in automatic change.
const earlyDeeds = [
  "apprenticed",
  "soldKit",
  "keptKit",
  "seeded",
  "soldSeed",
  "stocked",
] as const;
const deeds = [
  ...earlyDeeds,
  "burnt",
  "keptRune",
  "bladeMerit",
  "springMerit",
  "breathMerit",
  "soldMap",
  "heart",
  "tradeHeart",
  "mirrorWon",
  "mirrorLost",
  "guarded",
  "beacon",
  "credit",
  "paid",
  "brokenWord",
  "gaveStar",
  "gift",
  "furnaceRent",
  "atlasRent",
  "frostRent",
  "auctionLost",
  "stoneOffer",
  "skyDeal",
  "gotIron",
  "gotGrain",
  "gotScale",
  "usedIron",
  "usedGrain",
  "usedScale",
] as const;
export type Deed = (typeof deeds)[number];
export const refinements = {
  tideBlade: ["破罡", "引雷", "归潮"],
  tideSeal: ["镇岳", "缚灵", "分印"],
  spiritPearl: ["照妄", "反照", "养魂"],
} as const;
export type Vessel = keyof typeof refinements;
export const schools = ["blade", "spring", "breath"] as const;
export type School = (typeof schools)[number];
export type Estate = {
  history?: Fortune;
  peers?: Households;
  middle: number;
  upper: number;
  supreme: number;
  deeds: Deed[];
  stock: number; // remaining whole upper crystals in this season's exchange
  season: number;
  auction: number;
  orders: number;
  pledge: boolean;
  due: number;
  /** Active school's rank. Pre-v184 saves only establish this rank. */
  art: number;
  archived?: Partial<Record<School, number>>;
  proofs?: School[];
  loreSchool?: School;
  forge?: import("../combat").Forge;
  runes: Partial<Record<Vessel, number>>;
  soul: Vessel | "";
};
export function newEstate(): Estate {
  return {
    middle: 0,
    upper: 0,
    supreme: 0,
    deeds: [],
    stock: 0,
    season: 0,
    auction: 0,
    orders: 0,
    pledge: false,
    due: 0,
    art: 0,
    runes: {},
    soul: "",
  };
}
export const account = (s: State) => (s.estate ??= newEstate());
export const knows = (s: State, k: Deed) =>
  s.estate?.deeds.includes(k) ?? false;
export function record(s: State, ...ks: Deed[]) {
  const a = account(s);
  for (const k of ks) if (!a.deeds.includes(k)) a.deeds.push(k);
}
export const history = (s: State) => (account(s).history ??= freshFortune());
// The public v185 courtyard build predates the per-school data used by
// v184/v185 playtests. Never reassign a recorded school on a second load.
function singleSchoolSave(a: Estate, version: number) {
  return version < 184 || (version === 185 &&
    !["archived", "forge", "proofs", "loreSchool"].some(k => Object.hasOwn(a, k)));
}
export function restoreArtSources(s: State, version: number) {
  const a = s.estate,
    school = s.journey.main as School;
  if (!a || !singleSchoolSave(a, version) || !schools.includes(school)) return;
  if (a.history?.events.includes("mastered")) a.proofs = [school];
  if (a.history?.events.includes("tradeLore")) a.loreSchool = school;
}
export function validEstate(s: State, version: number) {
  if (!Object.hasOwn(s, "estate")) return true;
  const a = s.estate;
  if (
    version < 178 ||
    !a ||
    !s.qiJourney.volume ||
    !Array.isArray(a.deeds) ||
    !a.runes ||
    typeof a.runes !== "object" ||
    Array.isArray(a.runes)
  )
    return false;
  const stored = Object.hasOwn(a, "archived");
  if (
    stored &&
    (version < 184 ||
      !s.high ||
      !a.archived ||
      typeof a.archived !== "object" ||
      Array.isArray(a.archived) ||
      !Object.keys(a.archived).length ||
      Object.entries(a.archived).some(
        ([id, n]) =>
          !schools.includes(id as School) ||
          id === s.journey.main ||
          !s.journey.known.includes(id as School) ||
          !Number.isInteger(n) ||
          n < 1 ||
          n > (s.realm === 3 ? 4 : 2),
      ))
  )
    return false;
  if (
    Object.hasOwn(a, "forge") &&
    (version < 184 ||
      !s.high ||
      !validForge(
        a.forge,
        s.high.duel?.turn ?? 0,
        !!s.treasures?.rare?.bonded,
        s.high.wins,
      ))
  )
    return false;
  const proof = Object.hasOwn(a, "proofs"),
    lore = Object.hasOwn(a, "loreSchool");
  const level = (id: School) =>
    id === s.journey.main ? a.art : (a.archived?.[id] ?? 0);
  if ((proof || lore) && version < 184) return false;
  if (
    proof &&
    (!Array.isArray(a.proofs) ||
      !a.proofs.length ||
      new Set(a.proofs).size !== a.proofs.length ||
      a.proofs.some((id) => !schools.includes(id) || level(id) < 3))
  )
    return false;
  if (
    lore &&
    (!a.loreSchool || !schools.includes(a.loreSchool) || !level(a.loreSchool))
  )
    return false;
  const model = newEstate();
  if (
    !validFortune(s, a, version) ||
    !validHomes(s, a, version) ||
    Object.keys(a).length !==
      Object.keys(model).length +
        Number(!!a.history) +
        Number(!!a.peers) +
        Number(stored) +
        Number(!!a.forge) +
        Number(proof) +
        Number(lore) ||
    !Object.keys(model).every((k) => Object.hasOwn(a, k))
  )
    return false;
  if (
    !singleSchoolSave(a, version) &&
    (proof !== !!a.history?.events.includes("mastered") ||
      lore !== !!a.history?.events.includes("tradeLore") ||
      schools.some((id) => level(id) === 4 && !a.proofs?.includes(id)))
  )
    return false;
  for (const [k, v] of Object.entries(model))
    if (
      typeof v === "number" &&
      !validStoneAmount(a[k as keyof Estate] as number)
    )
      return false;
  if (typeof a.pledge !== "boolean" || (a.pledge && !s.high?.drafts?.length))
    return false;
  if (
    a.middle * 100 > s.stones ||
    s.stones + a.upper * 10000 + a.supreme * 1000000 > stoneBalanceLimit ||
    a.stock > (a.season <= 4 ? 1 : 3) ||
    a.orders > 1 ||
    (!a.season && (a.stock || a.orders)) ||
    a.art > 4 ||
    a.season > 8 ||
    a.deeds.some((k) => !deeds.includes(k)) ||
    new Set(a.deeds).size !== a.deeds.length ||
    Object.entries(a.runes).some(
      ([k, n]) => !Object.hasOwn(refinements, k) || ![1, 2, 3].includes(n),
    ) ||
    (a.soul !== "" && (!Object.hasOwn(refinements, a.soul) || !a.runes[a.soul]))
  )
    return false;
  const h = (k: Deed) => a.deeds.includes(k);
  if (
    !s.high &&
    (a.upper ||
      a.supreme ||
      a.season ||
      a.art ||
      Object.keys(a.runes).length ||
      a.deeds.some((k) => deeds.indexOf(k) >= earlyDeeds.length))
  )
    return false;
  if ((a.supreme || a.due || a.art > 2 || a.soul) && s.realm < 3) return false;
  if (
    ((h("soldKit") || h("keptKit")) && !h("apprenticed")) ||
    ((h("soldSeed") || h("seeded")) && !h("stocked")) ||
    (h("stocked") && !s.second) ||
    (h("seeded") && !s.abode) ||
    h("heart") !== !!s.abode?.harvested ||
    a.due > 0 !== (h("credit") && !h("paid") && !h("brokenWord")) ||
    a.due > s.month + 120 ||
    (a.auction && (s.high?.scene !== "auction" || a.auction > s.month + 6)) ||
    a.season > (s.realm === 3 ? 8 : 4)
  )
    return false;
  const spent =
    Number(h("stoneOffer")) +
    Number(h("beacon")) +
    Number(a.art === 4) +
    Object.values(a.archived ?? {}).filter((n) => n === 4).length +
    Number(!!a.soul) +
    Number(Array.isArray(s.abode?.built) && s.abode.built.includes("cavern"));
  return !(
    (h("soldKit") && h("keptKit")) ||
    (h("soldSeed") && h("seeded")) ||
    (h("burnt") && h("keptRune")) ||
    (h("paid") && h("brokenWord")) ||
    ((h("paid") || h("brokenWord") || a.due) && !h("credit")) ||
    (h("mirrorWon") && h("mirrorLost")) ||
    (h("usedIron") && !h("gotIron")) ||
    (h("usedGrain") && !h("gotGrain")) ||
    (h("usedScale") && !h("gotScale")) ||
    a.supreme + spent !==
      Number(h("heart")) +
        Number(h("tradeHeart")) +
        Number(h("skyDeal")) +
        gemBalance(a) +
        Number(taken(s, "gem"))
  );
}
export function holdings(s: State) {
  const a = s.estate;
  const middle = Math.min(a?.middle ?? 0, Math.floor(s.stones / 100));
  return {
    lower: s.stones - middle * 100,
    middle,
    upper: a?.upper ?? 0,
    supreme: a?.supreme ?? 0,
  };
}
export function wallet(s: State) {
  const { lower, middle, upper, supreme } = holdings(s);
  return (
    [
      supreme && supreme + "极品",
      upper && upper + "上品",
      middle && middle + "中品",
      lower && lower + "下品",
    ]
      .filter(Boolean)
      .join(" ") || "0下品"
  );
}
export function cash(n: number) {
  return (
    [
      Math.floor(n / 100) && Math.floor(n / 100) + "中品",
      n % 100 && (n % 100) + "下品",
    ]
      .filter(Boolean)
      .join("") || "0下品"
  );
}
export function short(s: State, n: number, upper = 0, supreme = 0) {
  const h = holdings(s);
  return supreme > h.supreme
    ? "缺" + (supreme - h.supreme) + "极品"
    : upper > h.upper
      ? "缺" + (upper - h.upper) + "上品"
      : s.stones < n
        ? "还差 " + cash(n - s.stones)
        : "";
}
export function transfer(s: State, n: number, upper = 0, supreme = 0) {
  if (
    ![n, upper, supreme].every(Number.isSafeInteger) ||
    short(s, -n, -upper, -supreme)
  )
    throw Error("灵石不足");
  s.stones += n;
  if (!s.estate && !upper && !supreme && (n < 100 || !s.realm)) return;
  const a = account(s);
  a.upper += upper;
  a.supreme += supreme;
  // A merchant pays whole middle stones. A broken one returns lower change.
  if (n > 0 && s.realm > 0) a.middle += Math.floor(n / 100);
  a.middle = Math.min(a.middle, Math.floor(s.stones / 100));
}
export function settleChange(s: State) {
  if (s.estate)
    s.estate.middle = Math.min(s.estate.middle, Math.floor(s.stones / 100));
}
export function purseChange(s: State, old: State) {
  const a = holdings(s),
    b = holdings(old);
  return (
    [
      ["极品", a.supreme - b.supreme],
      ["上品", a.upper - b.upper],
      ["中品", a.middle - b.middle],
      ["下品", a.lower - b.lower],
    ] as const
  )
    .filter(([, n]) => n)
    .map(([k, n]) => k + (n > 0 ? "+" : "") + n)
    .join(" · ");
}
export function remember(s: State, ...keys: import("./fortune").Event[]) {
  const h = history(s);
  for (const k of keys) if (!h.events.includes(k)) h.events.push(k);
  return h;
}
