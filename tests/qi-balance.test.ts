import { it, expect } from "vitest";

import { autoDecision } from "../src/combat/auto-plan";

const rules = { recover: false, defend: false, pursue: false };
it("未看清来招时只按战术和可用资源选择，不偷看哪一项能赢", () => {
  const pick = (best: string, hidden: boolean, planned?: string) => {
    const options = ["strike", "discern", "guard", "swordRush", "releaseEdge"].map((id) => ({
      id,
      concealed: hidden,
      forecast: { damage: best === id ? 50 : 2, incoming: best === id ? 0 : 12, healing: 0, herbs: 0 },
    }));
    return autoDecision(options, 30, "style", 1, planned, {
      main: "blade",
      previous: "guard",
      rules,
      playerMax: 40,
      enemy: 50,
      enemyMax: 60,
    })?.id;
  };
  expect(pick("guard", true)).toBe(pick("discern", true));
  expect(pick("releaseEdge", true)).not.toBe("releaseEdge");
  expect(pick("strike", true, "discern")).toBe("discern");
  expect(pick("guard", false)).toBe("guard");
  expect(pick("discern", false)).toBe("discern");
});

it("来势未明时，原招会败就停手，不根据其他招的伤害改选", () => {
  const options = ["swordRush", "guard", "discern"].map((id) => ({
    id,
    concealed: true,
    forecast: { damage: 10, incoming: id === "swordRush" ? 20 : 0, healing: 0, herbs: 0 },
  }));
  expect(autoDecision(options, 20, "aggressive", 1)).toBeUndefined();
  expect(autoDecision(options, 21, "aggressive", 1)?.id).toBe("swordRush");
  expect(autoDecision(options, 20, "aggressive", 1, "guard")?.id).toBe("guard");
  const risky = [{ id: "discern", concealed: true, forecast: { damage: 5, incoming: 15, healing: 0, herbs: 0 } }];
  expect(autoDecision(risky, 20, "balanced", 1)).toBeUndefined();
  expect(autoDecision(risky, 21, "balanced", 1)?.id).toBe("discern");
  expect(autoDecision(risky, 20, "balanced", 1, "discern")?.id).toBe("discern");
});
