import { existsSync } from "node:fs";
import { expect, it } from "vitest";
import { guardianFor } from "../src/combat/guardians";
import { readSigns } from "../src/combat/signs";
import { secretBeat } from "../src/combat/secret-trial";
import { moves } from "../src/combat/types";
import { rivals } from "../src/first-volume/encounters";
import { opponents } from "../src/second-volume/opponents";
import { encounter } from "../src/second-volume/visions/encounter";
import type { State } from "../src/world";

const roster = [
  [opponents.west.name, "蚀阵木魈", "root"],
  [opponents.cliff.name, "守匣剑魄", "blade"],
  [opponents.well.name, "人面渊魈", "echo"],
  [opponents.trial.name, "守简使", "scroll"],
  [opponents.frontier.name, "踏罡彪", "wind"],
  [opponents.fire.name, "吞毒炉蟾", "furnace"],
  [opponents.gateflow.name, "执锚鼍将", "sluice"],
  [opponents.wood.name, "护根木鹿", "orchid-stag"],
  ["窃阵傀儡", "窃阵云鹤", "star-crane"],
  ["镇潮铜蟹", "镇潮铜蟹", "tide-crab"],
  ["内府守枢鳞蛟", "内府守枢鳞蛟", "pearl-dragon"],
  ["七火阵", "抱珠蜃母", "pearl"],
  ["照神阵", "鸦面铁判", "hand"],
  ["沉钟阵", "三应铜钟", "bell"],
  ["回星阵", "守盘云鹤", "star-crane"],
  ["遗府镇门阵", "守匣剑魄", "blade"],
] as const;

it("五卷使用十五张已有立绘，青石内府两尊石傀和具名对手仍有原身", () => {
  const paths = new Set<string>([rivals.copper[1]]);
  expect(rivals.copper[1]).toBe("bestiary/bronze");
  expect(rivals.idol[1]).toBe("scene2d/corridor-guardian-v1");
  expect(rivals.lord[1]).toBe("scene2d/platform-guardian-v1");
  for (const [actor, name, id] of roster) {
    const g = guardianFor(actor)!;
    expect(g.name).toBe(name);
    expect(g.art.split("/")[1]).toBe(id);
    paths.add(g.art);
  }
  expect(paths.size).toBe(15);
  for (const file of paths)
    expect(existsSync("public/art/" + file + ".webp"), file).toBe(true);
  for (const name of ["苏婉宁", "贺崇", "六印阵", "小界心魔", "定标关", "劫雷"])
    expect(guardianFor(name)).toBeUndefined();
  expect(encounter({} as State, "试法阵", "")?.kind).toBe("foundation");
  expect(encounter({} as State, "照神阵", "")?.kind).toBe("echo");
});

it("明招对应守、攻、辨，暗招不因招解或招名泄露，蓄势只预告公开阵势", () => {
  for (const [actor] of roster) {
    const g = guardianFor(actor)!;
    for (const move of ["guard", "strike", "discern"] as const) {
      const hint = readSigns("array", move, false, undefined, undefined, g);
      expect(hint.tell).toBe(g.signs[move].join(" · "));
      expect(hint.reading).toContain(moves[move]);
      expect(
        readSigns("array", move, true, "闭甲反震", undefined, g, "反震"),
      ).toEqual({
        tell: "气机未明",
        reading: "气机未明",
      });
    }
  }
  const g = guardianFor("试法阵")!;
  const lead = readSigns(
    "array",
    "strike",
    true,
    undefined,
    secretBeat(1, "trial", 0),
    g,
  );
  expect(lead.tell).toContain("一笔分流将至");
  expect(lead.tell).not.toContain("收笔");
  const hit = readSigns(
    "array",
    "strike",
    false,
    undefined,
    secretBeat(1, "trial", 1),
    g,
  );
  expect(hit.tell).toContain("一笔分流 · 笔尖离简");
  expect(hit.reading).toContain(moves.strike);
});

it("沿用自主选招的招名与后果提示，不覆盖成另一招", () => {
  const g = guardianFor("镇潮铜蟹");
  const line = readSigns(
    "beast",
    "discern",
    false,
    "闭甲反震",
    undefined,
    g,
    "失手会受反震。",
  );
  expect(line.tell).toContain("闭甲反震 · 盾面");
  expect(line.reading).toContain("失手会受反震");
});
