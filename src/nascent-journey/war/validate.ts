import type { State } from "../../world";
import type { NascentJourney } from "../state";
import { readiness } from "../../combat/game";
import { married } from "../../ties/record";
import { northState } from "./north";
import { opponent, rounds } from "./bout";
import {
  FEUD_MONTHS,
  fronts,
  occupied,
  places,
  sides,
  spoils,
  pendingHe,
  type War,
} from "./record";
import { siteProof, canRecover } from "./discoveries";
import { prize } from "./rules";

export const hasScout = (s: State) =>
  Object.hasOwn(s.nascentJourney?.war ?? {}, "scout");
export function hasWar(s: State) {
  return (
    Object.hasOwn(s.nascentJourney ?? {}, "war") ||
    Object.hasOwn(s.nascentJourney?.ending?.snapshot ?? {}, "frontBonus") ||
    ["boundary", "intercept"].includes(s.conclave?.rival?.answer ?? "")
  );
}
const shape = (v: unknown, keys: readonly string[]) =>
  !!v &&
  typeof v === "object" &&
  !Array.isArray(v) &&
  Object.entries(v).every(([k, x]) => keys.includes(k) && x !== undefined);
export function validWar(j: NascentJourney, s?: State) {
  if (!Object.hasOwn(j, "war")) return true;
  const w = j.war;
  if (
    !s ||
    !w ||
    s.realm !== 3 ||
    (!s.nascentSoul?.thunder?.cleared &&
      !(w.origin === "legacy" && s.nascentSoul?.thunder?.legacyCompleted)) ||
    !shape(w, [
      "origin",
      "at",
      "opened",
      "north",
      "feud",
      "closed",
      "side",
      "signed",
      "scout",
      "claims",
      "losses",
      "fight",
      "siege",
      "finale",
      "ceded",
    ]) ||
    !shape(w.claims, places) ||
    !shape(w.losses, places)
  )
    return false;
  try {
    return validate(s, j, w);
  } catch {
    return false;
  }
}
function validate(s: State, j: NascentJourney, w: War) {
  const date = (m: unknown, min = 0): m is number =>
    typeof m === "number" &&
    Number.isSafeInteger(m) &&
    m >= min &&
    m <= s.month;
  if (
    !date(w.at) ||
    !["thunder", "legacy"].includes(w.origin) ||
    (w.origin === "thunder" && !!j.fourth) ||
    (w.origin === "legacy" && w.opened !== w.at) ||
    w.north !== northState(s, w)
  )
    return false;
  if (w.opened === undefined)
    return (
      s.nascentSoul.ability !== "done" &&
      Object.keys(w).every((k) =>
        ["origin", "at", "north", "claims", "losses"].includes(k),
      ) &&
      !Object.keys(w.claims).length &&
      !Object.keys(w.losses).length
    );
  if (!date(w.opened, w.at) || s.nascentSoul.ability !== "done") return false;
  if (w.feud !== undefined) {
    if (
      !w.north ||
      !date(w.closed, w.opened) ||
      w.closed > w.opened + FEUD_MONTHS ||
      ![
        "defeated",
        "exile",
        ...(married(s) ? ["honor", "ambush"] : ["slain"]),
      ].includes(w.feud)
    )
      return false;
    if (
      (w.feud === "exile" || w.feud === "defeated") &&
      w.losses.furnace === undefined
    )
      return false;
  } else if (
    w.closed !== undefined ||
    (pendingHe(w) && s.status === "alive" && s.month >= w.opened + FEUD_MONTHS)
  )
    return false;
  const won = spoils(w);
  if (w.side !== undefined) {
    if (
      !Object.hasOwn(sides, w.side) ||
      !date(w.signed, w.closed ?? w.opened) ||
      pendingHe(w) ||
      !j.boat.landed
    )
      return false;
  } else if (w.signed !== undefined || won.length || w.siege) return false;
  if (
    w.scout !== undefined &&
    (!w.side ||
      !date(w.scout, w.signed) ||
      w.scout >= w.opened + fronts.furnace.deadline ||
      w.feud === "exile" ||
      w.feud === "defeated" ||
      w.scout > (w.losses.furnace ?? s.month) ||
      w.scout > (w.claims.furnace?.at ?? s.month) ||
      w.scout > (w.finale ?? s.month))
  )
    return false;
  const seen = new Set<string>();
  for (const k of places) {
    const l = w.losses[k],
      c = w.claims[k];
    if (
      l !== undefined &&
      !(
        k === "furnace" &&
        w.closed === l &&
        (w.feud === "defeated" || w.feud === "exile")
      ) &&
      (!w.side || !date(l, w.signed))
    )
      return false;
    if (!c) continue;
    if (
      !shape(c, ["at", "method"]) ||
      !date(c.at, l ?? w.signed) ||
      !["claim", "win", "pledge", "barter", "map", "trace"].includes(c.method)
    )
      return false;
    const held = occupied(w, k, c.at);
    if (
      (c.method === "trace" && !canRecover(j, k)) ||
      (c.method === "claim" && (!siteProof(j, k) || held)) ||
      (!["trace", "claim", "win"].includes(c.method) && !held) ||
      (c.method === "barter" && w.side === "force")
    )
      return false;
    if (
      (c.method === "map" &&
        (k === "steles" || !w.claims.steles || w.claims.steles.at > c.at)) ||
      (c.method === "pledge" && w.side !== "house")
    )
      return false;
    if (["map", "pledge"].includes(c.method) && seen.has(c.method))
      return false;
    seen.add(c.method);
  }
  const canEnd = j.pilgrimage.monument && won.length > 0;
  if (w.siege !== undefined) {
    if (
      !canEnd ||
      !date(w.finale, w.signed) ||
      !["broke", "ceded", "shared"].includes(w.siege) ||
      won.some((k) => w.claims[k]!.at > w.finale!) ||
      (w.siege === "shared" && (w.side !== "league" || won.length < 2)) ||
      w.ceded !== (w.siege === "ceded" ? prize(w) : undefined)
    )
      return false;
  } else if (
    w.finale !== undefined ||
    w.ceded !== undefined ||
    (won.length && j.ending.snapshot)
  )
    return false;
  const f = w.fight;
  if (!f) return true;
  if (
    !shape(f, ["field", "battle", "fair", "previous"]) ||
    !shape(f.battle, ["turn", "hp", "enemy"]) ||
    w.siege ||
    j.travel ||
    s.pending ||
    s.social.scene ||
    s.status !== "alive" ||
    j.ending.snapshot ||
    j.ending.outcome !== "none" ||
    j.boat.lifted ||
    j.fourth?.duel ||
    j.ruan?.duel ||
    j.people?.duel ||
    j.starRecovery?.fight
  )
    return false;
  if (f.field === "he") {
    if (
      !pendingHe(w) ||
      j.location !== "ferry" ||
      (married(s) ? typeof f.fair !== "boolean" : f.fair !== undefined)
    )
      return false;
  } else if (
    f.fair !== undefined ||
    !w.side ||
    (f.field === "siege"
      ? !canEnd || j.location !== "gate"
      : !Object.hasOwn(fronts, f.field) ||
        j.location !== f.field ||
        !!w.claims[f.field])
  )
    return false;
  const d = f.battle,
    max = readiness(s, 1).hp,
    other = opponent(s, f.field).hp;
  return (
    [d.hp, d.turn, d.enemy].every(Number.isSafeInteger) &&
    d.hp > 0 &&
    d.hp <= max &&
    d.enemy > 0 &&
    d.enemy <= other &&
    (f.previous === undefined || (d.turn > 0 && ["guard", "strike", "discern"].includes(f.previous))) &&
    d.turn >= 0 &&
    d.turn < rounds(f.field) &&
    (d.turn > 0 || (d.hp === max && d.enemy === other))
  );
}
