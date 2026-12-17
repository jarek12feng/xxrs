import { activeCombatScale } from "../combat";
import { readiness } from "../combat/game";
import { qiRoutePower } from "../qi-journey/preparation";
import type { State } from "../world";
import { hasSteady } from "./growth-state";

export function foundationPower(s: State) {
  const unit = activeCombatScale(s), base = readiness(s, unit),
    tier = Math.floor(s.foundationJourney.cultivation / 100),
    route = qiRoutePower(s);
  return {
    hp: base.hp + (tier * 4 + route.hp) * unit,
    damage: base.damage + (tier + route.damage) * unit,
    armor:
      base.armor +
      (Math.floor(tier / 2) +
      (hasSteady(s.foundationJourney) ? 2 : 0) +
      (s.foundationJourney.duel?.aid ? 2 : 0) +
      route.armor) * unit,
  };
}
