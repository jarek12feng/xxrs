import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { dispatch, migrateSave, validState } from "../src/core";
import { routeNodes } from "../src/landmarks";
import { SAVE_VERSION } from "../src/save-version";
import { freshNascentJourney } from "../src/nascent-journey/state";
import { storyChapter } from "../src/scene2d/story-routing";

const original = JSON.parse(readFileSync("docs/nascent-after-20261116/normal-save-month3533.json", "utf8"));

describe("normal first-crossing save opens the returning-ship chapter", () => {
  it("preserves its original resources, realm accomplishments and declined office", () => {
    const s = migrateSave(original);
    expect(validState(s)).toBe(true);
    expect(s.version).toBe(SAVE_VERSION);
    expect(s.nascentJourney).toEqual(freshNascentJourney());
    expect(s.nascentSoul).toEqual(original.nascentSoul);
    expect([s.age, s.stones, s.outerSea.cultivation]).toEqual([3725, 10449, 1200]);
    expect(storyChapter(s, "")).toBe("nascentJourney");
    expect(original).not.toHaveProperty("nascentJourney");
  });

  it("holds the active site across reload and keeps other journeys from advancing time", () => {
    const s = migrateSave(original);
    const boat = dispatch(s, {type:"nascentJourney", action:{kind:"visitFerry"}, id:"see-returned-ship"});
    expect(boat.nascentJourney.location).toBe("ferry");
    const loaded = migrateSave(JSON.parse(JSON.stringify(boat)));
    expect(loaded).toEqual(boat);
    expect(storyChapter(loaded, "sea")).toBe("nascentJourney");
    expect(routeNodes(loaded).filter(n => n.current).map(n => n.key)).toEqual(["returned-ship"]);
    expect(routeNodes(loaded).some(n => n.key === "cloud-forge")).toBe(false);
    const bearings = dispatch(loaded,{type:"nascentJourney",action:{kind:"rubNames"},id:"rub-names"});
    const route = routeNodes(bearings).find(n => n.key === "cloud-forge")!;
    expect(route.intent).toMatchObject({type:"nascentJourney",action:{kind:"flyFurnace"}});
    const furnace = dispatch(bearings,{...route.intent!,id:"map-to-forge"});
    expect(routeNodes(furnace).filter(n => n.current).map(n => n.key)).toEqual(["cloud-forge"]);
    expect(dispatch(loaded,{type:"advance",activity:"work",months:1,id:"off-site-work"})).toBe(loaded);
    expect(dispatch(loaded,{type:"nascentJourney",action:{kind:"visitFerry"},id:"see-returned-ship"})).toBe(loaded);
  });

  it("rejects corrupt current saves instead of replacing lost progress", () => {
    const s = migrateSave(original);
    const broken = {...s, nascentJourney:{...s.nascentJourney, location:"nowhere"}};
    expect(validState(broken)).toBe(false);
    expect(() => migrateSave(broken)).toThrow();
  });
});

describe("the normal middle-stage voyage continues in v72", () => {
  const middle = JSON.parse(readFileSync("docs/nascent-journey-20261120/normal-month3853.json", "utf8"));

  it("retains the actual furnace decision and does not infer later exploration", () => {
    expect(middle.version).toBe(71);
    const s = migrateSave(middle);
    expect(s.nascentJourney).toMatchObject(middle.nascentJourney);
    expect(s.nascentJourney.voyage).toMatchObject({ launched: false, returned: false, lamp: "none" });
    expect(s.nascentJourney.valley.outcome).toBe("none");
    expect(s.nascentJourney.steles.recalled).toBe(false);
    expect([s.month, s.age, s.stones, s.nascentJourney.growth.cultivation]).toEqual([3853, 4045, 10449, 600]);
    const atFerry = dispatch(s, { type:"nascentJourney", action:{ kind:"visitFerry" }, id:"quay" });
    const map = routeNodes(atFerry);
    expect(map.find(n => n.key === "nascent-valley")?.intent).toMatchObject({action:{kind:"flyValley"}});
    expect(map.find(n => n.key === "nascent-steles")?.intent).toMatchObject({action:{kind:"flySteles"}});
    expect(map.find(n => n.key === "trial-bank")).toBeUndefined();
  });

  it("rejects invalid v71 progress without assigning proof or overwriting the original", () => {
    const forged = structuredClone(middle);
    forged.nascentJourney.furnace.recalled = false;
    expect(() => migrateSave(forged)).toThrow();
    forged.nascentJourney.furnace.recalled = true;
    forged.nascentJourney.voyage = { returned:true };
    expect(() => migrateSave(forged)).toThrow();
    expect(forged.version).toBe(71);
  });
});

it("reads Wenlan's first v72 valley shape without inventing progress or accepting half-written facts", () => {
  const source = JSON.parse(readFileSync("docs/golden-seals-20261120/nascent.json", "utf8"));
  const restored = migrateSave(source);
  expect(validState(restored)).toBe(true);
  expect(restored.nascentJourney.valley).toEqual({ ...source.nascentJourney.valley, rill: false, startled: false });
  expect(source.nascentJourney.valley).not.toHaveProperty("rill");
  expect(restored.nascentSoul).toEqual(source.nascentSoul);
  source.nascentJourney.valley.rill = true;
  expect(() => migrateSave(source)).toThrow();
});

describe("the 4058-month life reaches the sealed gate without invented works", () => {
  const original = JSON.parse(readFileSync("docs/nascent-voyage-20261120/normal-late.json", "utf8"));

  it("preserves both banks, the attested furnace and original account", () => {
    const s = migrateSave(original);
    expect(s.nascentJourney).toMatchObject(original.nascentJourney);
    expect(s.nascentJourney.gate.solved).toBe(false);
    expect(s.nascentJourney.works).toMatchObject({plan:"none", complete:false, paid:false});
    expect([s.version,s.month,s.stones,s.age,s.nascentJourney.growth.cultivation]).toEqual([SAVE_VERSION,4058,10449,4250,1200]);
    expect(original.nascentJourney).not.toHaveProperty("works");
    expect(migrateSave(s)).toEqual(s);
  });

  it("does not accept later facts dressed as a v72 life", () => {
    const fake = structuredClone(original);
    fake.nascentJourney.growth.cultivation = 1800;
    expect(() => migrateSave(fake)).toThrow();
    fake.nascentJourney.growth.cultivation = 1200;
    fake.nascentJourney.gate = {solved:true};
    expect(() => migrateSave(fake)).toThrow();
  });
});

describe("the 4405-month lamp survey migrates with its first invoice settled", () => {
  const source = JSON.parse(readFileSync("docs/nascent-half-gate-20261120/normal-unity-4405.json","utf8"));
  it("carries the readings, first works and balance without inferring a revision", () => {
    const s = migrateSave(source);
    expect([s.month,s.stones]).toEqual([4405,10449]);
    expect(s.nascentJourney).toMatchObject(source.nascentJourney);
    expect(s.nascentJourney.fullWorks).toEqual(freshNascentJourney().fullWorks);
    expect(s.nascentJourney.pilgrimage).toEqual(freshNascentJourney().pilgrimage);
    expect(migrateSave(s)).toEqual(s);
  });
  it("refuses future project facts disguised as v73 data", () => {
    for (const extra of [{location:"estate"}, {fullWorks:{}}, {pilgrimage:{}}, {growth:{...source.nascentJourney.growth,cultivation:2400}}]) {
      expect(() => migrateSave({...source,nascentJourney:{...source.nascentJourney,...extra}})).toThrow();
    }
    expect(source.version).toBe(73);
  });
});
