import { describe, expect, it } from "vitest";
import { trainingProgress } from "../src/qi-journey/progress-feedback";
import { createGame, dispatch, migrateSave, validState, type State } from "../src/core";
import { foundationStep } from "../tools/foundation-playthrough";
import { qiQuote } from "../src/qi-journey/rules";
import { originWindow } from "../src/origin-road/window";
import { roadClue, type RoadAction } from "../src/origin-road/rules";

function passage(path: State["path"]) {
  let s = createGame("行舟", path, 42, "insightful", "male");
  for (let i = 0; i < 360 && s.qiJourney.gates < 2; i++)
    s = dispatch(s, { ...foundationStep(s, true, path === "wood" ? "medicine" : "wander"), id: "pass-" + i });
  expect(s.qiJourney.originRoad).toEqual({ at: s.month });
  expect(validState(s)).toBe(true);
  return s;
}
const act = (s: State, action: RoadAction, id = "road-test") =>
  dispatch(s, { type: "qiJourney", action, id });

describe.each(["wood", "sword"] as const)("%s 的路引", path => {
  const own = path === "wood" ? "road:root" : "road:chase";
  const other = path === "wood" ? "road:chase" : "road:root";
  it("灵台清明须在两关走通本路且有效神识足够，受创后重新报价", () => {
    const s = passage(path);
    const early: State = { ...s, aptitude: "perceptive", wisdom: 4, sense: 10, qi: 300, stones: 40 };
    expect(originWindow(early)?.target).toBe(300);
    expect(qiQuote(early, own).error).toBe("");
    const hurt = { ...early, spirit: { ...early.spirit, trauma: 1 } };
    expect(originWindow(hurt)?.target).toBe(320);
    expect(act(hurt, own)).toBe(hurt);
    const one = structuredClone(early);
    one.qiJourney.preparations[0]![path === "wood" ? "medicine" : "wander"] = 0;
    expect(originWindow(one)?.target).toBe(320);
  });
  it("本领不及可雇人，钱不足、待决、临终或途中来信不扣委托费", () => {
    const s = { ...passage(path), qi: 320, study: 0, mastery: 0, sense: 8, stones: 40 };
    expect(qiQuote(s, own).settlement.cost.stones).toBe(40);
    const poorer = { ...s, stones: 39 };
    expect(act(poorer, own)).toBe(poorer);
    const urgent = { ...s, limit: s.age + 1 };
    expect(act(urgent, own)).toBe(urgent);
    const paid = act(s, own);
    expect(paid.stones).toBe(0);
    expect(act(paid, own, "other")).toBe(paid);
    const interrupted = structuredClone(s);
    interrupted.story.stage = "waiting";
    interrupted.story.deadline = interrupted.month + 1;
    const letter = act(interrupted, own);
    expect(letter.pending?.kind).toBe("departure");
    expect(letter.stones).toBe(40);
    expect(letter.qiJourney.originRoad?.outcome).toBeUndefined();
    expect(act(letter, "road:cash", "again")).toBe(letter);
  });
  it("独有解法由所长决定，不能换书冒领或重复售卖，出发当月核验期限", () => {
    const s = passage(path);
    expect(act(s, own)).toBe(s);
    expect(act(s, other)).toBe(s);
    const limit = originWindow(s)!.deadline;
    const last = { ...s, month: limit, age: s.age + limit - s.month, qi: 320, stones: 96 };
    const inherited = roadClue({ ...last, age: 56 * 12 });
    expect(inherited.line).toContain(inherited.rescued);
    expect(inherited.line).not.toMatch(/明日|下趟/);
    expect(act(last, other)).toBe(last);
    const q = qiQuote(last, own);
    expect(q.error).toBe("");
    const next = act(last, own);
    expect(next.month).toBe(limit + 1);
    expect(trainingProgress(last, next, own)?.title).toContain(path === "wood" ? "阿禾" : "石九");
    expect(next.stones).toBe(last.stones - (q.settlement.cost.stones ?? 0));
    expect(next.qiJourney.originRoad).toEqual({ at: s.month, outcome: own.slice(5), decided: limit });
    expect(originWindow(next)).toBeNull();
    expect(act(next, "road:cash", "sale")).toBe(next);
    expect(migrateSave(JSON.parse(JSON.stringify(next)))).toEqual(next);
    const late = { ...last, month: limit + 1, age: last.age + 1 };
    expect(act(late, own)).toBe(late);
    expect(act(late, "road:cash")).toBe(late);
    const sold = act(s, "road:cash");
    expect(trainingProgress(s, sold, "road:cash")?.title).toBe("路引已转让");
    expect(sold.stones).toBeGreaterThan(s.stones);
    expect(sold.month).toBe(s.month);
    expect(act(sold, "road:cash", "again")).toBe(sold);
    expect(act({ ...sold, qi: 320 }, own, "retry")).toEqual({ ...sold, qi: 320 });
    expect(validState(sold)).toBe(true);
  });
  it("旧档不补发路引，不接纳伪造的旧版决定、错路或者越期记录", () => {
    const s = passage(path);
    const legacy = { ...structuredClone(s), version: 121 };
    delete legacy.fieldPractice;
    expect(() => migrateSave(legacy)).toThrow();
    delete legacy.qiJourney.originRoad;
    const old = migrateSave(legacy);
    expect(old.qiJourney.originRoad).toBeUndefined();
    expect(legacy.version).toBe(121);
    for (const record of [null, {at:-1}, {at:s.month+1}, {at:s.month,decided:s.month},
      {at:0,outcome:own.slice(5),decided:217}, {at:s.month,outcome:other.slice(5),decided:s.month}]) {
      const bad = { ...s, qiJourney: { ...s.qiJourney, originRoad: record } };
      expect(validState(bad)).toBe(false);
      expect(() => migrateSave(bad)).toThrow();
    }
  });
});
