import { expect, it } from "vitest";
import type { State } from "../src/world";
import { encounter, subjects, visibleBeat } from "../src/second-volume/visions/encounter";
import { opponents } from "../src/second-volume/opponents";

function scene(source: string, turn = 0, roll = 0) {
  return { realm: 3, high: { scene: source, duel: { source, turn, roll, enemy: 42, maxEnemy: 84 } } } as State;
}

it("阵法分类不重复，也不截走六印、三雷、具名人物和妖兽", () => {
  const names = Object.values(subjects).flat();
  expect(new Set(names).size).toBe(names.length);
  for (const foe of Object.values(opponents)) {
    const mapped = encounter({} as State, foe.name, "");
    if (foe.kind === "array" && !["木鹿禁","长风归流"].includes(foe.name))
      expect(mapped?.kind).toBe("foundation");
    else expect(mapped).toBeUndefined();
  }
  for (const name of ["六印阵", "劫雷", "苏婉宁", "秦照晚", "沉钟阵"])
    expect(encounter(scene("storm2"), name, "")).toBeUndefined();
});

it("先见引雷柱，双岸与雷井不串入三雷，婉宁在场保留本人的立绘", () => {
  const before = (key: string) => ({high: {scene:key}} as State);
  expect(encounter(before("test"), "", "tribulation-platform-v1")?.name).toBe("试雷阵");
  expect(encounter(before("twoPlaces"), "劫雷", "thunder-cleft")?.name).toBe("双岸雷潮");
  expect(encounter(before("storm1"), "劫雷", "tribulation-platform-v1")).toBeUndefined();
  expect(encounter(before("rescue"), "苏婉宁", "infant-mirror")).toBeUndefined();
  expect(encounter(before("rescue"), "", "infant-mirror")?.name).toBe("照神阵");
  expect(visibleBeat(before("mark")).phase).toBe("idle");
});

it("天关按公开先兆、正招、余劲变化，同景接应不借用本关征兆，画面不读取暗招", () => {
  for (const key of ["split","protect","mark","testSky"]) {
    expect([0,1,2].map(turn => visibleBeat(scene(key,turn)).phase)).toEqual(["lead","impact","wave"]);
    expect(visibleBeat(scene(key,1,17))).toEqual(visibleBeat(scene(key,1,892)));
  }
  expect([0,1,2].map(turn => visibleBeat(scene("test",turn)).phase)).toEqual(["lead","impact","open"]);
  expect(visibleBeat(scene("extend"))).toMatchObject({phase:"open", remaining:.5});
  expect([0,1,2,3,4,5,6].map(turn => visibleBeat(scene("domain",turn)).reversed))
    .toEqual([false,false,false,true,true,true,false]);
  expect(visibleBeat({second:{duel:{foe:"pulse",source:"else",turn:1}}} as unknown as State).phase).toBe("impact");
});
