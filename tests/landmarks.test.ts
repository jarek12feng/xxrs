import { createCultivator as createGame } from "../tools/cultivator-fixture";
import { expect, it } from "vitest";
import { dispatch } from "../src/core";
import { currentLandmark, routeNodes, presences } from "../src/landmarks";
import { sceneMusic } from "../src/local-music";
import { mistCheckpoint } from "../tools/mist-checkpoint";
it("keeps map reading pure and only offers the existing investigated route", () => {
  const s = createGame("旅人", "wood", 42),
    snapshot = JSON.stringify(s);
  expect(currentLandmark(s).title).toBe("听松渡口");
  expect(
    routeNodes(s).find((n) => n.key === "apothecary")?.intent,
  ).toBeUndefined();
  expect(JSON.stringify(s)).toBe(snapshot);
  const found = dispatch(s, {
    id: "clue",
    type: "adventure",
    action: "inspect",
  });
  const node = routeNodes(found).find((n) => n.key === "apothecary")!;
  expect(node.intent).toEqual({ type: "adventure", action: "depart" });
  const arrived = dispatch(found, { ...node.intent!, id: "travel" });
  expect(currentLandmark(arrived).title).toBe("山门药庐");
  expect(arrived.month).toBe(found.month);
  expect(arrived.seed).toBe(found.seed);
  expect(sceneMusic(currentLandmark(found).title)).toBe("mystery");
  expect(sceneMusic(currentLandmark(arrived).title)).toBe("home");
  expect(presences[currentLandmark(arrived).title].detail).toContain("瓷碗");
});
it("does not bypass forest choices, permit travel after death or invent visits", () => {
  const s = createGame("旅人", "wood", 42);
  s.adventure.step = "forest";
  expect(routeNodes(s).find((n) => n.key === "shrine")?.intent).toBeUndefined();
  s.status = "dead";
  expect(routeNodes(s).every((n) => !n.intent)).toBe(true);
});

it("keeps the same physical map across chapters and reuses locations for return scenes", () => {
  const first = createGame("地图", "wood", 42),
    later = mistCheckpoint();
  const before = structuredClone(first);
  const layout = (s: typeof first) =>
    routeNodes(s).map(({ key, label, x, y }) => ({ key, label, x, y }));
  expect(layout(later)).toEqual(expect.arrayContaining(layout(first)));
  expect(
    routeNodes(first).find((n) => n.key === "gate")?.intent,
  ).toBeUndefined();
  expect(routeNodes(first).filter((n) => n.visited)).toHaveLength(0);
  expect(first).toEqual(before);
});
