import {
  ascendants,
  activeCombatScale,
  combatArts,
  combatArtError,
  knownCombatArts,
  moves,
  rareRelics,
  resonance,
  type Rare,
  type Move,
} from "../combat";
import { growthPower } from "../growth-feedback";
import { gameArtContext, tacticalPreview } from "../combat/game";
import { combatTools, getEquipment } from "../equipment";
import type { State } from "../world";

// Read-only control for a single exchange. Keep the same realm, training, supplies and enemy.
export function unarmed(s: State): State {
  return {
    ...s,
    journey: { ...s.journey, equipped: null },
    treasures: { ...s.treasures, equipped: [], artifacts: [], rare: undefined, ascendant: undefined },
  };
}

export function gearNames(s: State) {
  const names: string[] = combatTools(s).map(id => getEquipment(id).name);
  const active = s.treasures.ascendant?.active;
  if (active) names.push(ascendants[active].name);
  return names;
}

export function gearPower(s: State) {
  const current = growthPower(s);
  const bare = growthPower(unarmed(s));
  const names = gearNames(s);
  return { current, damage: current.damage - bare.damage, armor: current.armor - bare.armor, names };
}

// Compare the same legal follow-up from the same wound, irrespective of the current bond.
// Leave room for healing and retaliation. A killing blow or full HP can erase the benefit in play.
export function bondTrial(s: State, id: Rare) {
  const move = rareRelics[id].move;
  const previous = (["guard", "discern"] as Move[]).find((previous) => resonance({ previous, rare: id }, move))!;
  const context = gameArtContext(s, { previous, tell: move, opponent: "beast", terrain: "plain" });
  const arts = knownCombatArts(context).filter((a) => combatArts[a].move === move);
  const art = arts.find((a) => !combatArtError(context, a));
  if (!art)
    return {
      reason: arts.length
        ? combatArtError(context, arts[0])
        : "缺少能接在" +
          moves[previous] +
          "后的" +
          { guard: "守势", discern: "辨影", strike: "抢攻" }[move] +
          "招式",
    };
  const power = growthPower(s);
  const unit = activeCombatScale(s);
  const attempt = (rare?: Rare) =>
    tacticalPreview(s, {
      move,
      power,
      effect: previous,
      art: { id: art, context: { ...context, rare } },
      encounter: { hp: 10000, attack: power.armor / unit + 25, pattern: [move] },
      battle: {
        hp: Math.max(unit, power.hp - 20 * unit),
        enemy: 10000 * unit,
        turn: 1,
        combatScale: unit,
        enemyScale: unit,
      },
    })!;
  return { move: moves[previous] + " → " + combatArts[art].name, plain: attempt(), bonded: attempt(id) };
}
