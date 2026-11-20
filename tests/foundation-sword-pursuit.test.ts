import { describe, expect, it } from "vitest";
import { foundationCombatFixture } from "../tools/foundation-combat-fixture";
import { foundationExchange } from "../src/foundation-journey/combat";
import { foundationBattleCue } from "../src/foundation-journey/battle-cues";
import { combatFeedback } from "../src/foundation-journey/feedback";
import { dispatch, type Intent } from "../src/core";
import { retreatWindow } from "../src/foundation-journey/sword-pursuit";

describe.each([["rank2", 0, 1], ["salamander", 1, 0]] as const)("%s 的退步", (id, full, bait) => {
  it("同一真退，常规反击和半途连剑够不着回身，通达剑经或出战灵剑可截住", () => {
    const s = foundationCombatFixture(id, "blade", "vial");
    s.foundationJourney.duel!.turn = full;
    s.growth.training.blade = 1;
    s.journey.relics.sword = 1;
    expect(retreatWindow(s)).toBe("retreat");
    expect(foundationBattleCue(s)).toMatch(/抬了起来|离了泥/);
    const short = foundationExchange(s, "strike", "swordRush")!;
    expect(short.incoming).toBeGreaterThan(0);
    expect(foundationExchange(s, "strike")!.incoming).toBeGreaterThan(0);

    s.growth.training.blade = 2;
    const trained = foundationExchange(s, "strike", "swordRush")!;
    expect(trained.incoming).toBe(0);
    expect(trained.damage).toBeGreaterThan(short.damage);
    s.growth.training.blade = 1;
    s.journey.equipped = "sword";
    const act: Intent = { type:"foundationJourney", action:{kind:"move", move:"strike", art:"swordRush"} };
    const after = dispatch(s, {...act, id:"intercept"});
    const receipt = combatFeedback(s, after, act)!;
    expect(receipt.incoming).toBe(0);
    expect(receipt.pursuit).toMatch(/回锋没能起势|后足没能蹬出/);
    expect(after.foundationJourney.last).toContain(receipt.pursuit);
  });

  it("假退时，备齐功法和剑仍会露空门，稳守可避开", () => {
    const s = foundationCombatFixture(id, "blade", "sword");
    s.foundationJourney.duel!.turn = bait;
    expect(retreatWindow(s)).toBe("feint");
    expect(foundationBattleCue(s)).toMatch(/钉着砖缝|尾根却压进/);
    const rash = foundationExchange(s,"strike","swordRush")!;
    const guard = foundationExchange(s,"guard")!;
    expect(rash.incoming).toBeGreaterThan(guard.incoming);
    expect(rash.note).toContain("追进了对手");
    s.foundationJourney.duel!.ruleset = 1;
    expect(retreatWindow(s)).toBeUndefined();
    expect(foundationExchange(s,"strike","swordRush")).toBeNull();
  });
});
