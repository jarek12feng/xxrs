import { beforeAll, expect, it } from "vitest";
import { createGame, dispatch, migrateSave, validState, type State } from "../src/core";
import { sealKnot } from "../src/qi-cultivation/pouch-knot";
import type { CultivationAction } from "../src/qi-cultivation/rules";
import { foundationStep } from "../tools/foundation-playthrough";

function move(s: State, action: CultivationAction) {
  return dispatch(s, { type: "qiJourney", action, id: action + "-" + s.seen.length });
}
let start: State, crossed: State;
beforeAll(() => {
  let s = createGame("周映溪", "wood", 42, "insightful", "female");
  for (let i = 0; i < 500 && s.pending?.kind !== "relic"; i++)
    s = dispatch(s, { ...foundationStep(s), id: "prep-" + i });
  start = move(s, "cultivation:relic");
  crossed = move(start, "cultivation:circulate");
  expect(validState(crossed)).toBe(true);
});

it("只有携带阿禾药囊且碰到交纹才有活结，不补发旧档经历", () => {
  const plain = structuredClone(crossed);
  delete plain.proofChronicle;
  for (const s of [plain, start]) {
    expect(sealKnot(s)).toBeUndefined();
    expect(move(s, "cultivation:pullLeft")).toBe(s);
    expect(move(s, "cultivation:pullRight")).toBe(s);
  }
  expect(move(plain, "cultivation:spread").qiJourney.cultivation.work!.progress).toBeGreaterThan(2);
});

it("抽开垂线只松交纹，读档及重放不多耗年月、灵草或随机数", () => {
  const snapshot = structuredClone(crossed);
  expect(sealKnot(crossed)?.leftLoose).toBe(true);
  const open = move(crossed, "cultivation:pullLeft");
  expect(crossed).toEqual(snapshot);
  expect(open).toEqual(move(migrateSave(snapshot), "cultivation:pullLeft"));
  expect(open).toMatchObject({ month: crossed.month, seed: crossed.seed, herbs: crossed.herbs,
    qiJourney: { cultivation: { relic: false, work: { progress: 4, pressure: 0, vigor: 8 } } } });
  expect(validState(open)).toBe(true);
  expect(move(open, "cultivation:pullLeft")).toBe(open);
  expect(move(open, "cultivation:circulate").qiJourney.cultivation.relic).toBe(true);
});

it("揭过一层后垂线换边，错抽会绷紧封纹，阵压满时依原规则受伤", () => {
  const peeled = move({ ...crossed, memories: { ...crossed.memories, crossing: "detour" } }, "cultivation:spread");
  expect(sealKnot(peeled)?.leftLoose).toBe(false);
  expect(move(peeled, "cultivation:pullRight").qiJourney.cultivation.work).toMatchObject({progress:4, pressure:0});
  const wrong = move(peeled, "cultivation:pullLeft");
  expect(wrong.qiJourney.cultivation.work).toMatchObject({progress:3, pressure:3, vigor:7});
  const danger = move(wrong, "cultivation:pullLeft");
  expect(sealKnot(danger)?.danger).toContain("受伤");
  const failed = move(danger, "cultivation:pullLeft");
  expect(failed.qiJourney.cultivation.work).toBeNull();
  expect(failed.injury).toBe(peeled.injury + 1);
  expect(failed.qiJourney.cultivation.relic).toBe(false);
});
