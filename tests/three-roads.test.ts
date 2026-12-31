import { expect, it } from "vitest";
import { createGame } from "../src/core";
import { crossStep } from "../src/combat/cross-step";
import { siteTrial } from "../src/progression/site-trial";

it("同样是错过正解，三门收式各有取舍，教学和正确应招不被截", () => {
  const args = [false, 20, 10, 30, 60] as const;
  expect(crossStep("gd", "strike", "blade", "beast", ...args)).toMatchObject({
    damage: 30,
    incoming: 16,
  });
  expect(crossStep("sd", "guard", "spring", "beast", ...args)).toMatchObject({
    incoming: 0,
    healing: 12,
  });
  expect(crossStep("sg", "discern", "breath", "beast", ...args)).toMatchObject({
    damage: 28,
    incoming: 2,
  });
  expect(crossStep("sg", "strike", "blade", "human", ...args)?.trap).toBe(true);
  expect(crossStep("sg", "strike", "blade", "mentor", ...args)).toBeUndefined();
  expect(
    crossStep("sg", "strike", "blade", "human", true, 20, 10, 30, 60),
  ).toBeUndefined();
  expect(crossStep("g", "strike", "blade", "human", ...args, true)?.trap).toBe(
    true,
  );
  expect(
    crossStep("g", "strike", "blade", "human", ...args, false),
  ).toBeUndefined();
});

it("前四处秘境分别接露、补脉、合息和复炉，拒绝残缺或非法操作", () => {
  const s = createGame("沈行舟", "sword", 127, "perceptive", "male");
  for (const [key, steps] of [
    ["dew", [2, 0, 1]],
    ["vein", [0, 2, 0, 1]],
    ["chamber", [1, 2, 0, 1]],
    ["furnace", [2, 0, 1]],
  ] as const) {
    expect(siteTrial(s, key, [...steps])?.solved).toBe(true);
    expect(siteTrial(s, key, steps.slice(0, -1))?.solved).toBe(false);
    expect(siteTrial(s, key, Array(2))).toBeUndefined();
  }
  expect(siteTrial(s, "vein", [0, 0])).toBeUndefined();
  expect(siteTrial(s, "furnace", [0, 0])).toBeUndefined();
});
