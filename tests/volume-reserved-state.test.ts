import { expect, it } from "vitest";
import { createPlayerGame, migrateSave, validState } from "../src/core";
import { freshShortLoops } from "../src/short-loop/state";

it("五卷存档只接受空的短差栏，拒绝在途任务、工钱与冷却记录", () => {
  const game = createPlayerGame("小满", "wood", 718, "insightful", "male");
  expect(game.shortLoops).toEqual(freshShortLoops());
  expect(migrateSave(structuredClone(game))).toEqual(game);
  for (const patch of [
    { work: { def: "cart", step: 1, strain: 0 } },
    { completed: { cart: 1 } },
    { availableAt: { ledger: 8 } },
    { fatigue: 1 },
    { fatigueAt: 1 },
    { last: "旧记录" },
    { completed: [] },
    { availableAt: null },
    { extra: false },
  ]) {
    const changed = { ...game, shortLoops: { ...game.shortLoops, ...patch } };
    expect(validState(changed)).toBe(false);
    expect(() => migrateSave(changed)).toThrow();
  }
});
