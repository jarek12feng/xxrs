import { beforeAll, expect, it } from "vitest";
import { artifactPayoffCheckpoint } from "../tools/artifact-payoff-checkpoint";
import { artifactLoadout } from "../src/artifact-growth/loadout";
import { artifactProgress } from "../src/artifact-growth/progress";
import { artifactQuote } from "../src/artifact-growth/rules";
import { treasureQuote } from "../src/treasures/rules";
import { dispatch, migrateSave, validState, type State } from "../src/core";
let base: State;
beforeAll(() => {
  base = artifactPayoffCheckpoint();
}, 30000);
it("现场容量、禁用与行囊共用报价；显式收回再出战，保留培养与年月", () => {
  const before = structuredClone(base);
  const view = artifactLoadout(base);
  const blade = view.rows.find((row) => row.action.item === "tideBlade")!;
  expect(blade.quote).toEqual(treasureQuote(base, blade.action));
  expect(blade.quote.error).toContain("容量");
  expect(artifactProgress(base).title).toContain("尚未出战");
  expect(
    dispatch(base, { type: "treasure", action: blade.action, id: "full" }),
  ).toBe(base);
  let s = base;
  for (const row of view.rows.filter((row) => row.active))
    s = dispatch(s, {
      type: "treasure",
      action: row.action,
      id: `withdraw-${row.action.item}`,
    });
  expect(
    artifactLoadout(s).rows.find((row) => row.action.item === "vial")?.action
      .kind,
  ).toBe("deploy");
  s = dispatch(s, {
    type: "treasure",
    action: { kind: "deploy", item: "tideBlade" },
    id: "blade",
  });
  expect(s.month).toBe(base.month);
  expect(s.stones).toBe(base.stones);
  expect(s.itemGrowth).toEqual(base.itemGrowth);
  expect(s.treasures.artifacts).toContain("tideBlade");
  expect(artifactQuote(s, { kind: "prove" }).error).toBe("");
  expect(artifactProgress(s).title).toContain("可以试剑");
  expect(validState(s)).toBe(true);
  expect(migrateSave(JSON.parse(JSON.stringify(s)))).toEqual(s);
  const fight = dispatch(s, {
    type: "artifactGrowth",
    action: { kind: "prove" },
    id: "proof",
  });
  expect(artifactLoadout(fight).rows).toEqual([]);
  expect(
    dispatch(fight, {
      type: "treasure",
      action: { kind: "withdraw", item: "tideBlade" },
      id: "combat-change",
    }),
  ).toBe(fight);
  expect(base).toEqual(before);
});
it("成果阶段只读事实，未试不称已破罡，收回法宝不抹除既有成就", () => {
  const s = structuredClone(base);
  s.itemGrowth.golden.proven = true;
  expect(artifactProgress(s).text).toContain("剑现已收回");
  s.itemGrowth.golden.blade = "embryo";
  s.itemGrowth.golden.proven = false;
  expect(artifactProgress(s).title).toContain("待温养");
  s.itemGrowth.golden.blade = "none";
  expect(artifactProgress(s).title).toContain("此行所求");
  s.itemGrowth.golden.heard = false;
  expect(artifactProgress(s).title).toContain("旧器谱");
});
