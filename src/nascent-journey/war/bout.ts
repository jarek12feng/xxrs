import { warden, gateKeeper } from "../../timeline/council";
import type { State } from "../../world";
import { result } from "../../conclave/old-debt/record";
import { hasMirror } from "../../conclave/old-debt/mirror";
import { guestProfile } from "./invitations";
import { isGuest, fronts, occupied, spoils, type Field } from "./record";

export const masterArt = "characters/market-steward";
export const rounds = (field: Field) => (field === "siege" || field === "inviteShen" ? 8 : 6);
const tide = ["guard", "discern", "strike"] as const;
const frost = ["discern", "strike", "guard"] as const;
const master = [
  "strike",
  "guard",
  "discern",
  "guard",
  "strike",
  "discern",
] as const;
export function opponent(s: State, field: Field) {
  if (isGuest(field)) return guestProfile(s,field);
  const w = s.nascentJourney.war!;
  const base = { realm: 3 as const, stage: 0 };
  if (field === "he") {
    const mark = result(s),
      boost =
        (hasMirror(s) ? 24 : 0) +
        (mark === "lost" || mark === "passed" ? 18 : 0);
    return {
      ...base,
      name: "贺崇",
      art: "secret-pact/he-chong-combat",
      hp: (w.north === "first" ? 376 : w.north === "late" ? 274 : 336) + boost,
      attack: w.north === "first" ? 71 : w.north === "late" ? 59 : 66,
      pattern: hasMirror(s) ? frost : tide,
    };
  }
  const feud =
    w.feud === "ambush" ||
    w.feud === "slain" ||
    ["contest", "intercept"].includes(s.conclave.rival?.answer ?? "") ||
    s.ties?.loss?.cause === "betray";
  const strength = w.side === "force" ? -20 : w.side === "league" ? -10 : 0;
  if (field === "siege") {
    const reserves = 5 - spoils(w).length;
    return {
      ...base,
      name: gateKeeper(s),
      art: masterArt,
      hp: 408 + reserves * 24 + strength + (feud ? 20 : 0),
      attack: 67 + reserves * 2,
      pattern: master,
    };
  }
  const ice = fronts[field].sect === "照霜门";
  const fort = occupied(w, field, s.month);
  const guard =
    (field === "furnace" && w.scout !== undefined ? -24 : 0) +
    (!ice && feud ? 22 : 0) +
    (fort ? 52 : 0) +
    (w.losses[field] ? 14 : 0);
  return {
    ...base,
    ...warden(s,ice),
    hp: 302 + guard + strength,
    attack: fort ? 68 : 62,
    pattern: ice ? frost : tide,
  };
}
