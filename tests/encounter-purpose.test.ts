import { expect, it } from "vitest";
import { guardianFor } from "../src/combat/guardians";
import { opponents, openingLine, type Enemy } from "../src/second-volume/opponents";
import { duelOpening } from "../src/high-realms/duel-opening";

it("筑基每种对手都有入场动作，同一人来讨火和争席各有来由", () => {
  for (const key of Object.keys(opponents) as Enemy[]) {
    const entry = guardianFor(opponents[key].name)?.arrival ?? openingLine(key, "bout");
    expect(entry, key).toBeTruthy();
  }
  expect(openingLine("guard", "reclaimFire")).toContain("火种");
  expect(openingLine("guard", "bout")).not.toContain("火种");
  expect(openingLine("he", "steal")).toContain("叶照");
  expect(openingLine("he", "defend")).not.toContain("叶照");
  expect(openingLine("final", "spar")).toContain("续好");
  expect(openingLine("final", "bout")).not.toContain("续好");
});

it("旧敌与合作者随地点换目的，已故者留下的阵势不会开口说话", () => {
  expect(duelOpening("blood", "俞枭", 0)).toContain("桑月");
  expect(duelOpening("contest", "倒潮遗阵", 0)).not.toContain("“");
  expect(duelOpening("champion", "回潮掌印", 0)).not.toContain("顾沧遥");
  expect(duelOpening("dew", "苏婉宁", 0)).toContain("莲露");
  expect(duelOpening("dew", "吞毒炉蟾", 0)).toBe(guardianFor("吞毒炉蟾")!.arrival);
  expect(duelOpening("raceMap", "苏婉宁", 0)).toContain("原图");
  expect(duelOpening("marrow", "阮芷", 0)).toContain("北台旧剑");
  expect(duelOpening("marrow", "纪闻霜", 0)).toContain("雷网");
  expect(duelOpening("marrow", "秦照晚", 0)).toContain("听雪");
  expect(duelOpening("threshold", "青衣人", 0)).toContain("归乡锚");
});
