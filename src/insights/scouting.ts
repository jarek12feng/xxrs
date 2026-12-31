import type { State } from "../world";
import { secretBeat, trialBeat } from "../combat";
import { lessons } from "./lessons";
import { response } from "./encounter";
import { strengths } from "./combat";

// Compare already known forms using the advertised rhythm only. Opponents
// with their own move set (including both sea beasts) have no fixed answer.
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
  const beat =
    s.realm >= 2 && ["crab", "shell"].includes(foe)
      ? undefined
      : ((s.realm >= 2 ? trialBeat(foe, 0) : undefined) ??
        secretBeat(s.realm, foe, 0));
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
