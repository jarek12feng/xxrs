import { varyRecordedMoves } from "../tools/foundation-route-update";
import { surveyAlreadyFunded } from "../tools/legacy-survey";
import { growthAchievements } from "../src/presentation/growth-achievements";
import { actionReceipt } from "../src/action-feedback";
import { expect, it } from "vitest";
import { createGame, dispatch, migrateSave, validState, type Intent, type State } from "../src/core";
import rawBlade from "../docs/verification/lifetime-1222/blade127.json";
const route=varyRecordedMoves(rawBlade as Intent[]);
import { firstRosterEnds } from "../src/timeline/first-roster";
import { recognitionView } from "../src/recognition/view";
import { dutyCase, dutyEnd, sectService } from "../src/qi-cultivation/sect-service";
import { cultivationQuote } from "../src/qi-cultivation/rules";
import { dutyIncome, monthlyWorkIncome } from "../src/preparation-rates";
import { workName } from "../src/realm-work";
import { encounter } from "../src/retreat-rift/encounter";
import { riftReport } from "../src/retreat-rift/rules";
import { goalsFor } from "../src/field-signs/shadow-goal";
import { rescueWitness } from "../src/opening-combat/early-craft";

const fresh = () => createGame("沈青禾", "sword", 127, "perceptive", "male");
function run(s: State, c: Intent, id: string) {
  const n = dispatch(s, { ...c, id });
  expect(n !== s && validState(n), id).toBe(true);
  return n;
}

it("从新档走到飞升传名，旧职不挡路，剑鸣不遮住异象所得", () => {
  let s = fresh();
  const marks: number[] = [];
  for (const [i, c] of (route as Intent[]).entries()) {
    const before = s;
    if (surveyAlreadyFunded(s, c)) continue;
    s = run(s, c, "blade-" + i);
    if (s.realm > before.realm) marks.push(s.month);
    if (c.type === "advance" && c.activity === "work" && s.realm) {
      expect(s.stones - before.stones).toBe(monthlyWorkIncome(s) * (s.month - before.month));
      expect(s.log.some(l => l.month === s.month && l.text.includes(workName(s.realm)))).toBe(true);
    }
    if (i === 336 || i === 567) {
      const result = actionReceipt(before, s, c);
      expect(result?.title).toContain(i === 336 ? "剑意金丹已成" : "元婴初成");
      expect(result?.next).toContain(i === 336 ? "云壁" : "潮隙");
    }
    if (i === 618) {
      const text = riftReport(s, 3, 1);
      expect(text).toMatch(/劫云罅隙.*婴元 \+24.*灵石.*元婴随之睁眼/);
      expect(text).not.toContain("伤愈");
    }
    if (i === 690) {
      const home = run(s, { type: "outerSea", action: { kind: "home" } }, "home");
      expect(recognitionView(s).letter).toBeTruthy();
      expect(recognitionView(home).letter).toBeUndefined();
      const book = structuredClone(home);
      book.journey.duties = 3;
      book.journey.contribution = 6;
      book.journey.rank = 0;
      book.journey.mentor = false;
      book.study = 4;
      const answer = {type:"mentor", answer:"seek"} as const;
      const written = run(book, answer, "answer");
      const reply = actionReceipt(book, written, answer);
      expect(reply).toMatchObject({title:"旧卷留墨",spotlight:true,returnTo:"sect"});
      expect(reply?.notes.join("")).toMatch(/纸上多了一片海。心得已满/);
      const signed = run(written, {type:"promote"}, "sign");
      expect(signed.journey.contribution).toBe(0);
      expect(signed.journey.rank).toBe(1);
      expect(growthAchievements(written,signed).unlocks.join("")).not.toMatch(/弟子/);
      expect(actionReceipt(written,signed,{type:"promote"})?.title).toContain("旧籍");
      expect(dispatch(signed, {type:"promote",id:"twice"})).toBe(signed);
      const escort = { type: "recognition", action: { kind: "undertake", tier: 0, method: "skill" } } as const;
      const escorted = run(home, escort, "old-road");
      expect([escorted.month, escorted.stones, escorted.journey.contribution]).toEqual([home.month + 1, home.stones, home.journey.contribution]);
      expect(actionReceipt(home, escorted, escort)?.next).toContain("又把手放下");
      expect(escorted.recognition.last).not.toMatch(/交差|灵石|领队/);
      for (const duty of ["watch", "copy", "herbs"] as const) {
        const start = duty === "herbs"
          ? run(home,{type:"buyMaterials",tier:3,count:4},"stock")
          : home;
        let n = run(start, { type: "duty", duty }, duty);
        expect(n.herbs).toBe(start.herbs);
        if (duty === "herbs") expect(n.materials!.nascent).toBe(start.materials!.nascent-4);
        const task = sectService(3, duty)!;
        expect(n.qiJourney.cultivation.last).toBe(task.opening);
        expect(n.stones).toBe(start.stones - (duty === "copy" ? 8000 : 0));
        const withdrawn = run(migrateSave(n), {type:"qiJourney", action:"cultivation:withdraw"}, "leave-"+duty);
        expect([withdrawn.stones,withdrawn.materials,withdrawn.month,withdrawn.journey.contribution]).toEqual([n.stones,n.materials,home.month+1,home.journey.contribution]);
        expect(dispatch(n,{type:"duty",duty,id:duty})).toBe(n);
        for (let j = 0; j < 3; j++) {
          const w = n.qiJourney.cultivation.work!;
          const answer = dutyCase(3, duty, w.pressure).answer;
          expect(task.options.some(([id]) => id === answer)).toBe(true);
          n = run(migrateSave(n), { type: "qiJourney", action: `cultivation:${answer}` }, duty + j);
        }
        expect(n.month).toBe(home.month + 1);
        expect(n.stones - home.stones).toBe(({watch:26000,copy:28000,herbs:32000})[duty]);
        expect(n.journey.contribution).toBe(home.journey.contribution + 2);
        expect(n.qiJourney.cultivation.last).toContain(task.end);
        expect(n.qiJourney.cultivation.work).toBeNull();
      }
    }
  }
  expect(marks).toEqual([381, 1116, 4491]);
  expect([s.status, s.month, s.seed, s.stones]).toEqual(["complete", 9166, 1287482032, 2005365]);
}, 15000);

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
  expect(encounter(1, 0, 0).name).toBe("沉井石傀");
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
