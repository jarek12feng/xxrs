import { expect } from "vitest";
import type { Path } from "../../src/core";
import { dispersedSeeds, recoveryRun } from "../../tools/balance-scenarios";

export function assertSeededRecovery(path: Path) {
  const rows = dispersedSeeds.map((seed) => recoveryRun(seed, path));
  expect(rows.some((r) => r.attempts[0]!.success)).toBe(true);
  expect(rows.some((r) => !r.attempts[0]!.success)).toBe(true);
  const consecutive = rows.find((r) => r.attempts.length >= 3)!;
  expect(consecutive).toBeDefined();
  expect(rows.some(r=>r.commands.some(c=>c.type==="advance"&&c.activity==="work"))).toBe(true);
  const [first, second] = consecutive.attempts;
  expect(first!.before.ward).toBe(true);
  expect(first!.after).toMatchObject({
    qi: 324,
    ward: false,
    pills: 0,
    injury: 2,
  });
  expect(first!.after.limit).toBe(first!.before.limit);
  expect(second!.before.ward).toBe(false);
  expect(second!.after).toMatchObject({
    qi: 252,
    ward: false,
    pills: 0,
    injury: 2,
  });
  expect(second!.after.limit).toBe(second!.before.limit - 12);
  expect(consecutive.commands).toContainEqual({ type: "supplies" });
  expect(consecutive.commands).toContainEqual({
    type: "prepare",
    kind: "refine",
  });
  expect(consecutive.attempts.at(-1)!.success).toBe(true);
  expect(recoveryRun(consecutive.seed, path)).toEqual(consecutive);
  for (const r of rows)
    for (const a of r.attempts)
      expect(a.after.pills).toBe(a.before.pills - 1);
}
