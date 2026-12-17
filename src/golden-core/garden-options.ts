import type { CombatArt, Move } from "../combat";
import { gameArts } from "../combat/game";
import type { State } from "../world";
import { gardenArtContext, gardenRound, goldenQuote, type GoldenAction } from "./rules";

export function gardenOptions(s: State) {
  const c = gardenArtContext(s);
  if (!c) return [];
  function offer(move: Move, label: string, art?: CombatArt, hint?: string) {
    const action: GoldenAction = art ? { kind: "move", move, art } : { kind: "move", move };
    const error = goldenQuote(s, action).error;
    const forecast = error ? undefined : gardenRound(s, move, art) ?? undefined;
    return {
      id: art ?? move, action, label, forecast, disabled: !forecast,
      category: art ? "art" as const : undefined,
      detail: error || hint,
    };
  }
  return [
    offer("guard", "守势"),
    offer("discern", "辨影"),
    offer("strike", "反击"),
    ...gameArts(c).map(a => offer(a.move, a.name, a.id, a.hint)),
  ];
}
