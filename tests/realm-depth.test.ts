import { expect, it } from "vitest";
import { recordRhythm, readable, turnForce, turningPoint } from "../src/combat/turning-point";
import type { ArtContext } from "../src/combat/arts";
import type { BattleState } from "../src/combat";

it("三门功法各有临机一式，截势留力、枯荣分血线、返照借力", () => {
  const c: ArtContext = {
    main: "blade",
    mainActive: true,
    tell: "guard",
    opponent: "human",
    herbs: 3,
    tools: ["sword"],
    previous: "guard",
    readIntent: true,
  };
  expect(turningPoint(c, "swordRush")?.name).toBe("截势");
  expect(
    turningPoint({ ...c, readIntent: false }, "swordRush"),
  ).toBeUndefined();
  expect(turnForce("blade", 30, 20)).toMatchObject({ damage: 15, incoming: 0 });
  const counter = { ...c, previous: "discern", tell: "strike" as const };
  expect(turningPoint({ ...counter, main: "spring" }, "springBind")?.name).toBe(
    "枯荣",
  );
  expect(turnForce("spring", 30, 20, { hp: 20, max: 36 })).toMatchObject({
    healing: 16,
    incoming: 10,
  });
  expect(turnForce("spring", 30, 20, { hp: 34, max: 36 })).toMatchObject({
    healing: 0,
    damage: 42,
  });
  expect(turningPoint({ ...counter, main: "breath" }, "qiWave")?.name).toBe(
    "返照",
  );
  expect(turnForce("breath", 30, 20)).toMatchObject({
    damage: 43,
    incoming: 7,
  });
});
it("重复与变招分开判定，主动功法截断旧套路", () => {
  const b: BattleState = { hp: 100, enemy: 99, turn: 0 };
  for (const m of ["strike", "guard", "strike"]) recordRhythm(b, m);
  expect(readable(b, "guard")).toBe(true);
  expect(readable(b, "discern")).toBe(false);
  recordRhythm(b, "discern");
  expect(readable(b, "strike")).toBe(false);
  recordRhythm(b, "strike", "swordRush");
  expect(b.rhythm).toBeUndefined();
});
