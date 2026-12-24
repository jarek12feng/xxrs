import { practiceDuration } from "../src/correspondence/retreat-risks";
import { describe, it, expect } from "vitest";
import {
  createGame,
  dispatch,
  validState,
  migrateSave,
  type State,
  type Intent,
} from "../src/core";
import {
  tideLetter,
  runTideLetter,
  tideThreshold,
} from "../src/progression/tide-letters";
import { watchCost, watchPrice } from "../src/nascent-journey/gate-witness";
import { retreatYears } from "../src/timeline/retreat-years";
import { playLineage } from "../tools/lineage-pressure";
import { currentPractice } from "../src/progression/field-practice";
import { lineagePlan } from "../src/progression/lineage-practice";

let seq = 0;
const send = (s: State, c: Intent) =>
  dispatch(s, { ...c, id: "choice-" + seq++ });
it("种子跟随新旅程，旧档不把当前随机状态当建角种子", () => {
  const fresh = createGame("白芷", "wood", 42);
  expect(fresh.birthSeed).toBe(42);
  const old = structuredClone(fresh);
  delete old.birthSeed;
  const loaded = migrateSave({ ...old, version: 128 });
  expect(loaded.birthSeed).toBeUndefined();
  expect(validState({ ...fresh, birthSeed: 0 })).toBe(false);
  expect(validState({ ...fresh, birthSeed: 2 ** 32 })).toBe(false);
  expect(tideThreshold({ ...fresh, seed: 9 }, "skiff")).toBe(
    tideThreshold(fresh, "skiff"),
  );
  expect(
    new Set(
      [17, 42, 73, 101, 503].map((birthSeed) =>
        tideThreshold({ ...fresh, birthSeed }, "roots"),
      ),
    ).size,
  ).toBeGreaterThan(1);
});

describe.each(["spring", "blade", "breath"] as const)("%s 两地旧约", (book) => {
  it("四次回音有因有果，逾期、余寿、重放与读档边界", () => {
    const visits: string[] = [],
      news: string[] = [];
    const { s } = playLineage("live", book, (before, c, after) => {
      if (c.type === "advance" && c.activity === "cultivate")
        news.push(...retreatYears(after, after.month - before.month));
      if (c.type === "nascentJourney" && c.action.kind === "endowWatch") {
        expect(before.stones - after.stones).toBe(
          book === "blade" ? 0 : watchPrice,
        );
        expect(send(after, c)).toBe(after);
      }
      if (c.type !== "tideLetter") return;
      visits.push(c.stage);
      const r = tideLetter(before)!;
      expect(r.ready).toBe(true);
      const opt = r.options.find((x) => x.choice === c.choice)!;
      expect(practiceDuration(before, c)).toBe(opt.months);
      expect(after.log[0]!.text).not.toContain("。。");
      expect(after.month - before.month).toBe(opt.months);
      expect(after.seed).toBe(before.seed);
      expect(after.tideLetters?.[c.stage]?.choice).toBe(c.choice);
      expect(send(after, c)).toBe(after);
      expect(migrateSave(after)).toEqual(after);
      expect(() => migrateSave({ ...after, version: 128 })).toThrow();
      const short = { ...before, limit: before.age + opt.months };
      expect(send(short, c)).toBe(short);
      const wrong = {
        ...c,
        form: book === "spring" ? ("breath" as const) : ("spring" as const),
      };
      expect(send(before, wrong)).toBe(before);
      const corrupt = structuredClone(after);
      corrupt.tideLetters![c.stage]!.month++;
      expect(validState(corrupt)).toBe(false);
      if (c.stage === "skiff") {
        const q = before.foundationJourney;
        const missed = {
          ...before,
          foundationJourney: { ...q, cultivation: r.until! },
        };
        expect(send(missed, c)).toBe(missed);
        const cut = runTideLetter(
          before,
          { ...c, id: "interrupted" },
          (n) => ({
            ...n,
            month: n.month + 1,
            age: n.age + 1,
            injury: n.injury,
            status: "dead",
          }),
          () => {},
        );
        expect(cut.tideLetters).toBeUndefined();
        expect(cut.stones).toBe(before.stones);
      }
      if (c.stage === "roots") {
        if (book === "breath")
          expect(after.goldenCore.medicine - before.goldenCore.medicine).toBe(
            1,
          );
        if (book === "blade")
          expect(after.foundationJourney.cultivation).toBeGreaterThan(
            before.foundationJourney.cultivation,
          );
        if (book === "spring")
          expect(after.stones).toBeGreaterThan(before.stones);
      }
      if (c.stage === "bell") {
        const forged = structuredClone(after);
        delete forged.tideLetters!.light;
        expect(validState(forged)).toBe(false);
        if (c.choice === "relic")
          expect(after.treasures.rare?.found.length).toBe(
            (before.treasures.rare?.found.length ?? 0) + 1,
          );
        if (c.choice === "watch") expect(watchCost(after)).toBe(0);
      }
    });
    expect(visits).toEqual(["skiff", "roots", "light", "bell"]);
    expect(news.join("")).toContain("药乡");
    expect(news.some((x) => x.includes("旧闸"))).toBe(true);
    expect(s.nascentJourney.ending.legacy.witnessed).toBe(true);
  }, 15000);
});

it("同阶段同一股剑势先收剑或先收功总收益相同，追索可留剑", () => {
  const visited: number[] = [];
  playLineage("live", "blade", (s, c) => {
    if (c.type !== "fieldPractice" || s.realm < 2) return;
    const plan = lineagePlan(s)!;
    expect(plan.ready).toBe(true);
    const f = currentPractice(s)!;
    expect(f.sword?.edge).toBe(true);
    const retreat = { type: "fieldPractice", choice: "retreat" } as const;
    const refine = { type: "lineage", action: "refine" } as const;
    const points = (n: State) =>
      n.realm === 2
        ? n.outerSea.cultivation
        : n.nascentJourney.growth.cultivation;
    const direct = send(s, retreat);
    expect(send(direct, refine)).toBe(direct);
    expect(direct.daoLineage?.practice?.edge).toBeUndefined();
    const reverse = send(send(s, refine), retreat);
    expect(points(reverse)).toBe(points(direct));
    expect(points(direct) - points(s)).toBe(f.gain);
    expect(validState(reverse)).toBe(true);
    const seek = send(s, { type: "fieldPractice", choice: "seek" });
    expect(seek.daoLineage?.practice?.edge).toBe(true);
    expect(send(seek, refine)).not.toBe(seek);
    visited.push(s.realm);
  });
  expect(visited).toEqual([2, 3]);
}, 15000);
