import { expect, it } from "vitest";
import {
  dispersedSeeds,
  recoveryRun,
  preparationBudget,
  balanceOpening,
} from "../tools/balance-scenarios";
// Hundreds of full public-command journeys now include longer cultivation and recovery.
it("dispersed public-command journeys cover first and consecutive failures, shortages and unprotected recovery", () => {
  for (const path of ["wood", "sword"] as const) {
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
}, 180000);
it("gift failures recover with earned recipe and no ward on both paths", () => {
  for (const path of ["wood", "sword"] as const) {
    // This case needs one witnessed gift-route recovery per path. The preceding
    // test already exhausts the full seed matrix; do not replay 256 full lives
    // before find() can inspect the first matching example.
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
