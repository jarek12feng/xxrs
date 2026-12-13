import { expect, it } from "vitest";
import { foundationCombatFixture } from "../tools/foundation-combat-fixture";
import { foundationTurn } from "../src/foundation-journey/combat";
import { recordBattleTurn } from "../src/scene2d/combat/battle-contribution";
import { getEquipment } from "../src/equipment/catalog";

it("法器与基础招式按实扣、实回和实耗分别入账，撤退不添一合", () => {
  const s = foundationCombatFixture("deer", "spring", "vial");
  const cast = {type:"foundationJourney",action:{kind:"move",move:"guard",art:"vialStream"}} as const;
  const base = foundationTurn(s,"guard")!;
  const bottle = foundationTurn(s,"guard","vialStream")!;
  const result = recordBattleTurn(undefined, s, cast, false)!;
  expect(result.entries[0]).toMatchObject({
    name:"灵瓶回流 · " + getEquipment("vial").name, healing:bottle.healing,
    damage:bottle.damage, herbs:1, saved:Math.max(0,base.incoming - bottle.incoming)
  });
  s.foundationJourney.duel = { ...s.foundationJourney.duel!, ...bottle.battle, effect:"guard", enemy:1 };
  s.herbs=bottle.remainingHerbs;
  const end = recordBattleTurn(result, s, {type:"foundationJourney",action:{kind:"move",move:"strike"}}, false)!;
  expect(end.entries[1]).toMatchObject({turns:1,damage:1,healing:0,incoming:0});
  expect(end.damage).toBe(bottle.damage+1);
  expect(result.entries).toHaveLength(1);
  expect(recordBattleTurn(end,s,{type:"foundationJourney",action:{kind:"withdraw"}},false)).toBe(end);
});
