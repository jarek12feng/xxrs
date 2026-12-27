import { tideForecast } from "../src/progression/confluence";
import { currentPractice } from "../src/progression/field-practice";
import { cultivationProjection } from "../src/progression/cultivation";
import { spiritArray } from "../src/progression/spirit-array";
import { legacyLateArrival } from "./legacy-confluence";
import { it, expect } from "vitest";
import {
  dispatch,
  migrateSave,
  validState,
  type State,
  type Intent,
} from "../src/core";
import { beforeCrossing } from "./legacy-world";
import { lineagePlan, relicPrice } from "../src/progression/lineage-practice";
import { lifePrize, riftLife } from "../src/retreat-rift/rules";
import { playLineage } from "../tools/lineage-pressure";
import { watchPrice, watchYears, remainingWatch } from "../src/nascent-journey/gate-witness";
import { goldenQuote } from "../src/golden-core/rules";

let serial = 0;
const tryIt = (s: State, c: Intent) =>
  dispatch(s, { ...c, id: "probe-" + ++serial });
const copy = (s: State) => migrateSave(JSON.parse(JSON.stringify(s)));

it.each(["spring", "blade", "breath"] as const)(
  "%s 从十四岁新档到归信，丹纹在金丹与元婴各收功并保留结果",
  (book) => {
    const actions: string[] = [];
    const { s } = playLineage("live", book, (before, c, after) => {
      if (c.type === "nascentJourney" && c.action.kind === "advanceLate") {
        expect(watchYears(after.nascentJourney)).toBe(300);
        const legacy = legacyLateArrival(after);
        expect(watchYears(legacy.nascentJourney)).toBe(150);
        expect(() => migrateSave({ ...after, version: 127 })).toThrow();
        expect(copy(after)).toEqual(after);
      }
      if (before.nascentJourney.confluence && c.type === "advance" && c.activity === "cultivate") {
        const plan = cultivationProjection(before, undefined, after.month - before.month,
          c.spiritArray ? spiritArray(before).bonus : 0);
        expect(after.nascentJourney.growth.cultivation).toBe(plan.current + plan.batchGain);
      }
      if (c.type === "fieldPractice" && before.realm === 3) {
        const timing = tideForecast(before, c.hire);
        expect(currentPractice(before)?.gain).toBe(book === "blade" ? 162 : 108);
        expect(timing?.seek).toBeGreaterThan(0);
        expect(timing?.retreat).toBeGreaterThan(0);
        expect(timing!.budget.seek).toBeGreaterThanOrEqual(timing!.seekArray!);
        expect(timing!.budget.seek).toBeLessThanOrEqual(timing!.seek!);
        const stones = c.hire ? currentPractice(before, true)!.price : 0;
        const empty = tideForecast({ ...before, stones }, c.hire)!;
        expect(empty.budget.seek).toBe(empty.seek);
        expect(empty.budget.seekMonths).toBe(0);
        const rich = tideForecast({ ...before, stones: 10 ** 8 }, c.hire)!;
        expect(rich.budget.seek).toBe(rich.seekArray);
        expect(rich.budget.retreat).toBe(rich.retreatArray);
        expect(timing?.seekArray).toBeLessThan(timing!.seek!);
        expect(timing?.retreatArray).toBeLessThan(timing!.retreat!);
        expect(tideForecast(after)).toBeUndefined();
        expect(tideForecast({ ...before, limit: before.age + 240 })?.retreat).toBeNull();
        if (book === "blade") {
          expect(remainingWatch(before)).toBeUndefined();
          const unpaid = structuredClone(before);
          delete unpaid.nascentJourney.gate.watchPaidAt;
          const left = remainingWatch(unpaid)!;
          expect(timing!.retreatArray).toBeLessThan(left);
          expect(timing!.seekArray).toBeGreaterThan(left);
          expect(remainingWatch({ ...unpaid, month: before.month + left })).toBe(0);
          expect(remainingWatch({ ...unpaid, month: before.month + left + 1 })).toBeUndefined();
        }
        if (book === "breath") {
          expect(remainingWatch(before)).toBeUndefined();
          expect(tideForecast(before, false)?.seek).toBeLessThan(timing!.seek!);
        }
      }
      if (c.type === "rift" && c.action.step === "deeper")
        checkPrize(before, c.action.index);
      if (c.type !== "lineage") return;
      actions.push(c.action);
      expect(lineagePlan(before)?.errors[c.action]).toBe("");
      expect(after.month).toBe(before.month);
      expect(after.seed).toBe(before.seed);
      expect(copy(after)).toEqual(after);
      expect(tryIt(after, c)).toBe(after);
      if (c.action === "plant") {
        expect(after.herbs).toBe(before.herbs - 12);
        expect(tryIt(after, { type: "lineage", action: "sell" })).toBe(after);
        expect(tryIt(after, { type: "lineage", action: "refine" })).toBe(after);
        const poor = { ...before, stones: 0 };
        expect(tryIt(poor, c)).toBe(poor);
        if (before.realm === 2) checkOldSave(before);
      }
      if (c.action === "relic") {
        expect(relicPrice).toBeGreaterThan(watchPrice);
        const poor = { ...before, stones: 0 };
        const fund = {
          type: "advance",
          activity: "work",
          months: 216,
        } as const;
        expect(tryIt(poor, c)).toBe(poor);
        expect(tryIt(poor, { ...fund, months: 217 })).toBe(poor);
        const short = { ...poor, limit: poor.age + 216 };
        expect(tryIt(short, fund)).toBe(short);
        const funded = tryIt(poor, fund);
        expect(funded.stones).toBe(relicPrice);
        expect(funded.month).toBe(before.month + 216);
        expect(tryIt(funded, c).stones).toBe(0);
        expect(before.stones - after.stones).toBe(relicPrice);
        expect(after.daoLineage?.practice?.relic).toBe(true);
      }
      if (c.action === "sell" || c.action === "refine") {
        const p = lineagePlan(before)!;
        expect(p.ready).toBe(true);
        expect(lineagePlan(after)?.used).toBe(true);
        expect(tryIt(after, { type: "lineage", action: "sell" })).toBe(after);
        expect(tryIt(after, { type: "lineage", action: "refine" })).toBe(after);
        if (c.action === "sell")
          expect(after.stones - before.stones).toBe(p.sale);
        else {
          const points = (s: State) =>
            s.realm === 2
              ? s.outerSea.cultivation
              : s.nascentJourney.growth.cultivation;
          expect(points(after) - points(before)).toBe(p.gain);
          expect(before.stones - after.stones).toBe(p.refinePrice);
          if (book === "blade") {
            const injured = { ...before, injury: 1 };
            expect(tryIt(injured, c)).toBe(injured);
            expect(tryIt(before, { type: "lineage", action: "sell" })).toBe(
              before,
            );
          }
        }
        const tamper = structuredClone(after);
        tamper.daoLineage!.practice!.accounts = 1;
        expect(validState(tamper)).toBe(false);
        expect(() => migrateSave(tamper)).toThrow();
      }
    });
    expect(actions).toEqual(
      {
        spring: ["plant", "refine", "plant", "sell", "relic"],
        blade: ["refine", "refine"],
        breath: ["sell", "refine"],
      }[book],
    );
    expect(s.daoLineage?.form).toBe(book);
    expect(s.nascentJourney.ending.snapshot?.lineage).toBe(book);
    if (book === "spring")
      expect(s.nascentJourney.ending.rounds[0]?.relicAid).toBe(true);
    expect(s.nascentJourney.ending.legacy.witnessed).toBe(true);
    expect(s.nascentJourney.ending.legacy.gift).toBe(
      { spring: "root", blade: "blade", breath: "star" }[book],
    );
    expect(s.limit - s.age).toBe(
      { spring: 2210, blade: 2695, breath: 1849 }[book],
    );
    expect(Object.keys(s.foundationCrossroads!)).toEqual(["200", "400"]);
  },
);

function checkOldSave(before: State) {
  const older = structuredClone(before);
  delete older.tideLetters;
  delete older.birthSeed;
  delete older.daoLineage;
  delete older.foundationCrossroads;
  const s = migrateSave({ ...beforeCrossing(older), version: 126 });
  expect(s.daoLineage).toBeUndefined();
  const c = { type: "lineage", action: "retemper" } as const;
  const poor = { ...s, stones: 0 };
  expect(tryIt(poor, c)).toBe(poor);
  const funded = tryIt(s, { type: "advance", activity: "work", months: 24 });
  const n = tryIt(funded, c);
  expect(n.month - funded.month).toBe(144);
  expect(funded.stones - n.stones).toBe(24 * 1200);
  expect(copy(n).daoLineage?.retempered).toBe(true);
  expect(tryIt(n, c)).toBe(n);
  expect(() => migrateSave({ ...n, version: 126 })).toThrow();
}

function checkPrize(s: State, index: number) {
  const c = {
    type: "rift",
    action: { step: "burn", confirm: true, index },
  } as const;
  expect(lifePrize(s)).toBe("bell");
  expect(
    tryIt(s, {
      ...c,
      action: { ...c.action, confirm: false },
    } as unknown as Intent),
  ).toBe(s);
  const short = { ...s, limit: s.age + riftLife };
  expect(tryIt(short, c)).toBe(short);
  const duplicate = structuredClone(s);
  duplicate.treasures.rare = { found: ["bell"], bonded: null, misses: 0 };
  expect(tryIt(duplicate, c)).toBe(duplicate);
  const n = tryIt(s, c);
  expect(copy(n).treasures.rare?.found).toEqual(["bell"]);
  expect(n.limit).toBe(s.limit - riftLife);
  expect(n.month).toBe(s.month);
  expect(n.seed).toBe(s.seed);
  expect(n.stones).toBe(s.stones);
  expect(n.nascentJourney.growth).toEqual(s.nascentJourney.growth);
  expect(n.daoLineage?.practice?.edge).toBeUndefined();
  expect(n.rift?.phase).toBe("taken");
  expect(tryIt(n, c)).toBe(n);
}
it("无名渡修炼途中即可拆信，强推凝丹六败剩一月，撤回后再凝神才寿尽", () => {
  const { s, metrics } = playLineage("risk", "breath", (s, c, n) => {
    if (c.type === "crossroads" && c.stage === 200) {
      expect(s.foundationJourney.location).toBe("ferry");
      expect(n.foundationJourney.location).toBe("ferry");
      expect(s.foundationJourney.cultivation).toBeLessThan(280);
      expect(n.stones).toBeGreaterThan(s.stones);
    }
  });
  expect(metrics.failures).toBe(6);
  expect(metrics.left).toBe(1);
  expect(metrics.longest).toBeLessThan(34);
  expect(s.status).toBe("alive");
  expect(goldenQuote(s, { kind: "take" }).error).toContain("余寿");
  expect(tryIt(s, { type: "goldenCore", action: { kind: "take" } })).toBe(s);
  const home = tryIt(s, { type: "goldenCore", action: { kind: "withdraw" } });
  const death = tryIt(home, { type: "advance", activity: "meditate", months: 1 });
  expect(death.status).toBe("dead");
  expect(copy(death).death?.cause).toBe("lifespan");
  expect(death.age).toBe(death.limit);
});
