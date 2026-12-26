import { expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dispatch, migrateSave } from "../src/core";
import { actionReceipt } from "../src/action-feedback";
import { retreatReturn } from "../src/retreat-return";
import { journeyPresentation } from "../src/foundation-journey/view";
import { routeCompanionPresent } from "../src/foundation-journey/presence";
import { foundationCompanionPresent } from "../src/foundation-journey/scene-performance";
import { journeyActionError } from "../src/foundation-journey/progression";
import { applyGrowth } from "../src/foundation-journey/growth";
const saved = () =>
  migrateSave(JSON.parse(
    readFileSync(
      new URL(
        "../docs/playtest-20261113/normal-save-month583.json",
        import.meta.url,
      ),
      "utf8",
    ),
  ));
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
it("取材同行回执与场上人物共用条件；离场、交图后或旧档未相识不召回人物", () => {
  const s = saved(),
    q = s.foundationJourney;
  s.stones = 20; // Fund the six-month cold-weather preparation in current units.
  q.location = "snow";
  q.heroine.map = "none";
  q.growth.routes.snow = {
    prepared: false,
    choice: "",
    processed: false,
    revisited: false,
  };
  expect(
    applyGrowth(s, { kind: "routePrepare", route: "snow", method: "training" }),
  ).toBe(true);
  expect(q.last).toContain("苏婉宁");
  expect(routeCompanionPresent(s)).toBe(true);
  expect(foundationCompanionPresent(s, "journey")).toBe(true);
  expect(foundationCompanionPresent(s, "board")).toBe(false);
  for (const whereabouts of ["away", "missing", "shelter"] as const) {
    q.whereabouts = whereabouts;
    expect(routeCompanionPresent(s)).toBe(false);
    q.growth.routes.snow.choice = "";
    applyGrowth(s, { kind: "routeChoose", route: "snow", choice: "swift" });
    expect(q.last).not.toContain("苏婉宁");
  }
  q.whereabouts = "home";
  q.heroine.map = "public";
  expect(routeCompanionPresent(s)).toBe(false);
  q.heroine.map = "none";
  q.heroine.meeting = "none";
  expect(routeCompanionPresent(s)).toBe(false);
});
it("到期重逢在现场出现，提前、异地和已死亡时不出现且不提交重逢", () => {
  const s=saved(), q=s.foundationJourney;
  q.whereabouts="away"; q.departedAt=s.month; q.reunion=false;
  expect(foundationCompanionPresent(s,"journey")).toBe(false);
  s.month+=3;
  const before=structuredClone(s);
  expect(foundationCompanionPresent(s,"journey")).toBe(true);
  expect(journeyPresentation(s).speaker).toBe("苏婉宁");
  expect(journeyPresentation(s).speech).toContain("回来了");
  expect(s).toEqual(before);
  q.location="snow";
  expect(foundationCompanionPresent(s,"journey")).toBe(false);
  q.location="home"; s.status="dead";
  expect(foundationCompanionPresent(s,"journey")).toBe(false);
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
