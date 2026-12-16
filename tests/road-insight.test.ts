import { expect, it } from "vitest";
import { dispatch, migrateSave, validState, type State } from "../src/core";
import { openingRun } from "../tools/opening-pace";
import { shoulderCurrent } from "../src/qi-cultivation/road-insight";
import { breathSign, circulationStudy } from "../src/qi-cultivation/first-breath";
import { cultivationQuote, type CultivationAction } from "../src/qi-cultivation/rules";

const fresh = openingRun("blade", false);
const cold = (s: State) => migrateSave(JSON.parse(JSON.stringify(s)));
function circulate(s: State, action: CultivationAction) {
  return dispatch(s, { type: "qiJourney", action, id: action + "-" + s.seen.length });
}

function takeTag(relic: "sword" | "vial" | "manual") {
  const picked = dispatch(fresh.finish, { type: "learning", choice: relic === "vial" ? "vial" : "sword", id: "thank" });
  const equipped = relic === "manual" ? { ...picked, herbs: 4 }
    : dispatch(picked, { type: "equipRelic", relic, id: "wear" });
  const action = relic === "manual" ? "healArray" : relic === "vial" ? "returnCurrent" : "severCurrent";
  return { equipped, command: { type: "expedition", action, id: "tag" } as const };
}

it("护车与取签各自结算修为，失败、中断、重放与满额不会多领", () => {
  const { escort, finish } = fresh;
  expect(dispatch(escort, { type: "expedition", action: "withdraw", id: "flee" }).qi).toBe(escort.qi);
  expect(finish.qi).toBe(escort.qi + 6);
  expect(finish.month).toBe(escort.month);
  const { equipped, command } = takeTag("sword");
  const resolved = dispatch(equipped, command);
  expect(resolved.qi).toBe(escort.qi + 12);
  expect(resolved.month).toBe(equipped.month + 1);
  expect(resolved.seed).toBe(equipped.seed);
  expect(cold(resolved)).toEqual(resolved);
  expect(dispatch(cold(equipped), command)).toEqual(resolved);
  expect(dispatch(resolved, { ...command, id: "again" })).toBe(resolved);
  const interrupted = dispatch({ ...equipped, month: 11, age: equipped.age + 11 - equipped.month }, command);
  expect(interrupted.pending).toBeTruthy();
  expect(interrupted.qi).toBe(equipped.qi);
  expect(interrupted.expedition.cleared).toBe(1);
  for (const qi of [118,119]) {
    const full = dispatch({ ...equipped, qi }, command);
    expect(full.qi).toBe(119);
    expect(full.expedition.last.includes("修为 +1")).toBe(qi === 118);
    expect(full.qiJourney.cultivation.middle).toBe(false);
  }
});

it("研读按悟性安排一至两月，不越过家书、待办和余寿", () => {
  const start = { ...fresh.finish, study: 0, wisdom: 6 };
  expect(circulationStudy(start)).toEqual({ months: 2, gain: 2, due: false });
  expect(circulationStudy({ ...start, wisdom: 8 })).toEqual({ months: 1, gain: 2, due: false });
  const read = { type: "advance", activity: "study", months: 2, id: "two" } as const;
  const result = dispatch(start, read);
  expect(result.study).toBe(2);
  expect(result.month).toBe(start.month + 2);
  expect(dispatch(result, read)).toBe(result);
  expect(circulationStudy(result)).toBeNull();
  const due = { ...start, month: 11, age: start.age + 11 - start.month };
  expect(circulationStudy(due)).toEqual({ months: 1, gain: 1, due: true });
  const stopped = dispatch(due, { ...read, months: 1 });
  expect(stopped.pending).toBeTruthy();
  expect(stopped.month).toBe(12);
  expect(stopped.study).toBe(1);
  expect(circulationStudy(stopped)).toBeNull();
  expect(circulationStudy({ ...start, age: start.limit - 1 })).toBeNull();
});

it.each([
  ["sword", "青嶂那一剑"], ["vial", "流回瓶口"], ["manual", "取药签那天"],
] as const)("修为越过雨滴后按 %s 取签经历回应，未取签不假借经历", (relic, clue) => {
  const { equipped, command } = takeTag(relic);
  const s = dispatch(equipped, command);
  expect(breathSign({ ...s, qi: 37 }, 12)).toContain("石沿");
  expect(breathSign({ ...s, qi: 60 }, 37)).not.toContain("石沿");
  expect(breathSign({ ...s, qi: 84 }, 60)).toContain(clue);
  expect(breathSign({ ...equipped, qi: 84 }, 60)).not.toContain(clue);
  expect(breathSign({ ...s, qi: 119 }, 84)).toContain("肩井");
});

it("只护送过药车时，收功按药篓的去留回想身法", () => {
  const s = { ...fresh.finish, qi: 84 };
  expect(breathSign({ ...s, expedition: { ...s.expedition, cargo: "guarded" } }, 59)).toContain("按住篓绳");
  expect(breathSign({ ...s, expedition: { ...s.expedition, cargo: "scattered" } }, 59)).toContain("弯腰拾药");
  expect(breathSign({ ...s, expedition: { ...s.expedition, cargo: undefined } }, 59)).toContain("泉声");
});

function shoulder(s: State) {
  const pre = structuredClone(s);
  pre.qi = 119;
  pre.growth.training.blade = 1;
  pre.study = 2;
  pre.injury = 0;
  const start = circulate(pre, "cultivation:begin");
  expect(start.qiJourney.cultivation.work?.kind).toBe("circulation");
  expect(circulate(start, "cultivation:channelCurrent")).toBe(start);
  return circulate(start, "cultivation:circulate");
}

it.each([
  ["sword", "截流行气", 4, 7],
  ["vial", "引回流入脉", 4, 8],
  ["manual", "循石阶旧纹行气", 3, 9],
] as const)("按 %s 取签经历入肩井，已卸压后不能重用", (approach, name, progress, vigor) => {
  const { equipped, command } = takeTag(approach);
  const s = shoulder(dispatch(equipped, command));
  expect(shoulderCurrent(s)?.name).toBe(name);
  const next = circulate(s, "cultivation:channelCurrent");
  expect(next).toEqual(circulate(cold(s), "cultivation:channelCurrent"));
  expect(next.month).toBe(s.month);
  expect(next.seed).toBe(s.seed);
  expect(next.qiJourney.cultivation.work).toMatchObject({ progress, pressure: 0, vigor });
  expect(circulate(next, "cultivation:channelCurrent")).toBe(next);
  const last = progress === 3 ? circulate(next, "cultivation:spread") : next;
  const finished = circulate(last, "cultivation:circulate");
  expect(validState(finished)).toBe(true);
  expect(finished.qi).toBe(120);
  expect(finished.qiJourney.cultivation.middle).toBe(true);
});

it("未取签亦可贯通，不能假借旧阵解封遗府或在事件中行气", () => {
  const s = shoulder(fresh.finish);
  expect(circulate(s, "cultivation:channelCurrent")).toBe(s);
  expect(circulate(circulate(circulate(s, "cultivation:circulate"), "cultivation:ease"), "cultivation:circulate").qi).toBe(120);
  const { equipped, command } = takeTag("sword");
  const ready = shoulder(dispatch(equipped, command));
  const pending = fresh.steps.find(row => row.game.pending)!.game.pending;
  expect(cultivationQuote({ ...ready, pending }, "cultivation:channelCurrent").error).toBeTruthy();
  ready.qiJourney.cultivation.work!.kind = "relic";
  expect(circulate(ready, "cultivation:channelCurrent")).toBe(ready);
});
