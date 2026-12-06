import { expect, it } from "vitest";
import {
  dispersedSeeds,
  recoveryRun,
  preparationBudget,
  balanceOpening,
} from "../tools/balance-scenarios";
it("gift failures recover with earned recipe and no ward on both paths", () => {
  for (const path of ["wood", "sword"] as const) {
    // The seed matrices cover all seeds; this case needs the first witnessed gift-route failure.
    let row: ReturnType<typeof recoveryRun> | undefined;
    for (const seed of dispersedSeeds) {
      const candidate = recoveryRun(seed, path, true);
      if (candidate.attempts.length > 1) { row = candidate; break; }
    }
    expect(row).toBeDefined();
    expect(row!.attempts[0]!.before.ward).toBe(false);
    expect(row!.attempts.at(-1)!.success).toBe(true);
  }
});
it("equal-deadline builds pay real costs without changing starting inventory or deadline", () => {
  for (const path of ["wood", "sword"] as const)
    for (const aptitude of ["sturdy", "insightful", "perceptive"] as const) {
      const basic = preparationBudget(path, aptitude, "wait");
      const prepared = preparationBudget(path, aptitude, "foundation");
      const build = preparationBudget(path, aptitude, "build");
      for (const r of [basic, prepared, build]) {
        expect(r.month).toBe(119);
        expect(r.retreatStones).toBeLessThanOrEqual(16);
        expect(r.trainingStones).toBeLessThanOrEqual(12);
        expect(r.trainingHerbs).toBeLessThanOrEqual(2);
      }
      expect(prepared.foundation).toBe(basic.foundation+prepared.retreatStones/8*6);
      expect(prepared.foundation).toBeGreaterThan(basic.foundation);
      expect(prepared.qi).toBeLessThanOrEqual(239);
      expect(prepared.projectedPillChance - basic.projectedPillChance).toBe(prepared.retreatStones/8*6);
      expect(build.readiness.damage).toBeGreaterThan(basic.readiness.damage);
    }
});

it("public spending can exhaust stones; rejected brewing is inert and labor restores retry", async () => {
  const { dispatch, preparationError } = await import("../src/core");
  const { foundationStep } = await import("../tools/foundation-playthrough");
  const p = balanceOpening(3668339987, "sword");
  for (let i = 0; i < 100; i++) {
    const c = foundationStep(p.state, false);
    p.send(c);
    if (c.type === "break") break;
  }
  expect(p.state.realm).toBe(0);
  while (p.state.stones >= 8) p.send({ type: "supplies" });
  expect(preparationError(p.state, "refine")).not.toBe("");
  const before = structuredClone(p.state);
  expect(
    dispatch(p.state, { type: "prepare", kind: "refine", id: "poor-refine" }),
  ).toBe(p.state);
  expect(p.state).toEqual(before);
  let worked = false;
  for (let i = 0; i < 160 && !p.state.realm; i++) {
    const c = foundationStep(p.state, false);
    if (c.type === "advance" && c.activity === "work") worked = true;
    p.send(c);
  }
  expect(worked).toBe(true);
  expect(p.state.realm).toBe(1);
});
