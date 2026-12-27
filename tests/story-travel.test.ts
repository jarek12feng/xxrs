import { createCultivator as createGame } from "../tools/cultivator-fixture";
import { expect, it } from "vitest";
import { dispatch, migrateSave } from "../src/core";
import { storyRoute, storyLocation } from "../src/wayfaring/story-routes";
import { foundationApproachPoint, foundationArrivalPoint } from "../src/foundation-journey/scene-approach";
import { outerSeaCheckpoint } from "../tools/outer-sea-checkpoint";
import { conclaveCheckpoint } from "../tools/conclave-checkpoint";
import { seaQuote } from "../src/outer-sea/rules";
import { conclaveQuote } from "../src/conclave/rules";
import { goldenQuote } from "../src/golden-core/rules";
import { condensationCheckpoint } from "../tools/golden-core-checkpoint";
import oldCloudGate from "../docs/zhaoxuan-crossing-20261120/golden-core.json";

it("cloud wall choices quote distinct travel modes but award the first survey only once", () => {
  const gate = migrateSave(oldCloudGate);
  const steps = { type: "goldenCore", action: { kind: "farShoreBySteps" } } as const;
  const flight = { type: "goldenCore", action: { kind: "farShore" } } as const;
  expect(storyRoute(gate, steps)?.error).toContain("问明外海");
  expect(dispatch(gate, { ...steps, id: "premature-steps" })).toBe(gate);
  const ready = dispatch(gate, { id: "ask-outer-sea", type: "goldenStory", action: { kind: "direction", choice: "independent" } });
  expect(storyRoute(ready, flight)).toMatchObject({ mode: "flight", months: 1, stones: 0, path: ["home", "wall"], error: "" });
  expect(storyRoute(ready, steps)).toMatchObject({ mode: "walk", months: 1, stones: 0, path: ["home", "wall"], error: "" });
  const crossed = dispatch(ready, { ...steps, id: "actual-steps" });
  expect(crossed.goldenCore).toMatchObject({ farShore: true, cloudSteps: true });
  expect(crossed.month).toBe(ready.month + 1);
  expect(crossed.stones).toBe(ready.stones + 240);
  expect(crossed.seed).toBe(ready.seed);
  expect(dispatch(crossed, { ...flight, id: "repeat-first-crossing" })).toBe(crossed);
  const flown = dispatch(ready, { ...flight, id: "ordinary-crossing" });
  expect(flown.goldenCore).toMatchObject({ farShore: true });
  expect(flown.goldenCore.cloudSteps).toBeUndefined();
  expect(flown.month).toBe(crossed.month);
  expect(flown.stones).toBe(crossed.stones);
});
it("nearby routes name distinct sites, never charge a month or grant observation progress", () => {
  let s = createGame("寻路", "wood");
  s = dispatch(s, { id: "inspect", type: "adventure", action: "inspect" });
  for (const action of ["depart", "depart", "trail", "retreat"] as const) {
    const before = structuredClone(s),
      intent = { type: "adventure" as const, action },
      p = storyRoute(s, intent)!;
    expect(p.months).toBe(0);
    expect(p.distance).toBeGreaterThan(0);
    expect(p.error).toBe("");
    expect(s).toEqual(before);
    const n = dispatch(s, { ...intent, id: "step-" + s.seen.length });
    expect(storyLocation(n, p.domain)).toBe(p.to);
    expect(n.month).toBe(s.month);
    s = n;
  }
});
it("sea and conclave map quotes use the actual domain costs and hide unrevealed meeting places", () => {
  const sea = outerSeaCheckpoint(),
    intent = { type: "outerSea" as const, action: { kind: "sail" as const } };
  const p = storyRoute(sea, intent)!;
  expect(p).toMatchObject(seaQuote(sea, intent.action));
  expect(p.mode).toBe("sail");
  expect(p.distance).toBe(54000);
  expect(p.path).toEqual(["home", "ferry"]);
  expect(p.sites.find(site => site.id === "home")?.name).toBe("云外石台");
  expect(p.sites.some(site => site.id === "wall")).toBe(false);
  expect(p.sites.some((s) => s.id === "court")).toBe(false);
  const meeting = conclaveCheckpoint(),
    visit = { type: "conclave" as const, action: { kind: "visit" as const } };
  expect(storyRoute(meeting, visit)).toMatchObject(
    conclaveQuote(meeting, visit.action),
  );
  expect(
    storyRoute(meeting, {
      type: "conclave",
      action: { kind: "training", style: "ward" },
    }),
  ).toBeNull();
});
it("plays both directions of the exposed reef road as walking travel", () => {
  let s = outerSeaCheckpoint();
  Object.assign(s.outerSea, { location: "ferry", met: true, pact: "share", prepared: true });
  for (const [kind, from, to, months] of [
    ["enter", "ferry", "ruins", 2],
    ["return", "ruins", "ferry", 1],
  ] as const) {
    const intent = { type: "outerSea" as const, action: { kind } };
    expect(storyRoute(s, intent)).toMatchObject({ mode: "walk", path: [from, to], months, error: "" });
    const next = dispatch(s, { ...intent, id: `reef-road-${kind}` });
    expect(next.outerSea.location).toBe(to);
    expect(next.month - s.month).toBe(months);
    s = next;
  }
});
it("arrival feet reflect the safe destination entrance without changing rule coordinates", () => {
  expect(foundationArrivalPoint("ferry", "home")).toEqual({ x: 82, y: 88 });
  expect(foundationArrivalPoint("home", "ferry")).toEqual({ x: 16, y: 88 });
  const snow = foundationArrivalPoint("home", "snow");
  expect(snow).toEqual({ x: 19, y: 88 });
  expect(foundationApproachPoint("snow", "snow-jiheng")).toEqual(snow);
  expect(foundationArrivalPoint("estate", "snow")).toEqual({ x: 82, y: 88 });
  expect(foundationArrivalPoint("snow", "estate")).toEqual({ x: 18, y: 86 });
});

it("first golden flight includes both cloud-wall endpoints despite unrelated coast nodes", () => {
  const s = outerSeaCheckpoint();
  s.goldenCore.farShore = false;
  s.outerSea.location = 'home';
  const intent = {type:'goldenCore' as const, action:{kind:'farShore' as const}};
  const route = storyRoute(s,intent)!;
  expect(route).toMatchObject({from:'home',to:'wall',months:1,mode:'flight',error:''});
  expect(route.sites.map(site=>site.id)).toEqual(['home','wall']);
  expect(route.sites.find(site => site.id === "wall")?.name).toBe("云外石台");
  const next = dispatch(s,{...intent,id:'first-cloud-wall'});
  expect(next.goldenCore.farShore).toBe(true);
  expect(next.month).toBe(s.month+1);
});

it("凝露药圃独行按已掌握的御剑显示往返，旧报价保持一致", () => {
  const s = condensationCheckpoint();
  s.wayfaring.swordFlight = "learned";
  s.goldenCore.expedition = "prepared";
  const outbound = { kind: "route", route: "alone" } as const;
  expect(storyRoute(s, { type: "goldenCore", action: outbound })).toMatchObject({
    ...goldenQuote(s, outbound), mode: "flight",
  });
  const atGarden = dispatch(s, { type: "goldenCore", action: outbound, id: "garden-flight" });
  const back = { kind: "withdraw" } as const;
  expect(storyRoute(atGarden, { type: "goldenCore", action: back })).toMatchObject({
    ...goldenQuote(atGarden, back), mode: "flight",
  });
});

it("归潮第一程按玩家选的主流或石道表现，深殿沿已探明石道", () => {
  const s = conclaveCheckpoint();
  s.conclave.location = "court";
  s.conclave.supplies = true;
  const intent = { type: "conclave", action: { kind: "enter" } } as const;
  s.conclave.route = "current";
  expect(storyRoute(s, intent)).toMatchObject({ mode: "sail", months: 2 });
  s.conclave.route = "shelter";
  expect(storyRoute(s, intent)).toMatchObject({ mode: "walk", months: 6 });
  s.conclave.route = "current";
  s.conclave.depth = 1;
  expect(storyRoute(s, intent)).toMatchObject({ mode: "walk", months: 2 });
});
