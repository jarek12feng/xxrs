import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { shrines } from "../src/ascendant-trial/duel";
import { cloudPath } from "../src/conclave/cloud-paths";
import { secretAt, skySites } from "../src/nascent-journey/sky-road";
import { sites } from "../src/progression/hidden-site-content";
import { qiSites } from "../src/qi-journey/content";
import { grounds } from "../src/retreat-rift/encounter";
import { lizhaoLandscapes, qiPassage, qiTrialLandscapes, returningTideHall } from "../src/presentation/realm-landscapes";
import { travelScenery } from "../src/wayfaring/travel-scenery";

it("秘境、探幽与异象各用独立底图，也排除只改名的同图", () => {
  const art = (name: string) => "/art/" + name + ".webp";
  const plates = [
    ...skySites.map(key => art(secretAt(key).art)),
    ...Object.values(sites).map(site => art(site.art)),
    ...Object.values(grounds).map(ground => art(ground.art)),
    ...Object.values(shrines).map(shrine => art(shrine.scene)),
    ...Object.values(qiTrialLandscapes),
    ...qiSites.flatMap((site, i) => [qiPassage(i, 1, site.image), qiPassage(i, 3, site.image)]),
    returningTideHall(0), returningTideHall(1), lizhaoLandscapes.outer, lizhaoLandscapes.inner,
    art("outer-sea/ruins"), art("outer-sea/inner"), art("secret-pact/zhaoxuan-chamber"),
    art("secret-realms/ambush"), art("secret-realms/ink-vault"), art("secret-realms/old-armory"), art("secret-realms/marrow"),
  ];
  const traces = new Map<string, string>();
  for (let seed = 1; seed <= 64; seed++) {
    for (const steps of [[], ["insight"], ["core"]] as const) {
      const trace = cloudPath(seed, [...steps])!;
      if (trace.art.startsWith("secret-realms/")) traces.set(trace.name, art(trace.art));
    }
  }
  expect(traces.size).toBe(6);
  plates.push(...traces.values());
  const loaded = new Map<string, Buffer>();
  for (const path of plates) {
    const bytes = readFileSync("public" + path);
    expect(bytes.toString("ascii", 8, 12), path).toBe("WEBP");
    for (const [other, previous] of loaded) {
      expect(bytes.equals(previous), path + " 与 " + other).toBe(false);
    }
    loaded.set(path, bytes);
  }
});

it("进入归潮与离照时，行旅落点跟随进度，取法后仍在深殿", () => {
  for (const depth of [0, 1, 2]) {
    const arrival = travelScenery({ domain: "conclave", from: "court", to: "vault",
      mode: "sail", context: { conclaveDepth: depth } });
    expect(arrival.destination).toBe(returningTideHall(depth));
  }
  expect(returningTideHall(2)).toBe(returningTideHall(1));
  const path = travelScenery({ domain: "lizhao", from: "outer", to: "inner", mode: "walk" });
  expect(path.departure).toBe(lizhaoLandscapes.outer);
  expect(path.destination).toBe(lizhaoLandscapes.inner);
});
