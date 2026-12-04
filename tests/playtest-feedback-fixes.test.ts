import { expect, it } from "vitest";
import { createCultivator } from "../tools/cultivator-fixture";
import { dispatch } from "../src/core";
import { practiceComparison } from "../src/scene2d/practice-comparison";
import { techniqueReceiptAction } from "../src/technique-receipt";
import { actionReceipt } from "../src/action-feedback";
import { readingLead, dialogueLead } from "../src/reading";
import { openingScene } from "../src/scene2d/opening";
import { retreatPlan } from "../src/retreat";
import { roadError, runRoad } from "../src/road";

it("郁青初识与旧名字回访的实际结果能显示人物对白", () => {
  const s = createCultivator("对白", "wood", 42);
  s.adventure.step = "done";
  s.adventure.road.thanked = true;
  s.adventure.road.stage = "market";
  expect(roadError(s, "talk")).toBe("");
  const first = runRoad(s, "talk", "first-talk");
  const direction = dialogueLead(first.adventure.road.result, "郁青");
  expect(direction).toContain("青嶂关前还走得通的药道");
  expect(direction).toContain("若你肯帮我备好，我便把这截图给你");
  first.adventure.road.stage = "lookout";
  first.adventure.road.passed = true;
  first.adventure.road.discoveries.push("names");
  expect(roadError(first, "market")).toBe("");
  const returned = runRoad(first, "market", "return-talk");
  expect(dialogueLead(returned.adventure.road.result, "郁青")).toBe(
    "下回送药，我要去山口好好谢他。",
  );
});

it("缺草试招与有草模拟分开，三种招式不修改角色", () => {
  const s = createCultivator("试招", "wood", 42);
  s.journey.main = "spring";
  s.journey.known.push("spring");
  s.herbs = 0;
  const before = structuredClone(s);
  for (const move of ["guard", "strike", "discern"] as const) {
    const p = practiceComparison(s, move);
    expect(p.needsHerb).toBe(true);
    expect(p.actual?.healing).toBe(0);
    if (move === "guard") expect(p.supplied!.healing).toBeGreaterThan(0);
  }
  expect(s).toEqual(before);
  s.herbs = 1;
  expect(practiceComparison(s, "guard").actual!.healing).toBeGreaterThan(0);
  expect(practiceComparison(s, "guard").supplied).toBeNull();
});

it("功法入口按真实新获与装配状态生成，无新功法不凭文案显示", () => {
  const before = createCultivator("功法", "wood");
  const after = structuredClone(before);
  after.journey.known.push("spring");
  after.journey.main = "spring";
  expect(techniqueReceiptAction(before, after)).toBe("查看已装配功法与研习");
  after.journey.main = null;
  expect(techniqueReceiptAction(before, after)).toBe("比较并装配新功法");
  expect(techniqueReceiptAction(after, after)).toBeUndefined();
});

it("战败回执只保留一份战报及伤势变化，不混入筑基概率", () => {
  const s = createCultivator("交锋", "wood");
  s.qiJourney.duel = { hp: 1, enemy: 100, turn: 0, effect: "" };
  const n = structuredClone(s);
  n.qiJourney.duel = null;
  n.injury = 1;
  n.qiJourney.last = "气势耗尽，退回山口。";
  n.log.unshift({ month: n.month, text: n.qiJourney.last, kind: "story" });
  const receipt = actionReceipt(s, n, { type: "qiJourney", action: "guard" });
  expect(receipt?.notes.filter((x) => x === n.qiJourney.last)).toHaveLength(1);
  expect(receipt?.notes.join()).not.toContain("突破把握");
  expect(receipt?.changes.find((x) => x.label === "伤势")?.after).toBe(1);
  expect(receipt?.next).toContain("疗伤");
  n.status = "dead";
  expect(
    actionReceipt(s, n, { type: "qiJourney", action: "guard" })?.next,
  ).not.toContain("疗伤");
});

it("摘要保留闭合引号且当次回答不被前置动作吞掉", () => {
  const text = "陆迟攥紧旧印：“要看绳。别追声音！”他指向山路。";
  expect(readingLead(text, 10, 1)).toEqual({
    lead: "陆迟攥紧旧印：“要看绳。别追声音！”",
    rest: "他指向山路。",
  });
  expect(dialogueLead("他收起图夹。沉默了一会。“我与你同行。”")).toBe(
    "我与你同行。",
  );
  const scene =
    "郁青认出暗记：“三点是救治。”青嶂翻开傀儡：“我的守阵符不会抽人。”";
  expect(dialogueLead(scene, "郁青")).toBe("三点是救治。");
  expect(dialogueLead(scene, "青嶂")).toBe("我的守阵符不会抽人。");
  // A name in an earlier sentence must not claim the next speaker's quote.
  expect(dialogueLead("郁青点头。温蘅说：“先回去。”", "郁青")).toBe("");
  expect(dialogueLead("郁青点头。温蘅说：“先回去。”", "温蘅")).toBe("先回去。");
});

it("脚印绕回原处后，山祠呈现误判、受潮的药包和归路", () => {
  let s = createCultivator("雾路", "wood", 42);
  for (const [i, action] of ([
    "inspect",
    "depart",
    "medicine",
    "prepare",
    "depart",
    "shortcut",
  ] as const).entries())
    s = dispatch(s, {
      id: `mist-${i}`,
      type: "adventure",
      action,
    });
  expect(s.adventure.ready).toBe(false);
  const scene = openingScene(s.adventure);
  expect(scene.lead).toContain("回药庐");
  expect(scene.shrineResult).toContain("同一个缺角的左鞋印");
  expect(scene.shrineResult).toContain("药末已黏成团");
  expect(scene.objects.find(object => object.id === "gate")?.options).toEqual([]);
});

it("开篇约期预估与公共命令的实际年月和所得一致，已处理节点不重复截断", () => {
  for (const [month, letter, visit, deadline] of [
    [0, false, false, 120],
    [10, false, false, 120],
    [13, false, false, 120],
    [25, true, false, 120],
    [22, true, false, 120],
    [118, true, true, 120],
  ] as const) {
    const s = createCultivator("约期", "wood", 42);
    s.adventure.step = "done";
    s.month = month;
    s.story.stage = month === 0 ? "unmet" : "waiting";
    s.story.deadline = deadline;
    s.memories.letter = letter;
    s.memories.visit = visit;
    const p = retreatPlan(s, "regular");
    const n = dispatch(s, {
      id: `retreat-${month}`,
      type: "advance",
      activity: "cultivate",
      months: p.batchMonths,
    });
    expect(n.month - s.month).toBe(p.batchMonths);
    expect(n.qi - s.qi).toBe(p.batchGain);
    expect(p.stopsForStory).toBe(true);
  }
});
