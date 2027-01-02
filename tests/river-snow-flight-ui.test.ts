// @vitest-environment happy-dom

import { afterEach, it, expect, vi } from "vitest";
import { flightFrame, hasRiverSnowFlight } from "../src/wayfaring/flight-scene";

let cleanup = () => {};
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});
it("只匹配河谷雪线御剑往返，四阶段抵达时落稳且不残留云幕", () => {
  expect(hasRiverSnowFlight("estate", "snow", "flight")).toBe(true);
  expect(hasRiverSnowFlight("snow", "estate", "flight")).toBe(true);
  expect(hasRiverSnowFlight("estate", "snow", "land")).toBe(false);
  expect(hasRiverSnowFlight("home", "snow", "flight")).toBe(false);
  expect([0, 0.3, 0.7, 0.9, 1].map((p) => flightFrame(p).phase)).toEqual([
    "takeoff",
    "cruise",
    "approach",
    "landing",
    "arrived",
  ]);
  expect(flightFrame(1)).toMatchObject({
    destination: 1,
    departure: 0,
    landed: 1,
    y: 78,
  });
});

it("三境飞行素材保持对应衣装，非专用人物不借用男主素材", async () => {
  const { heroFlightAppearance } = await import("../src/presentation/art");
  expect(
    ["hero-male", "hero-male-golden", "hero-male-nascent"].map(
      (id) =>
        heroFlightAppearance(id as Parameters<typeof heroFlightAppearance>[0])
          .kind,
    ),
  ).toEqual(["foundation", "golden", "nascent"]);
  expect(heroFlightAppearance("hero-female").dedicated).toBe(false);
});

it("收势提前渐变，落地位置精确对齐现场且最后一帧不跳跃", () => {
  const foot = {x:24,y:88};
  expect(flightFrame(.60, foot).x - flightFrame(.25, foot).x).toBeGreaterThan(10);
  expect(flightFrame(.41, foot).y).toBeLessThan(flightFrame(.25, foot).y);
  expect(flightFrame(.94, foot).landed).toBeGreaterThan(.5);
  expect(flightFrame(.94, foot).landed).toBeLessThan(1);
  expect(flightFrame(1, foot)).toMatchObject({...foot,landed:1,grounded:1});
  expect(Math.abs(flightFrame(.999, foot).x-foot.x)).toBeLessThan(.01);
  expect(Math.abs(flightFrame(.999, foot).y-foot.y)).toBeLessThan(.01);
});
