import { withoutOriginRoad } from "./legacy-world";
import { expect, it } from "vitest";
import { dispatch, migrateSave, validState, type State } from "../src/core";
import type { AscendantAction } from "../src/ascendant-trial/rules";
import { enterTrial, incoming, trialTurn, type Stroke } from "../src/ascendant-trial/duel";
import { gearPower, unarmed } from "../src/feedback/gear-power";
import { readiness } from "../src/combat/game";
import { gearImpact } from "../src/feedback/gear-impact";
import { resume } from "../src/retreat-rift/rules";
import { stroke } from "../src/retreat-rift/encounter";
import { conclaveCheckpoint } from "../tools/conclave-checkpoint";
import { outerSeaCheckpoint } from "../tools/outer-sea-checkpoint";
import late from "../docs/nascent-journey-20261120/normal-month3853.json";

type Item = "jade" | "sky";
const act = (
  s: State,
  action: AscendantAction,
  id = "trial-" + s.seen.length + "-" + action.kind + "-" + action.item,
) => dispatch(s, { type: "treasure", action, id });
const take = (s: State, item: Item, strokes: Stroke[], id?: string) =>
  act(s, { kind: "awaken", item, strokes }, id);
const equip = (s: State, item: Item | null) => act(s, { kind: "attune", item });

function fight(s: State, item: Item, surge = false) {
  let r = enterTrial(s, item, surge);
  const steps: Stroke[] = [];
  while (r.outcome === "ongoing") {
    const move = incoming(r);
    steps.push(move);
    r = trialTurn(s, r, move)!;
  }
  return { r, steps };
}
function earn(s: State, item: Item) {
  const { r, steps } = fight(s, item);
  expect(r.outcome).toBe("win");
  const next = take(s, item, steps);
  expect(next).not.toBe(s);
  expect(validState(next)).toBe(true);
  expect(next.treasures.ascendant?.active).toBe(item);
  expect([next.month, next.herbs, next.seed, next.stones, next.injury]).toEqual([
    s.month,
    s.herbs,
    s.seed,
    s.stones,
    s.injury,
  ]);
  expect(take(next, item, steps, "second")).toBe(next);
  expect(take(s, item, steps)).toEqual(next);
  expect(migrateSave(JSON.parse(JSON.stringify(next)))).toEqual(next);
  return next;
}
it("两次问境逐招校验，只能认主一次。金丹可取砚，太虚梭须元婴中期携砚破阵", () => {
  const gold = conclaveCheckpoint();
  const jade = earn(gold, "jade");
  expect(take(jade, "sky", fight(jade, "sky").steps)).toBe(jade);
  expect(equip(jade, "sky")).toBe(jade);
  const s = migrateSave(late);
  const old = migrateSave({ ...withoutOriginRoad(s), version: 119 });
  expect(old).toEqual(withoutOriginRoad(s));
  const a = earn(s, "jade");
  expect(take(s, "sky", fight(a, "sky").steps)).toBe(s);
  const off = equip(a, null);
  expect(off.treasures.ascendant?.active).toBeNull();
  expect(take(off, "sky", fight(a, "sky").steps)).toBe(off);
  const b = earn(a, "sky");
  expect(b.treasures.ascendant?.won).toEqual(["jade", "sky"]);
  expect(gearPower(b).names).toContain("太虚梭");
  expect(gearPower(b).names).not.toContain("山河砚");
  expect(readiness(b).damage).toBeGreaterThan(readiness(a).damage);
  expect(readiness(b).armor).toBeLessThan(readiness(a).armor);
  expect(readiness(unarmed(b))).toEqual(readiness(unarmed(s)));
  expect(readiness(equip(b, "jade"))).toEqual(readiness(a));
  expect(readiness(equip(b, null))).toEqual(readiness(s));
  for (const [state, item] of [
    [jade, "jade"],
    [a, "jade"],
    [b, "sky"],
  ] as const) {
    const { r } = fight(state, item, true);
    expect([r.outcome, r.seals]).toEqual(["win", 0]);
    expect(fight(equip(state, null), item, true).r.outcome).toBe("loss");
  }
});
it("拒绝伪造、无效、未胜与额外出招，不处理待决事件或战中换宝", () => {
  const s = migrateSave(late);
  const { steps } = fight(s, "jade");
  for (const strokes of [
    null,
    [],
    ["__proto__"],
    ["springBind"],
    steps.slice(0, -1),
    [...steps, "strike"],
    Array(12).fill("strike"),
  ]) {
    expect(take(s, "jade", strokes as Stroke[])).toBe(s);
  }
  const newGold = outerSeaCheckpoint();
  expect(take(newGold, "jade", fight(newGold, "jade").steps)).toBe(newGold);
  const pending = { ...s, pending: { kind: "relic" } } as State;
  expect(take(pending, "jade", steps)).toBe(pending);
  const jade = earn(s, "jade");
  const active = dispatch(jade, { type: "rift", action: { step: "discern", index: 0 }, id: "test-rift" });
  expect(active.rift?.phase).toBe("active");
  expect(equip(active, null)).toBe(active);
  expect(validState(active)).toBe(true);
  const run = resume(active)!.run;
  const guarded = stroke(active, run, "guard")!;
  const report = gearImpact(active, guarded.exchange!, undefined, (st) => stroke(st, run, "guard")?.exchange);
  expect(report?.high?.name).toBe("山河砚");
  expect(report?.high?.delta.damage).toBeGreaterThan(0);
  expect(migrateSave(JSON.parse(JSON.stringify(active)))).toEqual(active);
});
it("v119 不能夹带灵宝。持有顺序、御使及境界受限，旧存档与损坏数据不覆盖", () => {
  const s = migrateSave(late);
  const a = earn(s, "jade");
  expect(() => migrateSave({ ...withoutOriginRoad(a), version: 119 })).toThrow();
  for (const fake of [
    null,
    {},
    { won: ["sky"], active: "sky" },
    { won: ["jade"], active: "sky" },
    { won: ["jade", "jade"], active: "jade" },
    { won: ["jade"], active: "jade", extra: 1 },
  ]) {
    const bad = { ...a, treasures: { ...a.treasures, ascendant: fake } };
    expect(validState(bad)).toBe(false);
    expect(() => migrateSave(bad)).toThrow();
  }
  const gold = conclaveCheckpoint();
  expect(
    validState({ ...gold, treasures: { ...gold.treasures, ascendant: { won: ["jade", "sky"], active: null } } }),
  ).toBe(false);
});
