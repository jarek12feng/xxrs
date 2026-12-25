import { isPassage } from "./passages";
import { moves, type Move } from "../combat";
import type { State } from "../world";
import { basicName, choices, replay, stroke, type Stroke } from "./encounter";
import { strokeImpact } from "./gear-report";
import { canOpen, escortOption, ordinary } from "./tactics";

// Replay the committed turn only. Do not reveal the next enemy move.
export function lastExchange(s: State) {
  const a = s.rift;
  if (a?.phase !== "active") return;
  const played = a.path.at(-1);
  if (!played || isPassage(played) || played === "temper" || played === "deeper" || played === "venture" || played === "restore" || played === "undertow") return;
  const prior = replay(s, a.realm, a.seed, a.path.slice(0, -1), a.initial);
  if (!prior) return;
  const before = { ...s, herbs: prior.herbs };
  const options: { id: Stroke; name: string }[] = (Object.keys(moves) as Move[])
    .map(id => ({ id, name: basicName(before, prior, id) }));
  options.push(...choices(before, prior).filter(art => !art.error));
  if (canOpen(a.realm, prior)) {
    for (const id of Object.keys(ordinary) as (keyof typeof ordinary)[])
      options.push({ id, name: ordinary[id].name });
    const escort = escortOption(before, prior);
    if (escort) options.push(escort);
  }
  const compare = (id: Stroke) => {
    if (!options.some(item => item.id === id)) return;
    const after = stroke(before, prior, id);
    if (!after) return;
    return { line: after.line, battle: after.battle, gear: strokeImpact(before, prior, after) };
  };
  return { played, options, compare };
}
