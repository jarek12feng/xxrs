import { withoutOriginRoad } from "./legacy-world";
import { expect, it } from "vitest";
import { dispatch, migrateSave, validState, type State } from "../src/core";
import {
  openShadow,
  shadowBeat,
  shadowStroke,
  type ShadowClaim,
  type Stroke,
} from "../src/field-signs/shadow-duel";
import { type Master } from "../src/field-signs/masters";
import { canCommit, goalResult } from "../src/field-signs/shadow-goal";
import { journeyCheckpoint } from "../tools/foundation-journey-checkpoint";
import { conclaveCheckpoint } from "../tools/conclave-checkpoint";
import late from "../docs/nascent-journey-20261120/normal-month3853.json";

function bet(s: State, action: ShadowClaim, id = "challenge") {
  return dispatch(s, { type: "shadowDuel", action, id });
}
function learn(s: State, foe: Master) {
  let bout = openShadow(s, foe, true);
  const strokes: Stroke[] = [];
  while (bout.outcome === "ongoing") {
    const move = shadowBeat(bout).move;
    strokes.push(move);
    bout = shadowStroke(s, bout, move)!;
  }
  const next = bet(s, { foe, strokes }, "learn");
  expect(next.qiJourney.shadows?.[foe]?.best).toBeTruthy();
  return next;
}

const escort: ShadowClaim = {
  foe: "qiu",
  goal: "escort",
  commits: [1, 3],
  strokes: ["discern", "vialStream", "swordRush", "vialStream", "discern", "swordRush"],
};
const herbs: ShadowClaim = {
  foe: "qiu",
  goal: "herbs",
  commits: [0, 2],
  strokes: ["discern", "vialStream", "swordRush", "discern", "swordRush"],
};
const rush: ShadowClaim = {
  foe: "qiu",
  goal: "rush",
  commits: [3],
  strokes: ["discern", "vialStream", "strike", "discern", "strike"],
};
const foundation = () => journeyCheckpoint("male", true, "wood", "blade");

it("先破变招再应试，三个成绩独立，阵中招式与分心时点重算，一阵一赏", () => {
  const s = foundation();
  expect(bet(s, escort)).toBe(s);
  let first = learn(s, "qiu");
  const best = first.qiJourney.shadows!.qiu!.best;
  for (const goal of [escort, herbs, rush]) {
    for (const commits of [undefined, [], [0, 0], [0, 9], [-1], [0.5], [2, 1]])
      expect(bet(first, { ...goal, commits })).toBe(first);
    expect(bet(first, { ...goal, strokes: goal.strokes.slice(0, -1) })).toBe(first);
    expect(bet(first, { ...goal, strokes: [...goal.strokes, "strike"] })).toBe(first);
    const after = bet(first, goal, goal.goal);
    expect(after).not.toBe(first);
    expect(after.stones - first.stones).toBe(60);
    expect([after.month, after.seed, after.herbs, after.injury]).toEqual([
      s.month,
      s.seed,
      s.herbs,
      s.injury,
    ]);
    expect(after.qiJourney.shadows?.qiu?.best).toBe(best);
    expect(after.qiJourney.shadows?.qiu?.vows?.at(-1)?.goal).toBe(goal.goal);
    expect(validState(after)).toBe(true);
    expect(bet(after, goal, "again")).toBe(after);
    expect(migrateSave(JSON.parse(JSON.stringify(after)))).toEqual(
      bet(migrateSave(structuredClone(first)), goal, goal.goal),
    );
    first = after;
  }
  expect(first.qiJourney.shadows?.qiu?.vows?.length).toBe(3);
});

it("同一个变招已破，护送中只挡一次不能交差，蓄锋未接住下一招时散锋", () => {
  const s = learn(foundation(), "qiu");
  expect(bet(s, { ...escort, commits: [1] })).toBe(s);
  const r = openShadow(s, "qiu", true, "rush");
  const prepared = shadowStroke(s, r, "discern", true)!;
  const plain = shadowStroke(s, r, "discern")!;
  expect(prepared.battle.hp).toBeLessThan(plain.battle.hp);
  expect(prepared.battle.enemy).toBeGreaterThan(plain.battle.enemy);
  expect(canCommit(prepared)).toBe(false);
  expect(shadowStroke(s, prepared, "guard", true)).toBeNull();
  expect(shadowStroke(s, prepared, "guard")!.challenge?.count).toBe(1);
  const missed = shadowStroke(s, prepared, "strike")!;
  expect(missed.challenge?.count).toBe(0);
  expect(missed.line).toContain("锋芒散尽");
});

it("元婴守后辨影可收两株，封存的药不能再供灵瓶使用", () => {
  const s = learn(migrateSave(late), "seal");
  let r = openShadow(s, "seal", true, "herbs");
  for (const a of ["strike", "vialStream", "discern"] as const) r = shadowStroke(s, r, a, a === "discern")!;
  expect([r.herbs, r.challenge?.count]).toEqual([0, 2]);
  expect(shadowStroke(s, r, "vialStream")).toBeNull();
  expect(
    bet(s, {
      foe: "seal",
      goal: "rush",
      commits: [2],
      strokes: ["swordRush", "vialStream", "pearlReflect", "vialStream", "swordRush", "swordRush"],
    }).stones,
  ).toBe(s.stones + 6000);
});

it.each(["spring", "breath", "blade"] as const)(
  "顾沧遥 · %s 可借回腕与推堤变势放锋，保留多种回应",
  (main) => {
    const s = learn(conclaveCheckpoint(main), "gu");
    const strokes: Stroke[] = ["guard", "strike", "guard", main === "spring" ? "strike" : "guard", "strike"];
    let r = openShadow(s, "gu", true, "rush");
    for (const id of strokes) r = shadowStroke(s, r, id, r.battle.turn === 3)!;
    expect(goalResult(r)).toBe("");
    expect(r.outcome).toBe("win");
    expect(bet(s, { foe: "gu", goal: "rush", commits: [3], strokes }).stones).toBe(s.stones + 600);
  },
);

it("旧档不可伪造或重复领奖，过境再试一合扫清旧敌也能护人", () => {
  const s = learn(migrateSave(late), "qiu");
  expect(migrateSave({ ...withoutOriginRoad(s), version: 120 })).toEqual(withoutOriginRoad(s));
  const x = bet(s, { foe: "qiu", goal: "escort", commits: [0], strokes: ["discern"] });
  expect(validState(x)).toBe(true);
  const a = x.qiJourney.shadows!.qiu!.vows![0]!;
  expect(a.turns).toBe(1);
  expect(() => migrateSave({ ...withoutOriginRoad(x), version: 120 })).toThrow();
  for (const vows of [
    [],
    [a, a],
    [{ ...a, month: x.month + 1 }],
    [{ ...a, turns: 0 }],
    [{ ...a, hp: 0 }],
    [{ ...a, goal: "rush" }],
    [{ ...a, goal: "other" }],
  ]) {
    const copy = structuredClone(x);
    Object.assign(copy.qiJourney.shadows!.qiu!, { vows });
    expect(validState(copy)).toBe(false);
  }
  const bad = structuredClone(x);
  delete bad.qiJourney.shadows!.qiu!.best;
  expect(validState(bad)).toBe(false);
});
