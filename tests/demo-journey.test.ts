import { expect, it, vi } from "vitest";
import "fake-indexeddb/auto";
import { createGame, dispatch, validState } from "../src/core";
import { save, load } from "../src/save";
import { canTakeFlag } from "../src/arena/escort-flag";
import { arenaError } from "../src/social";
import { demoBoundary } from "../src/demo/scope";
import { demoJourney } from "../tools/demo-journey";

vi.mock("../src/feedback/build", () => ({ build: { edition: "demo" } }));

it.each([
  ["spring", "medicine", "vial"],
  ["blade", "sect", "sword"],
  ["breath", "wander", "vial"],
] as const)(
  "%s 从护车装配走通两次历练、三段行功和首次御剑",
  (main, route, relic) => {
    const { steps, finish } = demoJourney(main);
    expect(finish.social.gender).toBe("male");
    expect(steps.every(({ game }) => game.age === 14 * 12 + game.month)).toBe(true);
    const young = steps.filter(({ game }) => game.age < 18 * 12);
    expect(young.some(({ game }) => game.expedition.cleared > 0)).toBe(true);
    expect(young.every(({ game }) => !canTakeFlag(game) &&
      arenaError(game) === "年满十八岁后可参加")).toBe(true);
    expect(steps.some(({ game }) => canTakeFlag(game))).toBe(true);
    expect(finish.foundationJourney.heroine.meeting).toBe("insight");
    expect(finish.expedition.cleared).toBe(3);
    expect(finish.adventure.road.surveyed).toBe(true);
    expect(finish.journey.equipped).toBe(relic);
    expect(
      steps.every(
        ({ game }) => !game.journey.main || game.journey.main === main,
      ),
    ).toBe(true);
    expect(
      steps.some(
        ({ input }) =>
          input.type === "qiJourney" && input.action === `prep:${route}:orbit`,
      ),
    ).toBe(true);
    expect(finish.qiJourney.preparations.map((p) => p[route])).toEqual([3, 3]);
    expect(finish.qiJourney.gates).toBe(2);
    expect(steps.some(({ game }) => game.qi === 360)).toBe(true);
    expect(steps.some(({ input }) => input.type === "break")).toBe(false);
    expect(
      steps.some(
        ({ input }) =>
          input.type === "advance" &&
          input.activity === "work" &&
          input.months > 3,
      ),
    ).toBe(false);
    const proof = steps.find(({ input }) => input.type === "proofChronicle");
    expect(proof?.game.ascension?.step).toBe(3);
    expect(
      steps.some(
        ({ game }) => game.ascension?.step === 3 && !game.ascension.strain,
      ),
    ).toBe(true);
    expect(
      steps.every(
        ({ game }) =>
          validState(game) &&
          game.status === "alive" &&
          Math.min(game.stones, game.herbs, game.pills) >= 0,
      ),
    ).toBe(true);
    expect(steps.slice(0, -1).every(({ game }) => !demoBoundary(game))).toBe(
      true,
    );
    const practiced = steps.at(-2)!.game;
    expect(practiced.wayfaring.swordFlight).toBe("practiced");
    expect(finish.month - practiced.month).toBe(1);
    expect(finish.foundationJourney.location).toBe("ferry");
    expect(finish.wayfaring.swordFlight).toBe("learned");
    expect(demoBoundary(finish)).toBe("arrived");
  },
);

it("在约期、交锋、行功和试剑坡存读后，新档重放仍抵达同一试玩结尾", async () => {
  const { steps, finish, report } = demoJourney("spring");
  let current = createGame("陆知微", "wood", 42, "insightful", "male");
  const loaded = new Set<string>();
  for (const [index, { input, game }] of steps.entries()) {
    current = dispatch(current, { ...input, id: "demo-" + (index + 1) });
    const phase =
      current.pending?.kind ??
      (current.qiJourney.duel
        ? "battle"
        : current.ascension
          ? "ritual"
          : current.wayfaring.swordFlight);
    if (phase === "none" || loaded.has(phase)) continue;
    await save(current);
    const result = await load();
    expect(result.recovered).toBe(false);
    expect(result.state).toEqual(game);
    current = result.state!;
    if (current.pending || current.ascension || current.qiJourney.duel) {
      expect(
        dispatch(current, {
          type: "advance",
          activity: "work",
          months: 1,
          id: "blocked-" + index,
        }),
      ).toBe(current);
    }
    loaded.add(phase);
  }
  expect([...loaded]).toEqual(
    expect.arrayContaining([
      "meeting",
      "departure",
      "battle",
      "ritual",
      "practiced",
      "learned",
    ]),
  );
  expect(current).toEqual(finish);
  expect(report.interruptions.map((row) => row.event)).toEqual([
    "meeting",
    "letter",
    "visit",
    "departure",
    "crossing",
    "relic",
  ]);
  expect(report.milestones.map((row) => row.label)).toEqual(
    expect.arrayContaining([
      "护车",
      "装配",
      "小周天",
      "淬脉",
      "凝元",
      "筑基",
      "试剑坡",
      "守阵",
      "记路",
      "勘路",
      "首次御剑",
    ]),
  );
  for (const { step, month, stones, herbs, qi } of report.milestones) {
    expect(steps[step - 1]!.game).toMatchObject({ month, stones, herbs, qi });
  }
  expect(report.repetitions).toContainEqual(
    expect.objectContaining({
      count: 3,
      inputs: [
        { type: "qiJourney", action: "cultivation:brace" },
        { type: "qiJourney", action: "cultivation:harvest" },
      ],
    }),
  );
});
