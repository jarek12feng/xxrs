import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { expect, it } from "vitest";
import {
  travelScenery,
  travelSceneryPlaces,
} from "../src/wayfaring/travel-scenery";
import { roadScenes } from "../src/road";
import { sites } from "../src/wayfaring/routes";

it("all registered chapter endpoints and inland destinations resolve to existing environment assets", () => {
  expect(Object.keys(travelSceneryPlaces.inland).sort()).toEqual(
    Object.keys(sites).sort(),
  );
  for (const [domain, places] of Object.entries(travelSceneryPlaces)) {
    for (const endpoint of Object.keys(places)) {
      for (const mode of ["walk", "flight", "sail"]) {
        const scenery = travelScenery({
          domain,
          from: endpoint,
          to: endpoint,
          mode,
        });
        expect(scenery.departure, `${domain}:${endpoint}`).toBe(
          places[endpoint]!.image,
        );
        expect(scenery.destination, `${domain}:${endpoint}`).toBe(
          domain === "mist" && endpoint === "home"
            ? "/scenes/mountain-market.jpg"
            : places[endpoint]!.image,
        );
        for (const url of [
          scenery.departure,
          scenery.destination,
          scenery.panorama,
        ]) {
          expect(existsSync(resolve("public", url.slice(1))), url).toBe(true);
          expect(url).not.toContain("/characters/");
        }
      }
    }
  }
});
it("same-named ferry/home/court endpoints remain isolated by their chapter", () => {
  const from = (domain: string, id: string) =>
    travelScenery({ domain, from: id, to: id, mode: "walk" }).departure;
  expect(
    new Set(["opening", "inland", "sea"].map((domain) => from(domain, "ferry")))
      .size,
  ).toBe(3);
  expect(from("qiNarrative", "home")).not.toBe(from("sea", "home"));
  expect(from("contest", "court")).not.toBe(from("conclave", "court"));
  expect(from("lizhao", "away")).toBe(from("sea", "ferry"));
  expect(from("lizhao", "harbor")).not.toBe(from("lizhao", "away"));
});
it("generic site adapters preserve actual location names on outward and return routes", () => {
  const spring = travelScenery({
    domain: "qi",
    from: "home",
    to: "site",
    toName: "药谷淬脉泉",
    mode: "walk",
  });
  const inner = travelScenery({
    domain: "qi",
    from: "site",
    to: "home",
    fromName: "青石遗府·凝元内府",
    mode: "walk",
  });
  expect(spring.destination).not.toBe(inner.departure);
  expect(inner.departure).toContain("qingshi-inner-platform");
  const night = travelScenery({
    domain: "social",
    from: "home",
    to: "site",
    toName: "灯下小院",
    mode: "walk",
  });
  const arena = travelScenery({
    domain: "social",
    from: "home",
    to: "site",
    toName: "试剑台阶",
    mode: "walk",
  });
  expect(night.destination).not.toBe(arena.destination);
  const duty = travelScenery({
    domain: "service",
    from: "home",
    to: "return",
    viaName: "青嶂旧阵",
    mode: "walk",
  });
  expect(duty.departure).toBe(duty.destination);
  expect(duty.terrain).toBe("ruins");
  expect(duty.cruise).toContain("青嶂旧阵");
  expect(duty.panorama).toBe("/scenes/mist-courier-station.jpg");
});
it("sailing stays at sea, flight retains the mountain panorama, and short trips do not become long waiting screens", () => {
  expect(
    travelScenery({
      domain: "sea",
      from: "ferry",
      to: "guild",
      mode: "sail",
      distance: 10000,
    }),
  ).toMatchObject({ mode: "sail", terrain: "sea" });
  expect(
    travelScenery({
      domain: "inland",
      from: "estate",
      to: "snow",
      mode: "flight",
    }),
  ).toMatchObject({
    mode: "flight",
    terrain: "snow",
    panorama: "/art/wayfaring/snow-panorama.webp",
  });
  const short = travelScenery({
    domain: "opening",
    from: "ferry",
    to: "apothecary",
    mode: "walk",
    distance: 15,
  });
  const long = travelScenery({
    domain: "inland",
    from: "home",
    to: "snow",
    mode: "land",
    distance: 10000,
    months: 20,
  });
  expect(short.duration).toBeLessThan(long.duration);
  expect(long.mode).toBe("walk");
  expect(long.duration).toBeLessThanOrEqual(9000);
  expect(
    travelScenery({
      domain: "unknown",
      from: "unknown",
      to: "unknown",
      mode: "walk",
    }).departure,
  ).toBe("/scenes/mist-path.jpg");
});

it("aligns chapter backgrounds with the actual owning scene rather than similarly named atlas cards", async () => {
  for (const id of [
    "home",
    "market",
    "camp",
    "pass",
    "beyond",
    "lookout",
  ] as const) {
    expect(
      travelScenery({ domain: "road", from: id, to: id, mode: "walk" })
        .destination,
    ).toBe(roadScenes[id].image);
  }
  expect(
    travelScenery({ domain: "golden", from: "path", to: "home", mode: "walk" })
      .destination,
  ).toBe("/scenes/moon-terrace.png");
  expect(
    travelScenery({ domain: "sea", from: "ferry", to: "home", mode: "sail" })
      .destination,
  ).toBe("/art/golden-core/cloud-survey-ledge-v1.webp");
  expect(travelScenery({ domain: "sea", from: "home", to: "ferry", mode: "sail" })).toMatchObject({
    departure: "/art/wayfaring/sea-panorama.webp",
    destination: "/art/outer-sea/ferry.webp",
    landing: { x: 24, y: 87 },
  });
  expect(
    travelScenery({
      domain: "qiNarrative",
      from: "cave",
      to: "home",
      mode: "walk",
    }).destination,
  ).toBe("/art/initiation/tingsong-admission-court.webp");
  expect(
    travelScenery({ domain: "qi", from: "site", to: "home", mode: "walk" })
      .destination,
  ).toBe("/scenes/mountain-market.jpg");
  expect(
    travelScenery({
      domain: "escort",
      from: "camp",
      to: "site",
      toName: "古阵寻踪",
      mode: "walk",
    }).destination,
  ).toBe("/scenes/mist-path.jpg");
});
it("completed ruins and companion visits use their live scene variants", () => {
  const visit = (gender: string, companionshipStage: string) =>
    travelScenery({
      domain: "companion",
      from: "home",
      to: "site",
      mode: "walk",
      context: { gender, companionshipStage },
    }).destination;
  expect(visit("male", "prepare")).toContain("survey-shelter");
  expect(visit("male", "done")).toContain("print-workshop");
  expect(visit("female", "done")).toContain("lamp-room");
  expect(
    travelScenery({
      domain: "sea",
      from: "ruins",
      to: "ferry",
      mode: "sail",
      context: { seaCleared: 1 },
    }).departure,
  ).toBe("/art/outer-sea/inner.webp");
});
it("flight landscapes vary by geography rather than displaying snow peaks on every route", () => {
  const view = (to: string) =>
    travelScenery({ domain: "inland", from: "home", to, mode: "flight" })
      .panorama;
  expect(
    new Set([view("estate"), view("snow"), view("frontier"), view("inn")]).size,
  ).toBe(4);
});

it("内陆落点沿用现场入口，返程从右侧入场，药庄避开水渠", () => {
  expect(travelScenery({domain:"inland",from:"home",to:"ferry",mode:"flight"}).landing).toEqual({x:16,y:88});
  expect(travelScenery({domain:"inland",from:"inn",to:"ferry",mode:"flight"}).landing).toEqual({x:82,y:88});
  expect(travelScenery({domain:"inland",from:"inn",to:"estate",mode:"flight"}).landing).toEqual({x:18,y:86});
});


it("寻信从落笔的旅亭起行，取灯后从茶摊重返营地", () => {
  const trip = { domain: "mist", from: "home", to: "camp", mode: "walk" };
  expect(travelScenery(trip).departure).toBe(roadScenes.lookout.image);
  expect(travelScenery(trip).destination).toBe("/art/scene2d/mist-fork-camp-v1.webp");
  expect(travelScenery({ ...trip, fromName: "坊市茶摊" }).departure).toBe("/scenes/mountain-market.jpg");
});

it("remembers the stone bridge on foot from home to Wuming Ferry", () => {
  const route = { domain: "inland", from: "home", to: "ferry", mode: "walk" };
  const passages = (["strength", "insight", "supplies", "none"] as const).map(ferryMeeting =>
    travelScenery({ ...route, context: { ferryMeeting } }),
  );
  expect(new Set(passages.map(scene => scene.verse)).size).toBe(4);
  expect(existsSync(resolve("public", passages[0].panorama.slice(1)))).toBe(true);
  expect(travelScenery({ ...route, mode: "flight" }).panorama).not.toBe(passages[0].panorama);
  expect(travelScenery({ ...route, from: "ferry", to: "home" }).panorama).not.toBe(passages[0].panorama);
});

it("渡后药路保留离渡选择，步行和御剑各用沿河视角", () => {
  const trip = { domain: "inland", from: "ferry", to: "inn" };
  for (const mode of ["land", "flight"]) {
    const views = (["escort", "break", "open", "none"] as const).map(ferryOutcome =>
      travelScenery({ ...trip, mode, context: { ferryOutcome } }));
    expect(views.map(view => view.leavingFerry)).toEqual(["escort", "break", "open", "none"]);
    expect(views.map(view => view.verse)).toEqual([
      expect.stringContaining("药筐"), expect.stringContaining("铜线"),
      expect.stringContaining("公示"), expect.stringContaining("渡工收回"),
    ]);
    expect(views.every(view => view.pavilionRoute && view.terrain === "river")).toBe(true);
    expect(views[0].panorama).toContain(mode === "land" ? "wuming-riverbank" : "river-panorama");
  }
});

it("听雨亭的三条路有各自的步行、御剑风景，返程不会重播出亭情景", () => {
  const all = ["estate", "snow", "frontier"].flatMap(to =>
    ["land", "flight"].map(mode => travelScenery({ domain: "inland", from: "inn", to, mode })));
  expect(new Set(all.map(view => view.panorama)).size).toBe(6);
  expect(new Set(all.map(view => view.verse)).size).toBe(6);
  for (const view of all) {
    expect(view.scenicWalk).toBe(true);
    expect(existsSync(resolve("public", view.panorama.slice(1)))).toBe(true);
  }
  expect(travelScenery({ domain: "inland", from: "estate", to: "inn", mode: "land" }).pavilionRoute).toBeUndefined();
});

it("两种引荐共抵云外石台，初航循潮靠上古渡木桩", () => {
  const wall = { domain: "golden", from: "home", to: "wall", mode: "flight" };
  const cross = (goldenDirection: "sect" | "independent") => travelScenery({ ...wall, context: { goldenDirection } });
  expect(cross("sect").verse).toContain("旧册");
  expect(cross("independent").verse).toContain("引荐人");
  expect(cross("sect").destination).toBe(travelSceneryPlaces.sea.wall!.image);
  expect(cross("independent").arrivalNote).toContain("石台");
  const sail = (from: string, to: string) => travelScenery({ domain: "sea", from, to, mode: "sail" });
  expect(sail("home", "ferry").cruise).toBe("云壁外海");
  expect(sail("home", "ferry").arrivalNote).toContain("缆绳");
  expect(sail("ferry", "home")).toMatchObject({ sound: "coast", disembark: expect.any(Object) });
});

it("商盟船往返在会馆外栈解缆靠岸，沿用海路声场", () => {
  const go = travelScenery({ domain: "sea", from: "ferry", to: "guild", mode: "sail" });
  const back = travelScenery({ domain: "sea", from: "guild", to: "ferry", mode: "sail" });
  expect(go).toMatchObject({
    destination: "/art/auction/golden-guild-quay.webp", sound: "coast",
    disembark: { x: 65, y: 60 }, landing: { x: 37, y: 71 },
  });
  expect(existsSync(resolve("public", go.destination.slice(1)))).toBe(true);
  expect(back).toMatchObject({ departure: go.destination, destination: go.departure, sound: "coast" });
  expect(back.boatDeparture).toBeDefined();
});
