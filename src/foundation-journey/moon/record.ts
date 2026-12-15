import type { State } from "../../world";

export type Bank = "disc" | "flame";
export type Prize = "edge" | "bloom" | "echo";
export type MoonMove =
  "reply" | "mirror" | "lamp" | "measure" | Bank | "dive" | Prize;
export interface MoonPool {
  sent: number;
  mirror?: true;
  lamp?: true;
  measured?: "mirror" | "sense";
  bank?: Bank;
  pulled?: true;
  wonAt?: number;
  lotus?: true;
  prize?: Prize;
}
export const rivalMonths = 6;
export const late = (m: MoonPool, month: number) =>
  (m.wonAt ?? month) - m.sent >= rivalMonths;
// Victory locks the race even if the player leaves before choosing a prize.
export function mirrorOwner(s: State) {
  const m = s.foundationJourney.moon;
  if (!m) return;
  if (late(m, s.month)) return "he";
  if (m.prize === "edge") return "player";
  return "pool";
}
export const bankFor = (s: State): Bank =>
  s.foundationJourney.heroine.map === "public" ? "flame" : "disc";
export const grateful = (s: State) =>
  !!s.foundationJourney.cliff?.turns?.includes("he") ||
  s.secretPact.settled ||
  s.secretPact.aggressor === "none";
export function poolChapter(s: State) {
  const q = s.foundationJourney;
  return (
    s.social.gender === "male" &&
    q.heroine?.expedition &&
    q.reunion &&
    q.target === "companion" &&
    q.rescue === 4 &&
    q.won.includes("rescue") &&
    s.secretPact.trial === "complete"
  );
}
export function poolHere(s: State) {
  const q = s.foundationJourney;
  return (
    s.realm === 1 &&
    q.location === "frontier" &&
    poolChapter(s) &&
    s.secretPact.site === "away" &&
    s.outerSea.location === "home" &&
    !q.won.includes("culmination")
  );
}
export function poolFight(s: State) {
  const m = s.foundationJourney.moon;
  return !!m?.bank && m.wonAt === undefined && poolHere(s);
}
export function validMoon(s: State) {
  const q = s.foundationJourney,
    m = q.moon,
    won = q.won.includes("moon"),
    active = q.duel?.id === "moon";
  if (!Object.hasOwn(q, "moon")) return !won && !active;
  if (
    !m ||
    typeof m !== "object" ||
    Array.isArray(m) ||
    s.realm < 1 ||
    !s.social ||
    !s.secretPact ||
    !poolChapter(s)
  )
    return false;
  const keys = [
    "sent",
    "mirror",
    "lamp",
    "measured",
    "bank",
    "pulled",
    "wonAt",
    "lotus",
    "prize",
  ];
  if (
    !Object.keys(m).every((k) => keys.includes(k)) ||
    !Number.isSafeInteger(m.sent) ||
    m.sent < (q.departedAt ?? 0) ||
    m.sent > s.month
  )
    return false;
  for (const k of ["mirror", "lamp", "pulled", "lotus"] as const)
    if (Object.hasOwn(m, k) && m[k] !== true) return false;
  if (
    Object.hasOwn(m, "measured") &&
    (!(m.lamp && m.mirror) ||
      (m.measured !== "mirror" && m.measured !== "sense"))
  )
    return false;
  if (
    Object.hasOwn(m, "bank") &&
    (!(m.lamp && m.mirror) || !(m.bank === "disc" || m.bank === "flame"))
  )
    return false;
  if (
    active &&
    (!s.outerSea || !poolFight(s) || q.duel?.ruleset !== 2 || s.month <= m.sent)
  )
    return false;
  if (m.pulled && (!m.bank || s.month <= m.sent)) return false;
  if (
    won !== Object.hasOwn(m, "wonAt") ||
    (won &&
      (!Number.isSafeInteger(m.wonAt) ||
        m.wonAt! <= m.sent ||
        m.wonAt! > s.month ||
        !m.bank))
  )
    return false;
  if (m.lotus && !won) return false;
  if (!Object.hasOwn(m, "prize")) return true;
  return (
    won &&
    (m.prize === "bloom"
      ? !!m.lotus
      : m.prize === "edge"
        ? !late(m, s.month)
        : m.prize === "echo" && late(m, s.month))
  );
}
