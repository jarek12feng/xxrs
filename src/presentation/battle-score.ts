import { rescuePower } from "../opening-combat/rules";
import type { State } from "../core";
import type { EncounterOwner } from "../scene-activity";

import type { battleScores } from "./event-music";

const waves = ["sky-weight", "split-echo", "heavens-close"] as const;

// Only use information already visible in the encounter. Old saves may lack maxHp.
export function battleScore(
  s: State,
  owner: EncounterOwner | "arena" | "rescue",
): keyof typeof battleScores | "grand-thunder" {
  const thunder = s.nascentSoul.thunder.battle;
  if (thunder?.kind === "tribulation")
    return waves[thunder.wave] ?? "sky-weight";
  // The three decisions after taking the pill share one uninterrupted prelude.
  if (owner === "nascent" && s.nascentSoul.attempt) return "grand-thunder";
  if (owner === "contest")
    return s.sectContest.results.length === 2 ? "last-banner" : "trade-moves";
  if (owner === "arena")
    return s.social.arena.duel?.opponent === 2 ? "last-banner" : "trade-moves";
  // Keep the venue through a qualifying bout. Reserve the final cadence for the last seat.
  if (s.conclave.duel?.kind === "contest" && !s.conclave.duel.tournament && s.conclave.duel.combatScale)
    return s.conclave.duel.index === 1 ? "last-banner" : "trade-moves";
  if (s.conclave.duel?.tournament)
    return s.conclave.tournament.wins === 2 ? "last-banner" : "trade-moves";
  if (
    owner === "foundation" ||
    owner === "golden" ||
    owner === "nascent" ||
    (owner === "road" && s.expedition.cleared === 2) ||
    s.conclave.duel?.kind === "vault" ||
    s.outerSea.duel?.depth === 2 ||
    (s.lizhao.duel && s.lizhao.duel.kind !== "outer")
  )
    return "iron-pass";

  const duel =
    s.adventure.rescue ??
    s.qiJourney.narrative.duel ??
    s.qiJourney.duel ??
    s.expedition.duel ??
    s.outerSea.duel ??
    s.conclave.duel ??
    s.lizhao.duel;
  const max = owner === "rescue" ? rescuePower.hp : duel?.maxHp;
  return duel && max && duel.hp * 10 <= max * 3
    ? "iron-pass"
    : "crossing-blades";
}
