import { readFoundationRows } from "../tools/foundation-route-update";
import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import {
  dispatch,
  createGame,
  validState,
  migrateSave,
  type State,
  type Intent,
} from "../src/core";
import { discoveryTurn } from "../src/progression/hidden-site-content";
import { hiddenSite } from "../src/progression/hidden-sites";
import { skySites } from "../src/nascent-journey/sky-road";
import { skyRescue, weave } from "../src/nascent-journey/sky-weave";
import {
  recordRhythm,
  readable,
  turnForce,
  turningPoint,
} from "../src/combat/turning-point";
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
const getRows = (main: string) =>
  readFileSync(
    "docs/verification/realm-depth-1224/" + main + "/play.jsonl",
    "utf8",
  )
    .trim()
    .split("\n")
    .map((line) => JSON.parse(line) as { intent: Intent; id: string });
const step = (s: State, i: Intent, id = "branch") => dispatch(s, { ...i, id });
for (const [main, name, path, seed, talent] of [
  ["blade", "沈行舟", "sword", 127, "perceptive"],
  ["spring", "林知远", "wood", 277, "sturdy"],
  ["breath", "江望舒", "wood", 541, "insightful"],
] as const) {
  it(
    main + " 从新档循迹，探幽分支不可重领，六处界外另解与分神救关可存读",
    () => {
      let s = createGame(name, path, seed, talent, "male");
      let count = 0;
      const sampled = new Set<string>();
      for (const { intent, id } of readFoundationRows(getRows(main))) {
        const offer = hiddenSite(s);
        if (offer && !sampled.has(offer.key)) {
          const fake = [0, 1, 2].find((i) => !offer.pair.includes(i))!;
          const points =
            main === "blade"
              ? [fake]
              : main === "spring"
                ? offer.pair
                : [...offer.pair, fake];
          for (const route of ["keep", "drink"] as const) {
            const choice = {
              type: "seekSite",
              site: offer.key,
              points,
              route,
            } as const;
            const found = step(s, choice);
            expect(found.discoveries?.[offer.key], offer.key).toBe(route);
            expect(validState(found)).toBe(true);
            expect(step(found, choice, "repeat")).toBe(found);
          }
          if (offer.key === "vein")
            expect(s.foundationJourney.location).toBe("ferry");
          sampled.add(offer.key);
        }
        const n = step(s, intent, id);
        expect(n, id).not.toBe(s);
        if (intent.type === "seekSite") {
          const q = hiddenSite(s)!;
          expect(q.key).toBe(intent.site);
          expect(q.count).toBe({ blade: 1, spring: 2, breath: 3 }[main]);
          expect(n.month - s.month).toBe(q.months);
          expect(n.discoveries?.[q.key]).toBe("keep");
          expect(migrateSave(JSON.parse(JSON.stringify(n)))).toEqual(n);
          expect(step(n, intent)).toBe(n);
          expect(step(s, { ...intent, points: [3] })).toBe(s);
          const wrong = step(s, {
            ...intent,
            points: intent.points.map((i) => (i + 1) % 3),
          });
          expect(wrong.month - s.month).toBe(1);
          expect(wrong.discoveries).toEqual(s.discoveries);
          expect(
            step(s, { ...intent, route: "drink" }).discoveries?.[q.key],
          ).toBe("drink");
          const exchange =
            main === "blade"
              ? discoveryTurn(n, 1, "guard", "strike")
              : discoveryTurn(
                  n,
                  1,
                  "discern",
                  main === "breath" ? "strike" : "guard",
                );
          expect(exchange?.note).toContain(q.gift);
          count++;
        }
        if (intent.type === "nascentJourney" && intent.action.weave) {
          const k = skySites.find((k) => k === intent.action.kind)!;
          expect(weave(s, k, intent.action.trace!)?.solved).toBe(true);
          expect(n.nascentJourney.skyFinds).toContain(k);
          expect(n.stones).toBe(s.stones);
          if (k === "lastStep") {
            expect(
              step(s, {
                ...intent,
                action: { ...intent.action, contest: undefined },
              }),
            ).toBe(s);
            const loss = step(s, {
              ...intent,
              action: {
                ...intent.action,
                contest: (intent.action.contest! + 1) % 3,
              },
            });
            expect(loss.month).toBe(n.month);
            expect(loss.nascentJourney.skyFinds).not.toContain(k);
            expect(loss.nascentJourney.growth).toEqual(s.nascentJourney.growth);
          }
        }
        if (
          intent.type === "nascentJourney" &&
          intent.action.kind === "startKnock"
        ) {
          expect(n.nascentJourney.skyFinds).toHaveLength(6);
          expect(
            validState({
              ...n,
              nascentJourney: {
                ...n.nascentJourney,
                skyFinds: ["skyWall", "skyWall"],
              },
            }),
          ).toBe(false);
          const invoke = {
            type: "nascentJourney",
            action: { kind: "invokeSky" },
          } as const;
          expect(step(n, invoke)).toBe(n);
          const miss = step(
            n,
            {
              type: "nascentJourney",
              action: { kind: main === "blade" ? "splitBrace" : "splitSeam" },
            },
            "miss",
          );
          expect(miss.nascentJourney.ending.misstep).toBe(true);
          const back = step(miss, invoke);
          expect(back.nascentJourney.ending.rounds[0]?.skyAid).toBe(true);
          expect(skyRescue(back, 1)).toBeUndefined();
          expect(migrateSave(JSON.parse(JSON.stringify(back)))).toEqual(back);
        }
        s = n;
      }
      expect(count).toBeGreaterThanOrEqual(2);
      expect([...sampled]).toEqual([
        "dew",
        "vein",
        "chamber",
        "furnace",
        "tide",
        "eye",
        "shadow",
        "husk",
      ]);
      expect(s.nascentJourney.ending.outcome).toBe("ascend");
      expect(validState(s)).toBe(true);
    },
  );
}
