import { expect, it } from "vitest";
import { createGame } from "../src/core";
import { firstRosterEnds } from "../src/timeline/first-roster";
import { recognitionView } from "../src/recognition/view";
import { dutyCase, dutyEnd, sectService } from "../src/qi-cultivation/sect-service";
import { cultivationQuote } from "../src/qi-cultivation/rules";
import { dutyIncome } from "../src/preparation-rates";
import { encounter } from "../src/retreat-rift/encounter";
import { goalsFor } from "../src/field-signs/shadow-goal";
import { rescueWitness } from "../src/opening-combat/early-craft";

const fresh = () => createGame("沈青禾", "sword", 127, "perceptive", "male");
it.each([[2,600,3,"凝露灵草",2700,3000],[3,8000,4,"紫蕴灵草",36000,40000]] as const)(
  "境界 %i 阵材、灵草与报酬按境界报价，缺料可改接巡护",
  (realm, fee, amount, plant, arrayPay, stovePay) => {
    const s = fresh();
    s.realm=realm;
    s.journey.branch="jian";
    s.stones=fee-1;
    s.herbs=200;
    expect(cultivationQuote(s,"cultivation:copy").error).toBeTruthy();
    expect(cultivationQuote(s,"cultivation:herbs").error).toContain(plant);
    expect(sectService(realm,"herbs")!.cost).toContain(plant+" "+amount);
    expect(cultivationQuote(s,"cultivation:watch").error).toBe("");
    s.stones=fee;
    expect(cultivationQuote(s,"cultivation:copy")).toMatchObject({cost:{stones:fee},error:""});
    expect(dutyIncome(s,"copy")).toBe(arrayPay);
    expect(dutyIncome(s,"herbs")).toBe(stovePay);
  }
);

it("换值以后以当值人接待，师门和散修的称呼分开", () => {
  const s = fresh();
  s.adventure.step = "done";
  s.adventure.method = "guide";
  s.qiJourney.narrative.initiation.kit = "independent";
  expect(rescueWitness(s)?.teacher).toContain("愿不愿");
  for (const branch of ["jian", "dan"] as const) {
    s.journey.branch = branch;
    s.month = firstRosterEnds - 1;
    expect(recognitionView(s).speaker).toBe(branch === "jian" ? "季衡" : "温蘅");
    s.month++;
    const v = recognitionView(s);
    expect(v.speaker).toBe(branch === "jian" ? "守门弟子" : "掌药人");
    expect(v.salutation).not.toMatch(/季师傅|弟子回来了/);
    expect(dutyEnd(0, s.month, branch === "jian" ? "watch" : "herbs")).toContain(v.speaker);
  }
});

it("异象守关者与阵影的试炼按所在境界变化", () => {
  for (const seed of [0, 1, 2]) {
    const foes = [0, 1, 2].map(i => encounter(3, seed, i));
    expect(foes.map(e => e.name).sort()).toEqual(["霜角雷灵", "镇劫天印", "劫海雷蛟"].sort());
    expect(foes.map(e => e.hp)).toEqual([170, 233, 306]);
    expect(foes.map(e => e.kind)).toEqual([0, 1, 2].map(i => (seed+i)%3 === 1 ? "array" : "beast"));
  }
  expect(encounter(1, 0, 0).name).toBe("人面渊魈");
  expect(encounter(2, 0, 2).name).toBe("沉海阵枢");
  expect(goalsFor("qiu").escort.name).toBe("护送药童");
  expect(goalsFor("gu").escort.name).toBe("护持渡船");
  expect(goalsFor("seal").escort.name).toBe("接引归舟");
});

it.each(["watch","herbs","copy"] as const)("%s 从杂务到主持大阵，每一处线索与处置均随境界变化，保留旧档解法", duty => {
  for (const pressure of [0,1,2]) {
    const cases = [0,1,2,3].map(realm => dutyCase(realm, duty, pressure));
    expect(new Set(cases.map(c => c.clue)).size).toBe(4);
    expect(new Set(cases.map(c => c.answer)).size).toBe(1);
    const choices = [1,2,3].map(realm => sectService(realm,duty)!.options.find(([id]) => id === cases[0]!.answer)?.[1]);
    expect(choices).not.toContain(undefined);
    expect(new Set(choices).size).toBe(3);
  }
});
