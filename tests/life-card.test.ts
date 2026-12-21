import { expect, it } from "vitest";
import { createGame, migrateSave } from "../src/core";
import { portrait } from "../src/life-card/portrait";
import archived from "../docs/nascent-endings-20261120/beacon-ascended.json";

it("问道录只投影可分享的事实，种子始终取自建角，手记和近期日志不入图", () => {
  const s = createGame("燕归", "wood", 42, "sturdy", "male");
  s.seed = 1919;
  s.personalNote = { text: "私人手记", month: 0, place: "洞府" };
  s.log[0].text = "私人消息";
  const before = structuredClone(s);
  const p = portrait(s);
  expect(p.seed).toBe(42);
  expect(p.age).toBe("14岁");
  expect(p.chart.map((row) => row.label)).toEqual(["炼气"]);
  expect(p.ascended).toBe(false);
  expect(JSON.stringify(p)).not.toContain("私人");
  expect(portrait(s)).toEqual(p);
  expect(s).toEqual(before);
});

it("早年旧档沿用原年龄与天门事实，缺失的破境年月、建角种子均不推测", () => {
  const s = migrateSave(archived);
  const p = portrait(s);
  expect(p.chart[0].age).toBe(archived.age - archived.month);
  expect(p.chartComplete).toBe(false);
  expect(p.seed).toBeUndefined();
  expect(p.gift).toBe("天舟返标");
  expect(p.ascended).toBe(true);
  expect(p.gates).toHaveLength(3);
  expect(p.records).toEqual([]);
});

it("长图按落款时的故人和当前去向分别落笔，保留错约与险胜", () => {
  const s = createGame("燕归", "wood", 42, "sturdy", "male");
  s.story.luchi = "distant";
  s.story.stage = "resolved";
  s.month = 1880;
  s.age += s.month;
  s.limit = 6000;
  s.proofChronicle = {
    entries: [
      { fact: "pouch", month: 1, realm: 0 },
      { fact: "returnHome", month: 635, realm: 0 },
      { fact: "foundation", month: 640, realm: 1 },
    ],
    homeReturnAt: 638,
  };
  s.realm = 1;
  s.rift = {
    phase: "taken",
    realm: 1,
    mark: 40,
    seed: 17,
    signs: [],
    closest: {
      month: 1400,
      realm: 1,
      layer: 0,
      hp: 2,
      maxHp: 56,
      turns: 3,
      last: "guard",
      seed: 17,
    },
  };
  const card = portrait(s);
  expect(card.records[1].title).toBe("66岁又11月");
  expect(card.records[1].text).not.toContain("族谱");
  expect(card.people.filter((row) => row.text.includes("族谱"))).toHaveLength(
    1,
  );
  expect(card.chart[1].age).toBe(808);
  expect(card.memories.some((row) => row.text.includes("陆迟"))).toBe(true);
  expect(card.memories.some((row) => row.text.includes("2 / 56"))).toBe(true);
});
