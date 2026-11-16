import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { expect, it } from "vitest";
import {
  travelScenery,
  travelSceneryPlaces,
} from "../src/wayfaring/travel-scenery";
import { travelPreviewCases } from "../tools/all-travel-cases";

it("预览覆盖每个活动旅行域、三种方式与不同地貌，所有实际图片存在", () => {
  const domains = [...new Set(travelPreviewCases.map((c) => c.domain))].sort();
  expect(domains).toEqual(
    Object.keys(travelSceneryPlaces)
      .filter((id) => id !== "pact")
      .sort(),
  );
  const terrains = new Set<string>();
  for (const route of travelPreviewCases) {
    for (const mode of ["walk", "flight", "sail"] as const) {
      for (const reverse of [false, true]) {
        const scenery = travelScenery({
          ...route,
          mode,
          ...(reverse
            ? {
                from: route.to,
                to: route.from,
                fromName: route.toName,
                toName: route.fromName,
              }
            : {}),
        });
        expect(scenery.mode).toBe(mode);
        for (const image of [
          scenery.departure,
          scenery.destination,
          scenery.panorama,
        ])
          expect(
            existsSync(resolve("public", image.slice(1))),
            `${route.domain}: ${image}`,
          ).toBe(true);
        terrains.add(scenery.terrain);
      }
    }
  }
  expect([...terrains].sort()).toEqual([
    "forest",
    "mountain",
    "river",
    "ruins",
    "sea",
    "settlement",
    "snow",
  ]);
});

it("内陆预览覆盖八个端点，差事往返保留中途药站而非误写为单程", () => {
  const inland = travelPreviewCases.filter((c) => c.domain === "inland");
  expect([...new Set(inland.flatMap((c) => [c.from, c.to]))].sort()).toEqual(
    Object.keys(travelSceneryPlaces.inland).sort(),
  );
  const service = travelPreviewCases.find((c) => c.domain === "service")!;
  expect(service).toMatchObject({
    from: "home",
    to: "return",
    viaName: "山口药站",
  });
  const scene = travelScenery(service);
  expect(scene.departure).toBe(scene.destination);
  expect(scene.cruise).toContain("山口药站");
});
