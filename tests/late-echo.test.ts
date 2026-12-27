import { practiceDuration } from "../src/correspondence/retreat-risks";
import { expect, it } from "vitest";
import {
  dispatch,
  migrateSave,
  validState,
  type State,
  type Intent,
} from "../src/core";
import { beforeCrossing } from "./legacy-world";
import { playLineage } from "../tools/lineage-pressure";
import { echoPractice, runEcho } from "../src/progression/echo-practice";
import { currentPractice } from "../src/progression/field-practice";
import { spiritArray } from "../src/progression/spirit-array";
import { tideForecast } from "../src/progression/confluence";
import { lineagePlan } from "../src/progression/lineage-practice";

let id = 0;
const send = (s: State, c: Intent) => dispatch(s, { ...c, id: "echo-" + id++ });
const refine = { type: "lineage", action: "refine" } as const;
const withdraw = { type: "fieldPractice", choice: "retreat" } as const;
function checkVersion(s: State) {
  expect(migrateSave(s)).toEqual(s);
  expect(() => migrateSave({ ...s, version: 129 })).toThrow();
}

it("长春后期活根只能取一次，先入丹、先收功、卖药和追索各按其所取结算", () => {
  let source: State | undefined;
  const { metrics } = playLineage(
    "fast",
    "spring",
    (s, c, n) => {
      if (!s.nascentJourney.confluence) return;
      if (c.type === "fieldPractice") {
        source = s;
        expect(
          n.nascentJourney.growth.cultivation -
            s.nascentJourney.growth.cultivation,
        ).toBe(108);
        expect(lineagePlan(n)?.gain).toBe(36);
      }
      if (c.type === "lineage" && c.action === "refine") {
        expect(
          n.nascentJourney.growth.cultivation -
            s.nascentJourney.growth.cultivation,
        ).toBe(36);
        checkVersion(n);
        expect(send(n, refine)).toBe(n);
      }
    },
    "23",
  );
  expect(metrics.pct).toBeLessThanOrEqual(35);
  const s = structuredClone(source!);
  expect(migrateSave({ ...beforeCrossing(s), version: 129 })).toEqual(beforeCrossing(s));
  // Mature crop in the same open window for the opposite order.
  s.daoLineage!.practice!.planted = s.month - 156;
  expect(validState(s)).toBe(true);
  const picked = send(s, refine);
  expect(currentPractice(picked)?.gain).toBe(48);
  const paid = send(picked, withdraw);
  expect(
    paid.nascentJourney.growth.cultivation -
      s.nascentJourney.growth.cultivation,
  ).toBe(144);
  expect(validState(paid)).toBe(true);
  const sold = send(s, { type: "lineage", action: "sell" });
  expect(sold.stones - s.stones).toBe(lineagePlan(s)!.sale);
  expect(currentPractice(sold)?.gain).toBe(108);
  const voyage = send(s, { type: "fieldPractice", choice: "seek" });
  expect(voyage.fieldPractice?.nascent?.choice).toBe("seek");
  expect(lineagePlan(voyage)?.gain).toBe(96);
  const prices = tideForecast(s)!;
  expect(prices.retreatPrice).toBe(spiritArray(paid).cost);
  expect(prices.seekPrice).toBe(spiritArray(voyage).cost);
  expect(prices.seekPrice).toBeGreaterThan(prices.retreatPrice);
  const warm = { type: "advance", activity: "cultivate", months: 1 } as const;
  expect(send(voyage, warm).stones).toBe(voyage.stones);
  const array = send(voyage, { ...warm, spiritArray: true });
  expect(voyage.stones - array.stones).toBe(prices.seekPrice);
  expect(array.limit).toBe(voyage.limit);
  const bad = structuredClone(s);
  bad.daoLineage!.practice!.root = true;
  expect(validState(bad)).toBe(false);
});

it.each(["211", "997", "89"] as const)(
  "归元分念 %s，余寿、两岸工程、阵图、温养只结算一次",
  (seed) => {
    let visits = 0,
      span = 0,
      max = 0;
    const { s } = playLineage(
      "live",
      "breath",
      (s, c, n) => {
        if (c.type === "learning") {
          expect(s.journey.main).toBeNull();
          expect(n.journey.main).toBe("breath");
        }
        if (!s.nascentJourney.confluence) return;
        if (c.type === "advance" && c.activity === "cultivate") {
          span += n.month - s.month;
          max = Math.max(max, span);
        } else span = 0;
        if (c.type !== "echoPractice") return;
        visits++;
        const q = echoPractice(s)!;
        expect(q.ready).toBe(true);
        const o = q.options.find((o) => o.choice === c.choice)!;
        expect(practiceDuration(s, c)).toBe(q.months);
        expect(n.month - s.month).toBe(q.months);
        expect(n.stones - s.stones).toBe(o.stones);
        expect(
          n.nascentJourney.growth.cultivation -
            s.nascentJourney.growth.cultivation,
        ).toBe(o.gain);
        expect(n.seed).toBe(s.seed);
        checkVersion(n);
        expect(send(n, c)).toBe(n);
        expect(send(n, refine)).toBe(n);
        expect(send(n, { type: "lineage", action: "sell" })).toBe(n);
        const short = { ...s, limit: s.age + q.months };
        expect(send(short, c)).toBe(short);
        const wrong = structuredClone(s);
        wrong.nascentJourney.growth.cultivation = q.at - 1;
        expect(send(wrong, c)).toBe(wrong);
        wrong.nascentJourney.growth.cultivation = q.until;
        expect(send(wrong, c)).toBe(wrong);
        const cut = runEcho(
          s,
          { ...c, id: "cut" },
          (x) => ({ ...x, month: x.month + 1, age: x.age + 1, status: "dead" }),
          () => {},
        );
        expect(cut.stones).toBe(s.stones);
        expect(cut.daoLineage).toEqual(s.daoLineage);
        const forged = structuredClone(n);
        forged.daoLineage!.practice!.echo!.month = n.month + 1;
        expect(validState(forged)).toBe(false);
        if (!q.prior) {
          const sell = send(s, { type: "lineage", action: "sell" });
          expect(sell).not.toBe(s);
          expect(send(sell, c)).toBe(sell);
        } else {
          const poor = { ...s, stones: 0 };
          expect(echoPractice(poor)?.work).toBe(seed === "89" ? 156 : 60);
          expect(send(poor, { type: "echoPractice", choice: "temper" })).toBe(
            poor,
          );
          if (c.choice === "temper") {
            expect(n.daoLineage!.practice!.relic).toBe(true);
            expect(send(n, { type: "lineage", action: "relic" })).toBe(n);
            const invalid = structuredClone(n);
            delete invalid.daoLineage!.practice!.relic;
            expect(validState(invalid)).toBe(false);
          }
        }
      },
      seed,
    );
    expect(visits).toBe(2);
    expect(max).toBeLessThan(1100);
    expect(!!s.nascentJourney.ending.snapshot?.relic).toBe(seed === "211");
    expect(s.status).toBe("complete");
  },
);
