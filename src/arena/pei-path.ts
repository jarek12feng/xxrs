import type { State } from "../world";
import { peerDates, qiEnd } from "./peer-dates";
import { flagStep } from "./escort-flag";

export type Race = "spring" | "bridge" | "ford";
export type RaceMove = "hold" | "cross" | "wait" | "loop";
export type RaceRecord = Partial<
  Record<Race, { month: number; move: RaceMove | "late" }>
>;
export const contests = ["spring", "bridge", "ford"] as const;

function firstRaces(s: State) {
  const { gong, pei } = peerDates(s);
  if (gong === undefined || gong + 6 >= qiEnd) return [];
  const windows = [
    { id: "spring" as Race, start: gong + 6, end: Math.min(qiEnd, gong + 18) },
  ];
  if (pei !== undefined && pei > gong) {
    const start = Math.max(pei + 12, gong + 18);
    if (start < qiEnd)
      windows.push({ id: "bridge", start, end: Math.min(qiEnd, start + 18) });
  }
  return windows;
}

// Pei saw who took the spring. Later he can cover the very route used at the bridge.
export function answer(s: State, id: Race): RaceMove {
  if (id === "spring") return flagStep(s) === "brace" ? "wait" : "cross";
  if (id === "bridge")
    return s.social.arena.races?.spring?.move === answer(s, "spring")
      ? "cross"
      : "wait";
  return s.social.arena.races?.bridge?.move === answer(s, "bridge")
    ? "hold"
    : "cross";
}
export function wonRace(s: State, id: Race, move: RaceMove | "late") {
  return move === answer(s, id) || (id === "ford" && move === "loop" && !!s.social.arena.bridgeLesson);
}
export function raceOwner(s: State, id: Race) {
  const entry = s.social.arena.races?.[id];
  if (entry)
    return wonRace(s, id, entry.move)
      ? ("player" as const)
      : ("peer" as const);
}

const goldenEnd = (500 - 18) * 12;
const unaidedYears = 68;

// Without an actual choice or an on-time report there is no basis for advancing a legacy peer.
export function peiChronology(s: State) {
  if (s.social.arena.wins < 2) return;
  const bridge = raceOwner(s, "bridge");
  if (!bridge) return;
  const window = firstRaces(s).find((w) => w.id === "bridge");
  if (!window) return;
  const month = s.social.arena.races!.bridge!.month;
  if (month > s.month) return;
  const foundationAt = month + (bridge === "peer" ? 5 : 8) * 12;
  if (foundationAt >= qiEnd) return;
  const goldenAt = foundationAt + (bridge === "peer" ? 56 : unaidedYears) * 12;
  return { month, bridge, foundationAt, goldenAt };
}

export function peiPath(s: State, at = s.month) {
  const dates = peiChronology(s);
  if (!dates || at < dates.month || at > s.month || at >= goldenEnd)
    return;
  const { bridge, foundationAt, goldenAt } = dates;
  const stage =
    at >= goldenAt ? "golden" : at >= foundationAt ? "foundation" : "qi";
  return { stage, bridge, foundationAt, goldenAt } as const;
}

// A dated bridge encounter takes precedence. On the five-volume route the
// invitation requires the shared fourth sword as well as the earlier purchase.
export function peiAtFord(s: State) {
  if (s.high?.scene !== "ford" || !s.second?.flags.fourth || s.month >= goldenEnd) return false;
  const { economy: e, flags } = s.qiJourney.volume!;
  if (flags.studyAway || !flags.paid || e.north !== "pei" || !e.ready) return false;
  const dates = peiChronology(s);
  return s.month >= (dates?.goldenAt ?? e.ready + 12 + unaidedYears * 12);
}

// The northern auction gives a foundation date, never a golden-core date.
// A dated bridge encounter in an older save carries the full chronology.
export function volumePeiStage(s: State) {
  const path = peiPath(s);
  if (path) return path.stage;
  const { economy: e, flags } = s.qiJourney.volume!;
  return e.north === "pei" && e.ready && flags.paid &&
    s.month >= e.ready + 12 && s.month < qiEnd + 100 * 12
    ? "foundation" : "qi";
}

export function raceWindows(s: State) {
  const windows = firstRaces(s);
  if (s.realm >= 1) {
    const path = peiChronology(s);
    const foundation = Array.isArray(s.proofChronicle?.entries)
      ? s.proofChronicle.entries.find((e) => e?.fact === "foundation")?.month
      : undefined;
    if (path && typeof foundation === "number") {
      const start = Math.max(path.foundationAt, foundation);
      const end = Math.min(start + 60, path.goldenAt);
      if (start < end) windows.push({ id: "ford", start, end });
    }
  }
  return windows;
}
