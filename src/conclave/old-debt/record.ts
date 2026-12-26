import { married } from "../../ties/record";
import { validWick, type Wick, type WickMove } from "./wick";
import type { BellMove } from "./bell";
import type { State } from "../../world";
import { conclaveEdition } from "../calendar";
import { presentTidePartner, tidePartner } from "./paired-tide";

export type Bank = "lamp" | "wake";
export type Claim = "lift" | "sink" | "split" | "pass";
export type Answer =
  | "intercept"
  | "boundary"
  | "witness"
  | "refuse"
  | "reverse"
  | "contest"
  | "petition";
export type DebtMove =
  | Bank
  | Claim
  | Exclude<Answer, "boundary" | "intercept">
  | BellMove
  | WickMove;
export const bindsLightning = (answer?: Answer) =>
  answer === "contest" || answer === "intercept";
export interface RivalDebt {
  arrived: number;
  wick?: Wick;
  bank?: Bank;
  claim?: Claim;
  answered?: number;
  answer?: Answer;
}

export function oldGrudge(s: State) {
  const p = s.secretPact;
  return (
    p?.stage === "resolved" &&
    p.trial === "complete" &&
    p.aggressor !== "none" &&
    !p.settled
  );
}
export function doubled(
  s: State,
  month = s.conclave.rival?.arrived ?? s.month,
) {
  const first = conclaveEdition(s, 1);
  return !!first && month >= first.closeAt;
}
export function trueBank(s: State) {
  const bank = doubled(s) ? "lamp" : "wake";
  // Pei's copy of the bridge footwork lets He switch the loaded cord.
  return tidePartner(s) === "peer" ? (bank === "lamp" ? "wake" : "lamp") : bank;
}
export function release(s: State) {
  const current = s.conclave.route === "current";
  // Otherwise He lifts the ring to expose the missing sword trace for Pei.
  if (tidePartner(s) === "player") return current ? "lift" : "sink";
  return current ? "sink" : "lift";
}
export function result(s: State) {
  const r = s.conclave.rival;
  if (!r) return;
  if (r.claim === "pass") return "passed";
  if (r.bank && r.bank !== trueBank(s)) return "lost";
  if (!r.claim) return;
  return r.claim === "split"
    ? "shared"
    : r.claim === release(s)
      ? "won"
      : "lost";
}
export function holdsMark(s: State) {
  const outcome = result(s);
  return outcome === "shared" || outcome === "won";
}
export const canContest = (s: State) =>
  result(s) === "won" && s.conclave.bell?.choice !== "join";
export const settled = (r: RivalDebt) => r.answer === "witness";
export function validRival(s: State) {
  const c = s.conclave,
    r = c.rival,
    p = s.secretPact,
    first = conclaveEdition(s, 1);
  if (
    !r ||
    !first ||
    !p ||
    p.stage !== "resolved" ||
    p.trial !== "complete" ||
    p.aggressor === "none" ||
    p.settled !== settled(r) ||
    s.realm < 2 ||
    c.wins < 2 ||
    c.route === "none" ||
    (!c.depth && !c.supplies) ||
    !Number.isSafeInteger(r.arrived) ||
    r.arrived < first.openAt ||
    r.arrived > s.month
  )
    return false;
  if (!validWick(s)) return false;
  if (Object.hasOwn(r, "bank") && r.bank !== "lamp" && r.bank !== "wake")
    return false;
  if (
    Object.hasOwn(r, "claim") &&
    r.claim !== "pass" &&
    (!["lift", "sink", "split"].includes(r.claim!) || r.bank !== trueBank(s))
  )
    return false;
  if (r.claim === "pass" && r.bank && r.bank !== trueBank(s)) return false;
  if ((c.depth > 0 || c.duel?.kind === "vault") && !result(s)) return false;
  if (!Object.hasOwn(r, "answer") && !Object.hasOwn(r, "answered")) return true;
  return (
    c.depth === 2 &&
    !!s.nascentSoul?.thunder?.discovered &&
    Number.isSafeInteger(r.answered) &&
    r.answered! >= r.arrived &&
    r.answered! <= s.month &&
    ((r.answer === "boundary" && !married(s)) ||
      r.answer === "witness" ||
      r.answer === "petition" ||
      r.answer === "refuse" ||
      (bindsLightning(r.answer) &&
        canContest(s) &&
        (r.answer !== "intercept" || !married(s))) ||
      (r.answer === "reverse" && holdsMark(s)))
  );
}
export function atPlatform(s: State) {
  return (
    !!s.conclave.rival &&
    s.realm === 2 &&
    s.nascentSoul.thunder.discovered &&
    s.outerSea.location === "ferry" &&
    s.conclave.location === "away" &&
    s.lizhao.location === "away"
  );
}
export function arrival(s: State) {
  if (!s.conclave.depth && !s.conclave.rival && oldGrudge(s)) {
    s.conclave.rival = { arrived: s.month };
    if (tidePartner(s)) return "渡灯社的红缆横过水面。贺崇左手按着分潮符，缆的另一头，裴逐风已踏上外桩。";
    return "渡灯社的红缆已经横过水面。贺崇先你一步，手正按在分潮符上。";
  }
  return "";
}
export function yieldClaim(s: State) {
  if (!s.conclave.depth && s.conclave.rival && !result(s)) {
    s.conclave.rival.claim = "pass";
    if (presentTidePartner(s)) return "你径直走向守珠傀儡。裴逐风撤步让路，贺崇收走铜符，回浪卷向你的脚下。";
    return "你径直走向守珠傀儡。贺崇收走铜符，回浪卷向你的脚下。";
  }
  return "";
}
