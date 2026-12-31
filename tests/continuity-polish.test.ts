import { expect, it } from "vitest";
import { afterMap as saved } from "./realm-fixtures";
import { dispatch } from "../src/core";
import { actionReceipt } from "../src/action-feedback";
import { retreatReturn } from "../src/retreat-return";
import { journeyPresentation } from "../src/foundation-journey/view";

import { journeyActionError } from "../src/foundation-journey/progression";

it("实际归来存档的人物对白回应交图、联络与重逢，不回退到核图", () => {
  const s = saved(),
    before = structuredClone(s);
  expect(journeyPresentation(s).speech).toMatch(/图总算交出去了.*捎封信/);
  expect(journeyPresentation(s).body).toContain("交好的路图");
  expect(s).toEqual(before);
  s.foundationJourney.contact = "letters";
  expect(journeyPresentation(s).speech).toContain("药队递信");
  s.foundationJourney.reunion = true;
  expect(journeyPresentation(s).speech).toContain("旧图");
  s.foundationJourney.epilogue = true;
  expect(journeyPresentation(s).speech).toContain("窗边那张图");
  expect(journeyPresentation(s).body).not.toContain("今夜");
  expect(journeyPresentation(s).body).toContain("长风归流阵归来");
});
it("真实一年闭关回执承接已学手法，确定性重放且不伪造来信奖励", () => {
  const s = saved();
  const intent = {
    type: "advance",
    activity: "cultivate",
    months: 12,
  } as const;
  const command = { ...intent, id: "continuity-retreat" };
  const next = dispatch(s, command);
  expect(next.month - s.month).toBe(12);
  expect(dispatch(structuredClone(s), command)).toEqual(next);
  expect(next.stones).toBe(s.stones);
  expect(next.herbs).toBe(s.herbs);
  const before = structuredClone(next);
  expect(actionReceipt(s, next, intent)?.notes.join()).toContain(
    "寒髓晶的处理法",
  );
  expect(actionReceipt(s, next, intent)?.notes.join()).not.toContain(
    "行路准备耗时一月",
  );
  expect(actionReceipt(s, next, intent)?.returnImpression).toContain(
    "寒髓晶的处理法",
  );
  expect(next).toEqual(before);
  expect(retreatReturn(s, { ...next, status: "dead" })).toEqual([]);
  expect(retreatReturn(s, { ...next, month: s.month + 11 })).toEqual([]);
  const unknown = structuredClone(next);
  unknown.estateLife.packing = false;
  unknown.estateLife.completed.escort = 0;
  unknown.foundationJourney.heroine.map = "none";
  expect(retreatReturn(s, unknown).join()).not.toMatch(/封药|护运签|交接过/);
});
it("古道内侧回讯后由程砚接待，首批补给送达后不再说尚未送入", () => {
  const s=saved(), q=s.foundationJourney;
  q.location="frontier"; q.rescue=2;
  expect(journeyPresentation(s).speaker).toBe("程砚");
  q.won.push("frontier");
  q.heroine.supplied = false;
  expect(journeyPresentation(s).body).toContain("还等着补给");
  q.heroine.supplied = true;
  expect(journeyPresentation(s).body).toContain("第一批补给已");
  expect(journeyPresentation(s).body).not.toContain("补给却快用尽");
});

it("古道事故的提示随角色经历改变，独立研习不要求报讯", () => {
  const s = saved(), q = s.foundationJourney;
  q.location = "frontier";
  s.secretPact.trial = "complete";
  s.stones = 40;
  q.cultivation = 300;
  const report = () => journeyActionError(s, {kind:"report"});
  expect(report()).toContain("400");
  q.cultivation = 400;
  expect(report()).toContain("重逢");
  q.reunion = true;
  expect(report()).toContain("探路计划");
  expect(journeyActionError(s, {kind:"steadyStudy", method:"practice"})).toBe("");
  q.heroine.expedition = true;
  expect(report()).toBe("");
});
