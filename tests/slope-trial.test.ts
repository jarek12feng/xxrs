import { expect, it } from "vitest";
import { createCultivator } from "../tools/cultivator-fixture";
import { startRealmBattle } from "../src/combat";
import { readiness } from "../src/combat/game";
import { exchangePreview } from "../src/expedition/combat";
import { encounters } from "../src/expedition/content";
import { slopeTrial } from "../src/wayfaring/slope-trial";

it.each(["blade", "spring", "breath"] as const)(
  "试剑石依照山道破绽反击结算，同装束推演不动存档 · %s",
  (main) => {
    const game = createCultivator("试剑", "wood", 42);
    game.realm = 1;
    game.journey.known = [main];
    game.journey.main = main;
    game.journey.equipped = "sword";
    game.journey.relics.sword = 1;
    const untouched = structuredClone(game);
    const result = slopeTrial(game)!;
    const foe = encounters[0];
    expect(result.target).toBe(foe.hp);
    for (const realm of [0, 1] as const) {
      const s = { ...game, realm, expedition: { ...game.expedition } };
      s.expedition.duel = startRealmBattle(s, readiness(s).hp, foe.hp, foe.realm);
      s.expedition.duel.turn = foe.pattern.indexOf("strike");
      const hit = exchangePreview(s, "strike")!;
      expect(realm ? result.current : result.qi).toEqual({ damage: hit.damage, incoming: hit.incoming });
    }
    expect(result.current.damage).toBeGreaterThanOrEqual(result.target);
    expect(result.current.incoming).toBe(0);
    expect(slopeTrial(game)).toEqual(result);
    expect(game).toEqual(untouched);
    game.realm = 0;
    expect(slopeTrial(game)).toBeNull();
  },
);

it("同一块试剑石可换招和来势，境界以外均按现有行装", () => {
  const s = createCultivator("试招", "sword", 18);
  s.realm = 1;
  for (const move of encounters[0].pattern) {
    const trial = slopeTrial(s, move)!;
    expect(trial.tell).toBe(encounters[0].tells[encounters[0].pattern.indexOf(move)]);
    expect(trial.move).toBe(move);
    expect(trial.current.damage).toBeGreaterThan(trial.qi.damage);
  }
});
