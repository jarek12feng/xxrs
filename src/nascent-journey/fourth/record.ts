import type { State } from "../../world";
import { fateLetterId, rivalFate } from "../../conclave/old-debt/fate";
import { married, former, unbound } from "../../ties/record";
import { companionChronology } from "../../golden-story/companion";

export type Tie = "wife" | "past" | "former" | "beloved" | "captain" | "absent";
export interface Fourth {
  accepted: number;
  tie: Tie;
  invitation: "word" | "oath" | "race";
  reply?: "bless" | "regret";
  tide?: "hold" | "seize" | "both";
  duel?: import("../sword-exchange").SwordDuel;
  result?: "won" | "lost" | "yielded";
  end?: "share" | "keep" | "apart";
  decided?: number;
  returned?: number;
}
export function noticeMonth(s: State) {
  if(s.nascentJourney?.war?.origin==="thunder")return;
  const letters = s.correspondence?.letters;
  if (!Array.isArray(letters)) return;
  const letter = letters.find((l) => l?.id === fateLetterId);
  if (!letter) return;
  const fate = rivalFate(s);
  if (fate && "ascendedBy" in fate && letter.title === fate.title)
    return letter.received;
}
export function stillHere(s: State, when = s.month) {
  if (
    s.social.gender !== "male" ||
    !s.social.met ||
    s.foundationJourney.whereabouts === "missing"
  )
    return false;
  const life = companionChronology(s);
  return (
    !!life &&
    life.age - (s.month - when) < (life.goldenAt === null ? 2400 : 6000)
  );
}
export function bond(s: State, when = s.month): Tie {
  if (!stillHere(s, when)) return "absent";
  if (married(s)) return former(s) ? "former" : "wife";
  if (former(s)) return "past";
  if (s.foundationJourney.bond === "covenant" || unbound(s) || s.social.bonded)
    return "beloved";
  return "captain";
}
export const oldLove = (tie: Tie) =>
  tie === "beloved" || tie === "former" || tie === "past";
