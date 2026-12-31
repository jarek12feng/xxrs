import { expect, it } from "vitest";
import { battleSign } from "../src/puzzles/battle-sign";
import type { State } from "../src/world";

it.each([
  ["spring", "snake", 2], ["sluice", "duan", 1],
  ["well", "well", 2], ["pool", "moon", 2], ["shell", "crab", 2],
] as const)("%s 阵势从交手起算，反噬只在首合", (site, foe, duration) => {
  const at = (result: string, turn: number, opponent: string = foe) => {
    const d = { foe: opponent, source: opponent, turn };
    return battleSign({
      qiJourney: { volume: { scene: "duel", ...d, shallows: { [site]: { result } } } },
      second: site === "pool" || site === "well" ? { duel: d } : undefined,
      high: site === "shell" ? { duel: d } : undefined,
    } as unknown as State);
  };
  expect(at("trying", 0)).toBeUndefined();
  expect(at("won", 0, "yan")).toBeUndefined();
  expect(at("won", 0)).toMatchObject({ kind: site, left: duration });
  expect(at("won", duration - 1)?.left).toBe(1);
  expect(at("won", duration)).toBeUndefined();
  expect(at("lost", 0)?.kind).toBe("backlash");
  expect(at("lost", 1)).toBeUndefined();
});

it("天门认本关的遗物，余力不冒充首两合的反击", () => {
  const at = (source: string, turn: number, ...marks: string[]) =>
    battleSign({ qiJourney: {}, journey: { main: "blade" }, high: {
      marks, duel: { source, turn },
    } } as unknown as State);
  expect(at("split", 0, "sky-headwater")).toBeUndefined();
  expect(at("split", 0, "sky-skyWall")?.left).toBe(2);
  expect(at("split", 2, "sky-skyWall")?.name).toBe("界骨卸震");
  expect(at("mark", 2, "sky-starSea")).toBeUndefined();
  expect(at("protect", 0, "sky-headwater")?.name).toBe("源水续脉");
  const pair = ["sky-skyWall", "sky-thunderWell"];
  expect(at("protect", 0, ...pair)?.name).toBe("守势可卸雷");
  expect(at("protect", 1, ...pair, "rushSky")?.name).toBe("界骨引雷反击");
  expect(at("protect", 2, ...pair, "rushSky")).toMatchObject({ name: "震雷护婴", left: 1, thunder: true });
  expect(at("protect", 3, ...pair, "rushSky")?.name).toBe("守势可卸雷");
  expect(at("split", 0, ...pair, "rushSky")).toMatchObject({name:"界骨蓄雷", thunder:true});
  expect(at("split", 2, ...pair, "rushSky")?.name).toBe("奔雷裂界");
  expect(at("mark", 0, ...pair)).toBeUndefined();
  expect(at("mark", 0, ...pair, "rushSky")).toMatchObject({ name: "余雷护体", kind: "thunder", left: 2 });
  expect(at("mark", 1, ...pair, "rushSky", "sky-starSea")?.name).toBe("倒星照影");
  expect(at("mark", 2, ...pair, "rushSky")?.name).toBe("落雷定星");
  expect(at("mark", 3, ...pair, "rushSky")).toBeUndefined();
});
