import { draw } from "../../combat/random";
import type { State } from "../../world";

// One extra order per realm. A fair never draws from the complete equipment
// catalogue: trial prizes, unique relics and scrolls are not fungible goods.
const pools = [
  ["qi-bell", "qi-notes", "qi-clarity", "qi-healing"],
  ["foundation-marrow", "foundation-herb", "foundation-ward"],
  ["golden-case", "golden-drum", "golden-banner"],
  ["soul-case", "soul-drum", "soul-banner"],
];
const supplies = ["qi-herbs", "foundation-herbs", "golden-herbs", "soul-herbs"];
const named = [
  ["pill"],
  ["mirror", "crystal", "medicine"],
  ["ore", "map", "scroll", "seed", "key", "copper"],
  ["gem"],
];

export interface FairRecord {
  wish?: string;
  won?: string[];
}

// Independent stream: a combat roll or opening the slip cannot reroll a lot.
export function selection(s: State, realm: number = s.realm) {
  const pool = pools[realm]!;
  const seed =
    Math.imul(
      (s.birthSeed ?? s.life) ^ Math.imul(realm + 1, 0x9e3779b9),
      0x45d9f3b,
    ) >>> 0;
  const roll = draw(draw(seed).seed);
  return [pool[Math.floor(roll.value * pool.length)]!, supplies[realm]!];
}
export function ordered(s: State) {
  const ids = selection(s);
  return s.qiJourney.volume!.fair?.won?.some((k) => ids.includes(k)) ?? false;
}
export function validFair(s: State, version: number) {
  const b = s.qiJourney.volume!;
  if (!Object.hasOwn(b, "fair")) return true;
  const f = b.fair;
  if (
    version < 195 ||
    !f ||
    typeof f !== "object" ||
    Array.isArray(f) ||
    !Number.isInteger(s.realm) ||
    !pools[s.realm] ||
    !Object.keys(f).length ||
    Object.keys(f).some((k) => k !== "wish" && k !== "won")
  )
    return false;
  const available = new Set<string>();
  const orders = new Set<number>();
  if (
    Object.hasOwn(f, "won") &&
    (!Array.isArray(f.won) || !f.won.length || f.won.length > s.realm + 1)
  )
    return false;
  for (let i = 0; i <= s.realm; i++) {
    const ids = selection(s, i);
    for (const id of named[i]!) available.add(id);
    for (const id of ids) {
      if (f.won?.includes(id)) orders.add(i);
    }
    if (!orders.has(i)) for (const id of ids) available.add(id);
  }
  return (
    orders.size === (f.won?.length ?? 0) &&
    (!Object.hasOwn(f, "wish") || available.has(f.wish!))
  );
}
