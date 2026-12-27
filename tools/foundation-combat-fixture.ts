import {openRival} from "../src/combat/rivals";
import { startRealmBattle } from "../src/combat";
import { createCultivator as createGame } from "./cultivator-fixture";

import { foundationPower } from "../src/foundation-journey/combat";
import { challenges } from "../src/foundation-journey/content";
import type { BattleId } from "../src/foundation-journey/state";

export function foundationCombatFixture(
  id: BattleId,
  technique: "spring" | "blade" | "breath",
  gear: "sword" | "vial",
  preparation: "normal" | "strong" | "no-grass" = "normal",
) {
  const e = challenges[id];
  // Equal-budget controlled fixture. Not a fresh-character route, not human win rate.
  const s = createGame("控制条件", "wood", 2654435761, "insightful");
  Object.assign(s, {
    realm: 1,
    foundation: preparation === "strong" ? 24 : 12,
    sense: 8,
    study: 4,
    herbs: preparation === "no-grass" ? 0 : 8,
  });
  s.journey.main = technique;
  s.journey.support = "guard";
  s.journey.relics[gear] = 1;
  s.journey.equipped = gear;
  s.growth.training[technique] = id === "well" || id === "rank1" ? 1 : 2;
  s.journey.known = [technique, "guard"];
  const q = s.foundationJourney;
  q.cultivation = e.cultivation;
  q.growth.routes.snow.prepared = true;
  q.growth.routes.snow.choice = "careful";
  q.inheritance = id === "well" || id === "rank1" ? "none" : technique;
  q.rescue = ["rescue", "culmination"].includes(id) ? 3 : 0;
  q.condensation = id === "culmination";
  q.duel = {
    ruleset: 2,
    id: id,
    ...openRival(s.version,e.foe),
    ...startRealmBattle(s, foundationPower(s).hp, e.hp, e.realm),
    effect: "none",
    aid: false,
  };
  return s;
}
