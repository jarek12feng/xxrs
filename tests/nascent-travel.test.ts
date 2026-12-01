import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { dispatch, migrateSave, validState } from "../src/core";
import type { NascentJourneyMove } from "../src/nascent-journey/rules";
import type { JourneyPlace } from "../src/nascent-journey/state";
import { storyArrived, storyRoute } from "../src/wayfaring/story-routes";
import { travelScenery } from "../src/wayfaring/travel-scenery";

const checkpoint = readFileSync("docs/nascent-completion-20261120/normal-lamp-before-unity.json", "utf8");
const cases = [
  ["visitFerry", "home", "ferry", "walk", 0],
  ["returnHome", "ferry", "home", "walk", 0],
  ["visitOrchard", "ferry", "orchard", "flight", 2],
  ["flyFurnace", "ferry", "furnace", "flight", 3],
  ["visitPass", "home", "pass", "flight", 2],
  ["visitSwordyard", "home", "swordyard", "flight", 3],
  ["visitEstate", "ferry", "estate", "flight", 3],
  ["visitGate", "ferry", "gate", "flight", 4],
  ["flyValley", "ferry", "valley", "flight", 4],
  ["flySteles", "ferry", "steles", "flight", 4],
  ["followBoat", "ferry", "trialBank", "flight", 4],
  ["returnFerry", "estate", "ferry", "flight", 3],
  ["returnFerry", "orchard", "ferry", "flight", 2],
  ["returnFerry", "furnace", "ferry", "flight", 3],
  ["returnFerry", "valley", "ferry", "flight", 4],
  ["returnFerry", "steles", "ferry", "flight", 4],
  ["returnFerry", "trialBank", "ferry", "flight", 4],
  ["returnFerry", "gate", "ferry", "flight", 4],
  ["returnHome", "pass", "home", "flight", 2],
  ["returnHome", "swordyard", "home", "flight", 3],
] as const satisfies ReadonlyArray<readonly [NascentJourneyMove, JourneyPlace, JourneyPlace, "walk" | "flight", number]>;

it.each(cases)("projects %s from %s to %s as %s and settles %i months once", (kind, from, to, mode, months) => {
  const game = migrateSave(JSON.parse(checkpoint));
  game.nascentJourney.location = from;
  game.wayfaring.swordFlight = "none";
  const intent = { type: "nascentJourney" as const, action: { kind } };
  const route = storyRoute(game, intent)!;
  expect(route).toMatchObject({ mode, path: [from, to], months, error: "" });
  const [start, destination] = route.sites;
  expect(start).toMatchObject({ id: from });
  expect(destination).toMatchObject({ id: to });
  expect([start!.x, start!.y]).not.toEqual([destination!.x, destination!.y]);
  const scenery = travelScenery(route);
  expect(scenery.departure).not.toBe(scenery.destination);
  const next = dispatch(game, { ...intent, id: `view-${kind}-${from}` });
  expect(validState(next)).toBe(true);
  expect(storyArrived(next, game, route)).toBe(true);
  expect(next.month - game.month).toBe(months);
});

it("keeps launching the unmanned boat at the quay as a scene action", () => {
  const game = migrateSave(JSON.parse(checkpoint));
  expect(storyRoute(game, { type: "nascentJourney", action: { kind: "launchBoat" } })).toBeNull();
});

it("reuses the remaining months and the actual two-shore destination after resuming", () => {
  const game = migrateSave(JSON.parse(checkpoint));
  const j = game.nascentJourney;
  j.location = "ferry";
  j.travel = { to: "trialBank", total: 4, remaining: 1 };
  const intent = { type: "nascentJourney" as const, action: { kind: "continueTravel" as const } };
  const route = storyRoute(game, intent)!;
  expect(route).toMatchObject({ mode: "flight", path: ["ferry", "trialBank"], months: 1, startProgress: .75 });
  const next = dispatch(game, { ...intent, id: "resume-shore" });
  expect(storyArrived(next, game, route)).toBe(true);
  expect(next.month - game.month).toBe(1);
  expect(next.nascentJourney.travel).toBeNull();
});
