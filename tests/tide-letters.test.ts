import { it, expect } from "vitest";
import { createGame, validState } from "../src/core";
import { tideThreshold } from "../src/progression/tide-letters";

it("建角种子决定旧约的时机，当前随机状态不改写时机", () => {
  const fresh = createGame("白芷", "wood", 42);
  expect(fresh.birthSeed).toBe(42);
  expect(validState({ ...fresh, birthSeed: 0 })).toBe(false);
  expect(validState({ ...fresh, birthSeed: 2 ** 32 })).toBe(false);
  expect(tideThreshold({ ...fresh, seed: 9 }, "skiff")).toBe(
    tideThreshold(fresh, "skiff"),
  );
  expect(
    new Set(
      [17, 42, 73, 101, 503].map((birthSeed) =>
        tideThreshold({ ...fresh, birthSeed }, "roots"),
      ),
    ).size,
  ).toBeGreaterThan(1);
});
