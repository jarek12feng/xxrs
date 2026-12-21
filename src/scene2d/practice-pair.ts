import { combatArts, combatArtHerbs, startRealmBattle, tacticalEffects } from "../combat";
import { readiness } from "../combat/game";
import { cartCounter, expeditionRound } from "../expedition/combat";
import { escortOpening } from "../expedition/cargo";
import { encounters } from "../expedition/content";
import { freshExpedition } from "../expedition/rules";
import type { State } from "../world";

export const herbsForPair = tacticalEffects.spring.herbs + combatArtHerbs("springBind");
export function springEscortStock(remaining: number) {
  if (remaining < 0) return "";
  if (!remaining) return "余草 0，守势不能回气，也不能用青木缚形。";
  return "余草 " + remaining + (remaining >= herbsForPair
    ? "，够守势回气再接青木缚形。" : "，回气与缚形只能择一。");
}

// The yard lends two herbs. The second exchange inherits the real cargo and remaining supply.
function rehearsalAfter(game: State, move: "guard" | "discern") {
  const rehearsal: State = {
    ...game, herbs: herbsForPair,
    expedition: {
      ...freshExpedition(), cargo: "tied",
      duel: startRealmBattle(game, readiness(game).hp, encounters[0].hp, 0),
    },
  };
  const first = expeditionRound(rehearsal, move);
  if (!first || first.outcome !== "ongoing" || !first.exchange.cargo) return null;
  rehearsal.herbs = first.remainingHerbs;
  rehearsal.expedition = { ...rehearsal.expedition, duel: first.battle, effect: move, cargo: first.exchange.cargo };
  return { first, rehearsal };
}

export function practicePair(game: State) {
  const start = rehearsalAfter(game, "guard");
  if (!start) return null;
  const { first, rehearsal } = start;
  const counter = cartCounter(rehearsal);
  if (!counter) return null;
  const art = combatArts[counter.art];
  const follow = expeditionRound(rehearsal, art.move, counter.art);
  const ordinary = expeditionRound(rehearsal, "strike");
  if (!follow || !ordinary) return null;
  return { first, follow, ordinary, art, counter };
}

export function practiceLooseCart(game: State) {
  const start = rehearsalAfter(game, "discern");
  if (!start) return null;
  const { first, rehearsal } = start;
  const counter = escortOpening(rehearsal.expedition);
  if (!counter) return null;
  const follow = expeditionRound(rehearsal, counter.move);
  const ordinary = expeditionRound(rehearsal, "strike");
  if (!follow || !ordinary) return null;
  return { first, follow, ordinary, counter, art: { move: counter.move, name: counter.label } };
}
