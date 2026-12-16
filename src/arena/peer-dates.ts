import type { State } from "../world";

export const qiEnd = (100 - 18) * 12;

// Limit the original practice bouts to the years when both peers could still be present.
export function withinPeerYears(s: State) {
  return s.age < 100 * 12 && s.month < qiEnd;
}

export function peerDates(s: State) {
  const arena = s.social.arena;
  if (!arena.wins) return {};
  // A dated rumour is a lower bound on the time apart, never a reason to
  // invent a missing bout or to date a prior life from the player's level.
  let gong = arena.flag?.won ?? undefined;
  let pei: number | undefined;
  for (const l of s.correspondence.letters) {
    if (!l || l.kind !== "rumor" || l.destination !== "arena") continue;
    if (l.id === "arena:qi:1") gong ??= l.received;
    if (l.id === "arena:qi:2" && arena.wins >= 2) pei = l.received;
    if (gong !== undefined && (arena.wins < 2 || pei !== undefined)) break;
  }
  return { gong, pei };
}
