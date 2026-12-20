import { expect, it } from "vitest";
import { chooseAutoMove, type AutoStrategy } from "../src/combat/auto-plan";

const situation = {
  playerMax: 100, enemyMax: 100, enemy: 80,
  rules: { defend: false, recover: false, pursue: false },
};

it.each(["balanced", "cautious", "aggressive", "style"] as AutoStrategy[])(
  "%s 不因敌我气势独立换算单位改变临场选择", strategy => {
    function compare(playerScale: number, enemyScale: number) {
      return chooseAutoMove([
        { id: "strike", forecast: { damage: 30 * enemyScale, incoming: 18 * playerScale, healing: 0, herbs: 0 } },
        { id: "discern", forecast: { damage: 20 * enemyScale, incoming: 6 * playerScale, healing: 0, herbs: 0 } },
        { id: "guard", forecast: { damage: 12 * enemyScale, incoming: 4 * playerScale, healing: 3 * playerScale, herbs: 1 } },
      ], 60 * playerScale, strategy, 1, undefined, {
        ...situation, units: { combatScale: playerScale, enemyScale },
        playerMax: 100 * playerScale, enemyMax: 100 * enemyScale, enemy: 80 * enemyScale,
      });
    }
    const pick = compare(1, 1);
    expect(pick).toBe(strategy === "aggressive" ? "strike" : strategy === "cautious" ? "guard" : "discern");
    expect(compare(1000, 1)).toBe(pick);
    expect(compare(1, 1000)).toBe(pick);
  });
