import { expect, it, vi } from "vitest";
import "fake-indexeddb/auto";
import { dispatch, validState } from "../src/core";
import { save, load } from "../src/save";
import { demoBoundary, flightArchive } from "../src/demo/scope";
import { demoJourney } from "../tools/demo-journey";

vi.mock("../src/feedback/build", () => ({ build: { edition: "demo" } }));

it.each([
  ["spring", "vial"],
  ["blade", "sword"],
  ["breath", "vial"],
] as const)("%s 从听松渡口走完两次历练、三息筑基和首次御剑", (main, relic) => {
  const { start, steps, finish } = demoJourney(main);
  expect(start.qiJourney.volume?.scene).toBe("river");
  expect(start.social.gender).toBe("male");
  expect(steps.every(({ game }) => game.age === 14 * 12 + game.month)).toBe(true);
  expect(steps.every(({ game }) => validState(game) && game.status === "alive" &&
    Math.min(game.stones, game.herbs, game.pills) >= 0)).toBe(true);
  expect(steps.every(({ game }) => !game.journey.main || game.journey.main === main)).toBe(true);
  expect(finish.journey.main).toBe(main);
  expect(finish.journey.equipped).toBe(relic);
  expect(finish.qiJourney.gates).toBe(2);
  expect(steps.some(({ game }) => game.qi === 360)).toBe(true);
  const volumes = steps.flatMap(({ input }) => input.type === "volume" ? [input.action] : []);
  expect(volumes.filter(action => action === "training").length).toBeGreaterThanOrEqual(2);
  expect(finish.qiJourney.preparations.map(routes => Object.values(routes).filter(stage => stage === 3).length)).toEqual([1, 1]);
  expect(volumes.filter(action => /^pulse[01]$/.test(action))).toHaveLength(3);
  expect(volumes).toContain("auto");
  expect(finish.qiJourney.volume?.flags.truePulse).toBe(true);
  expect(steps.slice(0, -1).every(({ game }) => !demoBoundary(game))).toBe(true);
  const sky = steps.at(-2)!.game;
  expect(sky.qiJourney.volume?.scene).toBe("flight");
  expect(sky.wayfaring.swordFlight).toBe("none");
  expect(finish.month).toBe(sky.month);
  expect(finish.qiJourney.volume?.scene).toBe("land");
  expect(finish.wayfaring.swordFlight).toBe("learned");
  expect(flightArchive(sky, finish)?.flight).toBe("direct");
  expect(demoBoundary(finish)).toBe("arrived");
});

it("从渡口重走，约期、交锋、叩关和御剑前后存读不改变落点", async () => {
  const { start, steps, finish, report } = demoJourney("spring");
  let current = start;
  const loaded = new Set<string>();
  for (const { input, game } of steps) {
    current = dispatch(current, { ...input, id: game.seen.at(-1)! });
    expect(current.qiJourney.volume?.step).toBe(game.qiJourney.volume?.step);
    const phase = current.qiJourney.volume!.scene;
    if (!["appointment", "duel", "knock", "flight", "land"].includes(phase) || loaded.has(phase)) continue;
    await save(current);
    const result = await load();
    expect(result.recovered).toBe(false);
    expect(result.state).toEqual(game);
    current = result.state!;
    expect(dispatch(current, {
      type: "volume", step: current.qiJourney.volume!.step - 1,
      action: "auto", id: "stale-" + phase,
    })).toBe(current);
    loaded.add(phase);
  }
  expect([...loaded]).toEqual(["duel", "appointment", "knock", "flight", "land"]);
  expect(current).toEqual(finish);
  expect(report.interruptions.map(row => row.event)).toEqual(["letter", "tea", "visit", "appointment"]);
  expect(report.milestones.map(row => row.label)).toEqual(expect.arrayContaining([
    "断缆", "主修", "过险弯", "装配", "小周天", "淬脉", "凝元", "叩关", "筑基", "首次御剑",
  ]));
  for (const { step, month, stones, herbs, qi } of report.milestones)
    expect(steps[step - 1]!.game).toMatchObject({ month, stones, herbs, qi });
  expect(report.repetitions.some(run => run.count >= 3 &&
    run.inputs.some(c => c.type === "volume" && c.action === "auto"))).toBe(true);
});
