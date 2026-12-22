import { startRealmBattle, type Move } from "../combat";
import { readiness, tacticalPreview } from "../combat/game";
import type { State } from "../core";
import { encounters } from "../expedition/content";

/** A single practice opening. Keep today's loadout and attributes on both sides. */
export function slopeTrial(game: State, move: Move = "strike") {
  if (game.realm !== 1 || game.status !== "alive") return null;
  const encounter = encounters[0];
  const turn = encounter.pattern.indexOf(move);
  if (turn < 0) return null;
  function strike(s: State) {
    const power = readiness(s);
    const battle = startRealmBattle(s, power.hp, encounter.hp, encounter.realm);
    const result = tacticalPreview(s, {
      encounter, power, battle: { ...battle, turn }, move, effect: "none",
    });
    return result && { damage: result.damage, incoming: result.incoming };
  }
  const qi = strike({ ...game, realm: 0 });
  const current = strike(game);
  return qi && current ? { move, tell: encounter.tells[turn], target: encounter.hp, foe: encounter.foe, qi, current } : null;
}
