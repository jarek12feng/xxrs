import { expect, it } from "vitest";
import { createCultivator } from "../tools/cultivator-fixture";

import { encounters } from "../src/expedition/content";
import { slopeTrial } from "../src/wayfaring/slope-trial";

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
