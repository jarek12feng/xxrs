import { it, expect } from "vitest";
import { createGame } from "../src/core";
import {
  lifeAt,
  lives,
  luPresent,
  yuArchive,
} from "../src/timeline/cultivators";
import { inkYears } from "../src/timeline/ink-years";
import { chair, gateKeeper, warden } from "../src/timeline/council";
import { wenStory } from "../src/sect-return/mentor";
import { retreatYears } from "../src/timeline/retreat-years";
import { acquaintances } from "../src/timeline/people";
import { mistPartner, mistQuote } from "../src/mist";
import { mistWorld } from "../src/scene2d/mist-performance";
import { cast } from "../src/nascent-journey/war/story";
import { opponent } from "../src/nascent-journey/war/bout";

const start = () => createGame("沈青禾", "sword", 127, "perceptive", "male");
it("每次破境发生在旧寿限以内，未到的修行经历不显示，身故后年龄停住", () => {
  for (const life of Object.values(lives)) {
    for (const [year, realm, record] of life.steps.slice(1)) {
      const before = lifeAt(life, year * 12 - 1);
      expect(before.history.join("")).not.toContain(record);
      expect(before.gone).toBe(false);
      expect(lifeAt(life, year * 12).stage).toBe(
        ["炼气", "筑基", "金丹", "元婴"][realm],
      );
    }
    expect(lifeAt(life, life.end - 1).gone).toBe(false);
    expect(lifeAt(life, life.end).gone).toBe(true);
    expect(lifeAt(life, life.end + 1200)).toEqual(lifeAt(life, life.end));
  }
});
it("陆迟有无分丹走不同剑路，过世后沿用旧簿，不再出现本人", () => {
  const s = start();
  s.month = 82 * 12;
  expect(luPresent(s)).toBe(false);
  s.story.luchi = "foundation";
  expect(luPresent(s)).toBe(true);
  s.month = 182 * 12;
  s.adventure.mist.stage = "camp";
  s.adventure.mist.partner = "luchi";
  expect(mistWorld(s).luchi).toBe(false);
  expect(mistPartner(s).portrait).toBeNull();
  expect(mistQuote(s)).toContain("旧簿");
  s.adventure.mist.stage = "garden";
  expect(mistQuote(s)).toContain("先帮我托");
  expect(yuArchive({ month: 1439 })).toBe(false);
  expect(yuArchive({ month: 1440 })).toBe(true);
});
it("温蘅的金丹不看主角境界，遇害后不再补入凝婴或自然死讯", () => {
  const s = start();
  s.adventure.step = "done";
  s.month = 767;
  expect(wenStory(s).cultivation.stage).toBe("筑基");
  s.month++;
  expect(wenStory(s).cultivation.label).toBe("金丹 · 164岁");
  expect(retreatYears(s, 1).join("")).toContain("温蘅结丹");
  s.month = 4799;
  expect(wenStory(s).gone).toBe(false);
  s.month++;
  expect(wenStory(s).cultivation.label).toContain("寿终于500岁");
  s.proofChronicle = { entries: [{ fact: "loseWen", month: 1200, realm: 2 }] };
  expect(wenStory(s).cultivation.label).toContain("终年200岁");
  expect(wenStory(s).cultivation.history.join("")).not.toContain("凝婴");
  expect(retreatYears(s, 4000).join("")).not.toContain("药庐");
});
it("血帖与会审看当年判牍，废脉者不再破境，不能把旧战改成残念之战", () => {
  const s = start();
  s.month = 8200;
  expect(inkYears(s)).toMatchObject({
    incident: 1080,
    archived: true,
    bladeEcho: true,
    sealEcho: true,
  });
  s.proofChronicle = {
    entries: [
      { fact: "bloodInk", month: 1300, realm: 2 },
      { fact: "judgeInk", month: 4500, realm: 3 },
    ],
  };
  expect(inkYears(s)).toMatchObject({
    incident: 1080,
    archived: true,
    bladeEcho: false,
    sealEcho: false,
  });
  const rows = acquaintances(s);
  expect(rows.find((a) => a.name === "桑月")?.cultivation?.label).toContain(
    "终年109岁",
  );
  expect(
    rows.find((a) => a.name === "俞枭")?.cultivation?.history.join(""),
  ).not.toContain("刀脉反噬");
  expect(rows.find((a) => a.name === "乔砚")?.cultivation?.label).toContain(
    "判牍",
  );
});
it("归舟交班、三宗守阵与界闸身故按各人经历结算", () => {
  const s = start();
  s.nascentJourney.location = "ferry";
  s.nascentJourney.war = {
    at: 3800,
    origin: "legacy",
    opened: 3800,
    claims: {},
    losses: {},
  };
  s.month = 4199;
  expect(chair(s)).toBe("叶问苓");
  s.month++;
  expect(cast(s).name).toContain("掌图使");
  expect(cast(s).art).not.toContain("ye-wenling");
  expect(opponent(s, "furnace").name).toBe("顾沧遥");
  s.month = lives.shen.end;
  expect(gateKeeper(s)).toBe("界闸印灵");
  s.month = lives.frost.end;
  expect(opponent(s, "valley").name).toBe(warden(s, true).name);
  expect(warden(s, true).name).not.toBe("纪闻霜");
  Object.assign(s.nascentJourney.war, { finale: 5200, siege: "broke" });
  expect(
    acquaintances(s).find((a) => a.name === "沈渡虚")?.cultivation?.label,
  ).toContain("战亡");
});

it("破境与交席只在本人经历跨月时送来消息，未入道时没有未来经历", () => {
  const s = start();
  expect(lifeAt(lives.ye, 12).history).toEqual([]);
  s.outerSea.met = true;
  for (const [year, person] of [
    [231, "顾沧遥"],
    [350, "叶问苓"],
  ] as const) {
    s.month = year * 12;
    expect(retreatYears(s, 1).join("")).toContain(person);
    s.month++;
    expect(retreatYears(s, 1).join("")).not.toContain(person);
  }
});
