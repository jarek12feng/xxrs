import type { BattleState, Move } from "../combat";
import type { State } from "../world";
import type { Conclave } from "./state";
import { conclavePhase } from "./phases";

type Duel = NonNullable<Conclave["duel"]>;
type Turn = { battle: BattleState; herbs: number; outcome: string };

// Keep Cheng's counted seals and the half-vigor transition identical on the
// preview and committed paths. A preview never settles a fight or spends herbs.
export function afterExchange(d: Duel, move: Move, turn: Turn): Duel {
  const effort = d.effort;
  const next = { ...d, ...turn.battle, effect: move };
  if (effort) next.effort = {
    ...effort, herbs: effort.herbs + turn.herbs,
    moves: { ...effort.moves, [move]: effort.moves[move] + 1 },
  };
  return next;
}

export function nextExchange(s: State, move: Move, turn: Turn) {
  const d = s.conclave.duel;
  if (!d || turn.outcome !== "ongoing") return;
  const duel = afterExchange(d, move, turn);
  const phase = conclavePhase({ ...s, conclave: { ...s.conclave, duel } })!;
  if (phase.window) return phase.title;
  if (phase.mode === "release") {
    if (move === "strike") return "霜剑落下，剑势已弱";
    if (move === "discern") return "霜剑落下，真剑留影";
  }
  if (phase.mode === "surge" && move === "discern") {
    if (d.kind === "contest") return "引潮掌，水路已明";
    if (d.index) return "阵压将至，暗纹显露";
  }
  return phase.title;
}
