import { combatArts, startRealmBattle } from "../combat";
import { readiness } from "../combat/game";
import { cartCounter, expeditionRound } from "../expedition/combat";
import { encounters } from "../expedition/content";
import { freshExpedition } from "../expedition/rules";
import type { State } from "../world";

// A disposable two-exchange projection. The yard supplies both herbs, even with an empty bag.
export function practicePair(game: State) {
  const rehearsal: State = {
    ...game, herbs: 2,
    expedition: {
      ...freshExpedition(), cargo: "tied",
      duel: startRealmBattle(game, readiness(game).hp, encounters[0].hp, 0),
    },
  };
  const first = expeditionRound(rehearsal, "guard");
  if (!first || first.outcome !== "ongoing") return null;
  rehearsal.herbs = first.remainingHerbs;
  rehearsal.expedition = { ...rehearsal.expedition, duel: first.battle, effect: "guard", cargo: "guarded" };
  const counter = cartCounter(rehearsal);
  if (!counter) return null;
  const art = combatArts[counter.art];
  const follow = expeditionRound(rehearsal, art.move, counter.art);
  const ordinary = expeditionRound(rehearsal, "strike");
  if (!follow || !ordinary) return null;
  return { first, follow, ordinary, art, counter };
}
