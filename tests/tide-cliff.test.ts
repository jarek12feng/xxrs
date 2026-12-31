import { expect, it } from "vitest";
import { createPlayerGame } from "../src/core";
import { freshSecond } from "../src/second-volume/state";
import { ascensionOptions, runAscension } from "../src/ascension/rules";
import { gateSkill } from "../src/foundation-journey/tide-cliff/preparation";
import { breaches } from "../src/foundation-journey/tide-cliff/record";

it("识海创伤会削弱分念。御器看装备，二阶灵器须与通达的主修相合", () => {
  const a = createPlayerGame("青檀", "wood", 42, "insightful", "male");
  a.realm = 1;
  a.foundation = 22;
  a.journey.main = "spring";
  a.journey.known = ["spring"];
  a.journey.equipped = "vial";
  a.journey.relics.vial = 1;
  a.growth.training.spring = 2;
  expect(gateSkill(a)).toBeUndefined();
  a.treasures.owned.bell = 1;
  expect(gateSkill(a)).toBeUndefined();
  a.treasures.equipped = ["bell"];
  expect(gateSkill(a)).toBe("bell");
  a.foundation = 21;
  expect(gateSkill(a)).toBeUndefined();
  a.treasures.equipped = [];
  a.journey.relics.vial = 2;
  expect(gateSkill(a)).toBe("vial");
  a.growth.training.spring = 1;
  expect(gateSkill(a)).toBeUndefined();
  const b = structuredClone(a);
  b.sense = 18;
  b.spirit.manual = "learned";
  expect(gateSkill(b)).toBe("split");
  b.spirit.trauma = 1;
  expect(gateSkill(b)).toBeUndefined();
});

it("重印旧图后两次失信仍留痕，道心只在稳脉时减一次紊乱", () => {
  const s = createPlayerGame("青檀", "wood", 42, "insightful", "male");
  s.realm = 1;
  s.second = freshSecond(s);
  s.foundationJourney.rescue = 4;
  s.foundationJourney.cliff = {
    rival: "player", word: "wait", turns: ["he", "rope"], end: "reprint",
  };
  expect(breaches(s.foundationJourney.cliff)).toHaveLength(2);
  s.ascension = { realm: 1, step: 1, strain: 2, history: ["引气"] };
  expect(ascensionOptions(s).find(o => o.id === "resolve")?.strain).toBe(-2);
  const unexpected = () => { throw new Error("稳脉不应结算叩关或推进月份"); };
  const once = runAscension(s, "resolve", "first", unexpected, unexpected);
  expect(once.ascension).toMatchObject({ step: 2, strain: 0 });
  expect(runAscension(once, "resolve", "again", unexpected, unexpected)).toBe(once);
});
