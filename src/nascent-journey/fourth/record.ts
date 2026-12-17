import { distant } from "./consequence";
import type { State } from "../../world";
import type { Move } from "../../combat";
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
const dock = {
  blessPair: "还信，祝他们长久",
  confideLove: "坦言至今仍会想她",
  openLetter: "问她那封未寄的信",
  signTogether: "同署救舟分简之约",
  raceAlone: "各凭本事，不立约",
};
const bridge = {
  holdBoat: "托住第四舟",
  takeHeart: "抢先收取潮心",
  saveBoth: "分念托舟，同时收心",
  startContest: "与贺崇争简",
  giveWay: "让他先取原简",
  heGuard: "守住中流",
  heStrike: "截断回潮",
  heRead: "辨清灯影",
  heStop: "收手认让",
  copyTogether: "同拓真解，传给渡工",
  takeOriginal: "独留原简",
  separate: "不取副本，分舟离开",
};
export const labels = { ...dock, ...bridge };
export type FourthMove = keyof typeof labels;
export const isFourth = (k: string): k is FourthMove =>
  Object.hasOwn(labels, k);
export const fourthSites = Object.fromEntries(
  Object.keys(labels).map((k) => [
    k,
    [Object.hasOwn(dock, k) ? "ferry" : "furnace"],
  ]),
) as Record<FourthMove, ["ferry" | "furnace"]>;
export const exchanges = {
  heGuard: "guard",
  heStrike: "strike",
  heRead: "discern",
} as const;
export const isTurn = (k: string): k is keyof typeof exchanges =>
  Object.hasOwn(exchanges, k);
export const fightMoves: Record<Move, FourthMove> = {
  guard: "heGuard",
  strike: "heStrike",
  discern: "heRead",
};
export function promotion(s: State) {
  if (s.realm !== 3 || s.ties?.loss || !s.nascentSoul?.thunder?.cleared) return;
  const fate = rivalFate(s);
  if (fate && "ascendedBy" in fate) return fate.ascendedBy;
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
export const canAnswer = (f: Fourth) =>
  f.tie === "former" && f.invitation === "word" && !f.reply && !f.tide;
export function available(s: State) {
  const j = s.nascentJourney;
  if (
    s.status !== "alive" ||
    s.realm !== 3 ||
    s.nascentSoul.ability !== "done" ||
    j.travel ||
    j.ending.snapshot ||
    j.ruan ||
    j.hearing ||
    s.ties?.loss
  )
    return false;
  if (j.fourth)
    return (
      !j.fourth.end &&
      (j.location === "furnace" ||
        (j.location === "ferry" && canAnswer(j.fourth) && stillHere(s)))
    );
  return j.location === "ferry" && noticeMonth(s) !== undefined;
}
export const oldLove = (tie: Tie) =>
  tie === "beloved" || tie === "former" || tie === "past";
export const pilot = (s: State) => {
  const f = s.nascentJourney.fourth;
  return !!f?.end && f.tie !== "absent" && !distant(f) && stillHere(s);
};
