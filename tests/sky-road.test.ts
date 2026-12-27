import { varyRecordedRows } from "../tools/foundation-route-update";
import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import {
  createGame,
  dispatch,
  validState,
  migrateSave,
  type State,
} from "../src/core";
import { beforeCrossing } from "./legacy-world";
import { nascentJourneyQuote } from "../src/nascent-journey/rules";
import {
  skySites,
  secretAt,
  type SkySite,
} from "../src/nascent-journey/sky-road";
import { sealTurn } from "../src/retreat-rift/tempering";
import { resume } from "../src/retreat-rift/rules";
import { tell, stroke } from "../src/retreat-rift/encounter";

const old = varyRecordedRows(readFileSync(
  "docs/verification/four-realms-1224/blade/play.jsonl",
  "utf8",
)
  .trim()
  .split("\n")
  .map((x) => JSON.parse(x)));
function play(s: State, lo: number, hi: number) {
  for (const { intent, id } of old.slice(lo, hi)) {
    if (lo >= 644 && ["surveyFull", "endowWatch"].includes(intent.action?.kind))
      continue;
    const n = dispatch(s, { ...intent, id });
    expect(n).not.toBe(s);
    s = n;
  }
  return s;
}
const home = play(
  createGame("沈行舟", "sword", 127, "perceptive", "male"),
  0,
  644,
);
function wander(s: State, kind: SkySite, trace = secretAt(kind).path) {
  return dispatch(s, {
    type: "nascentJourney",
    action: { kind, trace },
    id: kind + s.month,
  });
}
it("神游须亲历异象。错路耗时，乱序之外的非法输入不结算，兼容旧档", () => {
  const s = migrateSave({ ...beforeCrossing(home), version: 143 });
  expect(s.nascentJourney.skyRoad).toBeUndefined();
  for (const k of skySites.filter((x) => x !== "skyWall"))
    expect(wander(s, k)).toBe(s);
  for (const path of [[], [1, 1], [3, 1], [0, NaN], [1], [1, 2, 0]])
    expect(wander(s, "skyWall", path)).toBe(s);
  const missed = wander(s, "skyWall", [0, 1]);
  expect(missed.month - s.month).toBe(9);
  expect(missed.nascentJourney.growth).toEqual(s.nascentJourney.growth);
  expect(missed.nascentJourney.skyRoad).toBeUndefined();
  expect(missed.nascentJourney.note).toContain("山根");
  const got = wander(missed, "skyWall");
  expect(got).toEqual(wander(missed, "skyWall"));
  expect(got.nascentJourney.growth.cultivation).toBe(1500);
  expect(wander(got, "skyWall")).toBe(got);
  expect(() => migrateSave({ ...got, version: 143 })).toThrow();
  for (const skyRoad of [
    [],
    ["skyWall", "skyWall"],
    ["lastStep"],
    ["bad"],
    null,
  ]) {
    expect(
      validState({
        ...got,
        nascentJourney: { ...got.nascentJourney, skyRoad },
      }),
    ).toBe(false);
  }
});
it("不带灵石，以界骨和源水定阵，保留天门与试阵的门槛", () => {
  let s = wander({ ...home, stones: 0 }, "skyWall");
  expect(nascentJourneyQuote(s, "prepareUnity").error).toBeTruthy();
  s = play(s, 644, 672);
  expect(s.nascentJourney.works.paid).toBe(true);
  s = wander(s, "thunderWell");
  expect(s.nascentJourney.growth.cultivation).toBe(1799);
  s = play(s, 691, 692);
  s = wander(s, "headwater");
  expect(wander(s, "lastStep")).toBe(s);
  s = play(s, 692, 705);
  expect(s.nascentJourney.fullWorks.paid).toBe(true);
  s = wander(s, "lastStep");
  expect(s.stones).toBe(0);
  expect(s.nascentJourney.growth.cultivation).toBe(2399);
  expect(migrateSave(JSON.parse(JSON.stringify(s)))).toEqual(s);
});
it("新雷势按两路接招，失手有代价，战斗读档保留雷序，收功后才能追斩", () => {
  let s = home;
  for (let index = 0; index < 18; index++) {
    const r = resume(s)!.run;
    const step =
      r.outcome === "win"
        ? (["deeper", "temper", "take"] as const)[r.layer]!
        : tell(r);
    if (r.crucible && !r.battle.turn) {
      const miss = stroke(s, r, step === "guard" ? "strike" : "guard")!;
      expect(miss.crucible?.twin?.depth).toEqual([0, 0]);
      expect(miss.battle.hp).toBeLessThan(r.battle.hp);
      expect(() => migrateSave({ ...s, version: 143 })).toThrow();
      expect(resume(migrateSave(JSON.parse(JSON.stringify(s))))?.run).toEqual(
        r,
      );
    }
    expect(s.thunderSeal).toBeUndefined();
    const n = dispatch(s, {
      type: "rift",
      action: { step, index },
      id: "twin" + index,
    });
    expect(n).not.toBe(s);
    s = n;
    if (step === "take") break;
  }
  expect(s.thunderSeal).toBe("blade");
  expect(validState(s)).toBe(true);
  expect(validState({ ...s, thunderSeal: "fake" })).toBe(false);
  expect(validState({ ...s, riftSeals: undefined })).toBe(false);
  expect(sealTurn(s, "strike", 1, "guard")).toMatchObject({ damage: 18 });
  expect(sealTurn(s, "strike", 1, "strike")).toBeUndefined();
  expect(
    sealTurn({ ...s, thunderSeal: "spring" }, "guard", 1, "discern"),
  ).toMatchObject({ incoming: -18 });
  expect(
    sealTurn({ ...s, thunderSeal: "breath" }, "guard", 1, "discern"),
  ).toMatchObject({ damage: 10, incoming: -10 });
});
