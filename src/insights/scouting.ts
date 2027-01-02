import type { State } from "../world";
import { secretBeat, trialBeat } from "../combat";
import { learned, lessons } from "./lessons";
import { response } from "./encounter";
import { upperGate } from "../progression/trial-preparation";
import { strengths } from "./combat";

// Compare already known forms using the advertised rhythm only. Opponents
// with their own move set (including both sea beasts) have no fixed answer.
export function openingBeat(s: State, foe: string) {
  if (s.realm >= 2 && (foe === "crab" || foe === "shell")) return;
  return (
    (s.realm >= 2 ? trialBeat(foe, 0) : undefined) ??
    secretBeat(s.realm, foe, 0)
  );
}

// Equal scores follow the book's order, with later entries first.
export function recommendedForm(
  s: State,
  foe: string,
  kind: string,
  ranked?: ReadonlyMap<string, { rank: number }>,
) {
  let best = "",
    score = -1;
  // A rematch tip must never tell the player to unequip their way into a lockout.
  const gate = foe === "seals" && s.high?.scene === "seals" ? upperGate(s, false) : undefined;
  for (const key of ranked?.keys() ?? Object.keys(lessons)) {
    if (gate && !gate.forms.includes(key)) continue;
    if (!ranked && !learned(s, key)) continue;
    const rank = ranked?.get(key)?.rank ?? fit(s, foe, kind, key);
    if (rank >= score) {
      score = rank;
      best = key;
    }
  }
  return best;
}

export function fit(
  s: State,
  foe: string,
  kind: string | undefined,
  key: string,
) {
  const a = lessons[key]!;
  const { armed, pair, main, method } = strengths(s, key);
  const match = response(s, foe, kind, key);
  const base =
    Number(armed) * 6 +
    Number(pair) * 2 +
    Number(match.local) * 8 +
    Number(match.counters) * 6 +
    a.realm;
  const finish =
    main === "blade"
      ? "strike"
      : main === "spring"
        ? "guard"
        : main === "breath"
          ? "discern"
          : null;
  const beat = openingBeat(s, foe);
  if (!beat)
    return base + Number(a.move === finish) + Number(a.timing === "first");
  const { prepare, answer } = beat;
  const lead =
    a.move === prepare || (pair && lessons[a.pair]!.move === prepare);
  const hit =
    finish ??
    (method === "clear" && prepare === "guard"
      ? "discern"
      : method === "still" && prepare === "discern"
        ? "guard"
        : null);
  return (
    base +
    3 * Number(lead) +
    2 * Number(a.move === answer) +
    3 *
      Number(
        a.move === answer && (a.timing === "second" || a.timing === prepare),
      ) +
    4 * Number(lead && hit === answer && armed)
  );
}
