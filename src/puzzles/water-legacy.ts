import type { CombatAdjustment, Move } from "../combat";
import { foundationCap, qiCap } from "../progression/caps";
import type { State } from "../world";
import type { Shallows } from "./shallows";

type Site = keyof Shallows;
export function bellOffer(s: State) {
  if (s.qiJourney.gates !== 1 || s.treasures.owned.bell) return;
  const w = s.qiJourney.volume?.shallows;
  const spring = w?.spring?.result === "won";
  const sluice = w?.sluice?.result === "won";
  if (!spring && !sluice) return;
  const both = spring && sluice;
  const price = both ? 8 : 16;
  const labor = Math.max(0, Math.ceil((price - s.stones) / 2));
  return { both, labor, price, cash: price - 2 * labor };
}

const pairs = [
  ["spring", "sluice"],
  ["well", "pool"],
  ["shell", "stele"],
] as const;
const lines = {
  blade: { name: "分潮剑", move: "strike", text: "反击时追剑", damage: 7, incoming: 0 },
  breath: { name: "返潮息", move: "discern", text: "辨影时卸力还击", damage: 4, incoming: -4 },
  spring: { name: "青藤绕水", move: "guard", text: "守势时缠敌护身", damage: 2, incoming: -6 },
} as const;

function form(s: State) {
  const main = s.journey.main;
  return main === "blade" || main === "breath" || main === "spring" ? lines[main] : undefined;
}

// Each pair opens a different exchange. A solver who missed an earlier pair
// can still learn the later ones. No separate counter or equipped slot.
function paired(s: State, turn: number) {
  const w = s.qiJourney.volume?.shallows;
  const pair = pairs[turn];
  return pair && w?.[pair[0]]?.result === "won" && w[pair[1]]?.result === "won";
}

export function joinedCurrents(s: State) {
  return pairs.reduce((n, _, i) => n + Number(!!paired(s, i)), 0);
}

export function waterForm(s: State, turn: number, move: Move):
  Extract<CombatAdjustment, { phase: "exchange" }> | undefined {
  const art = form(s);
  if (!art || move !== art.move || !paired(s, turn)) return;
  return {
    phase: "exchange",
    damage: art.damage,
    incoming: art.incoming,
    note: art.name,
  };
}

export function waterTeaching(s: State, lesson: string) {
  const site = lesson === "moon" ? "pool" : lesson;
  const i = pairs.findIndex(([a, b]) => a === site || b === site);
  const art = form(s);
  return art && paired(s, i)
    ? art.name + " · " + ["首合", "第二合", "第三合"][i] + art.text
    : "";
}

// Low arrays release stored essence once, at the irreversible seal command.
// High arrays instead change the time quoted for a retreat in this realm.
export function waterGain(s: State, site: Site) {
  if (site === "spring" || site === "sluice")
    return Math.max(0, Math.min(24, qiCap(s) - s.qi));
  if (site === "well" || site === "pool")
    return Math.max(0, Math.min(36, foundationCap(s) - s.foundationJourney.cultivation));
  return 0;
}

export function waterStudy(s: State, realm = s.realm) {
  const w = s.qiJourney.volume?.shallows;
  const tide = realm === 2;
  if (!w || (realm !== 2 && realm !== 3) || w[tide ? "shell" : "stele"]?.result !== "won")
    return;
  return {
    name: tide ? "三涡行丹" : "踏星归窍",
    percent: w[tide ? "well" : "pool"]?.result === "won" ? 10 : 6,
  };
}
