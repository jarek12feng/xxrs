import {wenEnd} from "../../household/lifetime";
import { rivalLoadout } from "../../combat";
import type { State } from "../../world";
import type { Estate, School } from "../holdings";
import { lives } from "../../timeline/cultivators";
import { companionMilestone } from "../../golden-story/companion";
function profile(
  name: Parameters<typeof rivalLoadout>[0],
  school: School,
  place: string,
) {
  const { artifact, technique } = rivalLoadout(name);
  return [name, school, artifact, place, technique] as const;
}
export const cast = {
  su: profile("苏婉宁", "breath", "观潮台"),
  qin: profile("秦照晚", "blade", "北岭刀炉"),
  he: profile("贺崇", "blade", "北台剑池"),
  ruan: profile("阮芷", "blade", "石灯台"),
  sect: ["骆清商", "breath", "七针匣", "照霜针室", "锁脉诀"],
  lamp: ["罗敬川", "breath", "验脉灯", "古渡灯窟", "移脉诀"],
  student: ["沈砚舟", "spring", "渡口阵旗", "渡口别院", "守渡诀"],
  gu: profile("顾沧遥", "breath", "回澜堤"),
  ji: profile("纪闻霜", "blade", "雪岭药圃"),
  ye: profile("叶问苓", "breath", "百川阵室"),
  que: profile("阙行舟", "blade", "天炉别府"),
  wen: ["温蘅", "spring", "九针", "药庐", "回脉诀"],
  shen: profile("沈渡虚", "breath", "界闸石室"),
} as const;
export type Peer = keyof typeof cast;
export const ids = Object.keys(cast) as Peer[];
export const auctions = ["sand", "bud", "fire", "gem"] as const;
export type Prize = (typeof auctions)[number];
export const eligible: Record<Prize, Peer[]> = {
  sand: ["qin", "he", "gu", "ye"],
  bud: ["su", "sect", "ji", "wen"],
  fire: ["qin", "que", "he", "ruan"],
  gem: ["su", "qin", "ji", "que", "gu", "shen", "ruan"],
};
export const titles = {
  sand: "沉江剑砂",
  bud: "双生莲髓",
  fire: "天炉紫焰",
  gem: "归墟晶心",
};
export const deals = [
  "passed",
  "yield",
  "buy",
  "won",
  "lost",
  "shared",
] as const;
export type Deal = {
  rival: Peer;
  way: (typeof deals)[number];
  price: number;
  month: number;
  partner: Peer | "";
};
export interface Home {
  since: number;
  coins: number;
  upper: number;
  supreme: number;
  level: number;
  art: number;
  tool: number;
  stock: number;
  next: number;
  trial: number;
  tried: number;
  made: number;
  wound: number;
  spent: number;
  earned: number;
  used: number;
  invested: number;
  crystal: boolean;
  relation: number;
  assist: boolean;
  inherited: boolean;
  last: string;
  at: number;
}
export interface Households {
  people: Partial<Record<Peer, Home>>;
  deals: Partial<Record<Prize, Deal>>;
}
export const implement = (s: State, k: Peer) =>
  get(s, k)?.inherited ? cast.he[2] : cast[k][2];
export const get = (s: State, k: Peer) => s.estate?.peers?.people?.[k];
export const school = (s: State, k: Peer): School =>
  k === "student" ? (s.high?.lives?.student?.art ?? "spring") : cast[k][1];
export const marked = (s: State, k: string) => s.high!.marks.includes(k);
export const lifeOf = (s: State, k: Peer) =>
  k === "sect"
    ? s.high?.lives?.frost
    : k === "lamp" || k === "student"
      ? s.high?.lives?.[k]
      : undefined;
export const chronicled = (k: Peer) =>
  k === "gu" || k === "ye" || k === "shen" || k === "wen"
    ? lives[k]
    : k === "ji"
      ? lives.frost
      : undefined;
export function active(s: State, k: Peer) {
  const v = s.high!,
    has = (m: string) => marked(s, m),
    r = lifeOf(s, k);
  if (k === "su")
    return (
      !has("suCross") &&
      !has("firstSu") &&
      !has("suAhead") &&
      (has("suLearn")
        ? s.month < (s.social.metMonth ?? 0) + 11712
        : companionMilestone(s)?.id !== 3)
    );
  if (k === "qin")
    return (
      !["qinDead", "qinCut", "qinDepart", "qinCross", "qinLed"].some(has) &&
      s.month <
        12 *
          ((
            v.bladeTrial
              ? !v.bladeTrial.formed
              : has("qinHurt") && !has("qinOffer")
          )
            ? 454
            : 954)
    );
  if (k === "he")
    return (
      !has("heDead") &&
      !has("heClosed") &&
      s.month < 12 * (has("wick") ? 950 : 450)
    );
  if (k === "wen") return !has("lostWen") && s.month<wenEnd(s);
  if (k === "lamp" || k === "student" || (k === "sect" && r))
    return (
      !!r &&
      !r.passed &&
      s.month < r.end &&
      !["disabled", "held", "executed", "exiled"].includes(r.stage)
    );
  if (k === "sect") return s.month < 3960;
  if (k === "ruan") return s.month < 12 * (get(s, k)?.made ? 970 : 470);
  return s.month < (chronicled(k)?.end ?? 10800);
}
// Existing bid and life purses remain the single source of spendable change.
// Whole high grade crystals are kept out of those purses.
const oldBidder = (k: Peer) =>
  k === "su" || k === "qin" || k === "he" || k === "sect";
export function change(s: State, k: Peer) {
  const r = lifeOf(s, k);
  return r ? r.cash : oldBidder(k) ? s.high!.funds[k] : (get(s, k)?.coins ?? 0);
}
export function credit(s: State, k: Peer, n: number) {
  const r = lifeOf(s, k);
  if (r) r.cash += n;
  else if (oldBidder(k)) s.high!.funds[k] += n;
  else get(s, k)!.coins += n;
}
export function pay(s: State, k: Peer, n: number, u = 0) {
  const a = get(s, k);
  if (!a || change(s, k) < n || a.upper < u) return false;
  credit(s, k, -n);
  a.upper -= u;
  a.spent += n + 10000 * u;
  return true;
}
export function purse(s: State, k: Peer) {
  const n = change(s, k),
    h = get(s, k);
  return {
    lower: n % 100,
    middle: Math.floor(n / 100),
    upper: h?.upper ?? 0,
    supreme: h?.supreme ?? 0,
  };
}
export function note(s: State, k: Peer, line: string) {
  const h = get(s, k)!;
  h.last = line;
  h.at = s.month;
}
export function tier(s: State, k: Peer) {
  const v = s.high!,
    r = lifeOf(s, k);
  if (k === "student") {
    const c = v.lives!.student!;
    return c.made ? 3 : c.golden ? 2 : c.foundation ? 1 : 0;
  }
  if (k === "lamp") return r?.made ? 2 : 1;
  if (k === "su") return marked(s, "suLearn") ? 3 : 2;
  if (k === "qin") return v.bladeTrial?.formed ? 3 : 2;
  if (k === "sect") return r?.made ? 3 : 2;
  if (k === "he" || k === "ruan") return get(s, k)?.made ? 3 : 2;
  const path = chronicled(k);
  return path
    ? ([...path.steps].reverse().find((row) => row[0] * 12 <= s.month)?.[1] ??
        1)
    : 3;
}
function initial(month: number, coins: number, upper: number): Home {
  return {
    since: month,
    coins,
    upper,
    supreme: 0,
    level: 0,
    art: 0,
    tool: 0,
    stock: 0,
    next: month + 36,
    trial: month + 240,
    tried: 0,
    made: 0,
    wound: 0,
    spent: 0,
    earned: 0,
    used: 0,
    invested: 0,
    crystal: false,
    relation: 0,
    assist: false,
    inherited: false,
    last: "",
    at: month,
  };
}
const capital: Partial<Record<Peer, number>> = {
  ruan: 1800,
  gu: 6800,
  ji: 4200,
  ye: 3200,
  que: 14600,
  wen: 4600,
  shen: 18400,
};
export function openHouses(s: State, a: Estate) {
  const houses = (a.peers ??= { people: {}, deals: {} });
  for (const k of ids) {
    if (houses.people[k] || !active(s, k)) continue;
    const own = !oldBidder(k) && !lifeOf(s, k);
    const seed = own ? (capital[k] ?? 0) : 0;
    const reserve = a.history?.reserve;
    const upper = reserve && oldBidder(k) ? reserve[k] : 0;
    if (reserve && oldBidder(k)) reserve[k] = 0;
    const h = (houses.people[k] = initial(s.month, seed, upper));
    if (k === "he" && s.second!.flags.scar) h.relation = -1;
    if (k === "he" && s.second!.flags.cured) h.relation = 1;
    if (k === "su" || k === "qin") h.relation = Number(s.high!.bond === k);
  }
  return houses;
}
export const owns = (s: State, k: Peer, key: Prize) => {
  const d = s.estate?.peers?.deals[key];
  return d?.rival === k && d.way !== "buy" && d.way !== "won";
};
export const taken = (s: State, key: Prize) => {
  const d = s.estate?.peers?.deals[key];
  return !!d && ["buy", "won", "shared"].includes(d.way);
};
export function award(s: State, k: Peer) {
  const h = get(s, k)!;
  h.supreme++;
}
export function burn(s: State, k: Peer) {
  const h = get(s, k);
  if (!h?.supreme) return false;
  h.supreme--;
  h.used++;
  return true;
}
// Read-only validation, including attribution of each unique crystal.
export function validHomes(s: State, a: Estate, version: number) {
  if (!Object.hasOwn(a, "peers")) return true;
  const x = a.peers;
  if (
    !x ||
    !s.high ||
    version < 180 ||
    !x.people ||
    !x.deals ||
    Object.keys(x).length !== 2 ||
    [x.people, x.deals].some((v) => typeof v !== "object" || Array.isArray(v))
  )
    return false;
  const num = (v: number, max = 1e9) =>
    Number.isSafeInteger(v) && v >= 0 && v <= max;
  for (const [id, d] of Object.entries(x.deals)) {
    if (
      !auctions.includes(id as Prize) ||
      !d ||
      !eligible[id as Prize].includes(d.rival) ||
      Object.keys(d).length !== 5 ||
      (d.partner !== "" &&
        (!x.people[d.partner] ||
          d.partner !== "he" ||
          (d.rival !== "su" && d.rival !== "ruan") ||
          (d.rival === "su" && !s.high.marks?.includes?.("suHe")) ||
          (d.rival === "ruan" && !s.high.marks?.includes?.("wick")))) ||
      !ids.includes(d.rival) ||
      !x.people[d.rival] ||
      !deals.includes(d.way) ||
      !num(d.price, id === "fire" || id === "gem" ? 6 : 5400) ||
      (d.way === "won") !== (d.price === 0) ||
      ((id === "sand" || id === "bud") && d.price % 150 !== 0) ||
      (d.partner !== "" && !["passed", "yield", "lost"].includes(d.way)) ||
      !num(d.month, s.month) ||
      d.month < x.people[d.rival]!.since ||
      (id === "gem" && d.way === "shared")
    )
      return false;
  }
  const model = initial(0, 0, 0);
  for (const [id, h] of Object.entries(x.people)) {
    const k = id as Peer;
    if (
      !ids.includes(k) ||
      !h ||
      Array.isArray(h) ||
      Object.keys(h).length !== Object.keys(model).length
    )
      return false;
    for (const prop of Object.keys(model) as (keyof Home)[]) {
      const value = h[prop];
      if (
        typeof value !== typeof model[prop] ||
        (typeof value === "number" &&
          !num(prop === "relation" ? value + 5 : value))
      )
        return false;
    }
    if (
      h.since < s.high.started ||
      h.since > s.month ||
      h.at > s.month ||
      h.at < h.since ||
      h.last.length > 120 ||
      h.next < h.since ||
      h.next > s.month + 72 ||
      h.trial > s.month + 360 ||
      h.made > s.month ||
      h.wound > s.month + 120 ||
      h.stock > 3 ||
      h.level > 2 ||
      h.art > 2 ||
      h.tool > 2 ||
      h.relation > 5 ||
      h.upper > 10000 ||
      h.tried > 8 ||
      (h.tried && k !== "he" && k !== "ruan") ||
      (h.made && (!h.tried || h.made < h.since)) ||
      (h.inherited && (k !== "ruan" || !s.high.marks?.includes?.("heDead"))) ||
      (h.coins && (oldBidder(k) || k === "student" || k === "lamp"))
    )
      return false;
    if (
      (h.invested &&
        (h.invested > s.month ||
          h.invested < h.since ||
          h.level < 2 ||
          !["sand", "bud", "fire"].some((key) => owns(s, k, key as Prize)))) ||
      (h.crystal && (!h.invested || s.month - h.invested < 360))
    )
      return false;
    const gift =
      Number(!!a.history?.events.includes("giftStone") && s.high.bond === k) +
      Number(!!a.history?.events.includes("leftGem") && k === "student");
    const sources = Number(owns(s, k, "gem")) + Number(h.crystal);
    if (
      h.used + h.supreme !== sources + gift &&
      !(gift && h.used + h.supreme === sources && h.since > s.high.started)
    )
      return false;
  }
  return true;
}
