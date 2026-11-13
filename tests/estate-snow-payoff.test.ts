import { beforeAll, expect, it } from "vitest";
import { dispatch, migrateSave, validState, type State } from "../src/core";
import { estateSnowCheckpoint } from "../tools/estate-snow-checkpoint";
import { growthQuote } from "../src/foundation-journey/growth";
import { journeyOptions } from "../src/foundation-journey/view";
import { snowSupplyView } from "../src/estate-life/expedition";
import { estateRelationship } from "../src/estate-life/rules";
let earned: State;
beforeAll(() => {
  earned = estateSnowCheckpoint();
  expect(earned.estateLife.packing).toBe(true);
}, 30000);
const action = { kind: "routeProcess", route: "snow", method: "self" } as const;
it("实际护运求教、雪线取材后用封药省草：报价、界面、结算与存读一致且不重复发奖", () => {
  const before = structuredClone(earned);
  const quote = growthQuote(earned, action);
  expect(quote.error).toBe("");
  expect(quote.herbs).toBe(4);
  expect(
    journeyOptions(earned, "journey").find(
      (x) => x.action.kind === "routeProcess" && x.action.method === "self",
    )?.label,
  ).toContain("灵草 4");
  expect(snowSupplyView(earned)?.processing[0]?.quote).toEqual(quote);
  const command = {
    type: "foundationJourney",
    action,
    id: "snow-payoff",
  } as const;
  const n = dispatch(earned, command);
  expect(n.herbs).toBe(earned.herbs - 4);
  expect(n.stones).toBe(earned.stones - 40);
  expect(n.month).toBe(earned.month + 2);
  expect(n.foundationJourney.last).toContain("辅草由6减为4");
  expect(n.foundationJourney.growth.routes.snow.processed).toBe(true);
  expect(validState(n)).toBe(true);
  expect(migrateSave(JSON.parse(JSON.stringify(n)))).toEqual(n);
  expect(dispatch(n, command)).toBe(n);
  expect(dispatch(n, { ...command, id: "snow-payoff-again" })).toBe(n);
  expect(dispatch(earned, command)).toEqual(n);
  expect(earned).toEqual(before);
  expect(snowSupplyView(n)?.processing).toEqual([]);
  expect(snowSupplyView(n)?.milestone.title).toBe("寒髓已入灵元");
});
it("未学仍可正常处理，封药不减委托价、不减其他路线，不虚构手法使用历史", () => {
  const plain = structuredClone(earned);
  plain.estateLife.packing = false;
  expect(growthQuote(plain, action).herbs).toBe(6);
  expect(growthQuote(earned, { ...action, method: "service" }).stones).toBe(280);
  expect(growthQuote(earned, { ...action, route: "estate" }).herbs).toBe(6);
  const n = dispatch(plain, {
    type: "foundationJourney",
    action,
    id: "plain-snow",
  });
  expect(n.foundationJourney.growth.routes.snow.processed).toBe(true);
  expect(n.foundationJourney.last).not.toContain("辅草由6减为4");
  const paid = dispatch(earned, {
    type: "foundationJourney",
    action: { ...action, method: "service" },
    id: "paid-snow",
  });
  expect(paid.foundationJourney.growth.routes.snow.processed).toBe(true);
  expect(paid.foundationJourney.last).not.toContain("辅草由6减为4");
  expect(estateRelationship(paid)).not.toContain("你用");
});
it("未取材只显示期待，返回药庄只显示所得，不允许隔地处理；资源不足不部分结算", () => {
  const away = structuredClone(earned);
  away.foundationJourney.location = "estate";
  expect(snowSupplyView(away)?.processing).toEqual([]);
  expect(estateRelationship(away)).toContain("寒髓晶");
  expect(
    dispatch(away, { type: "foundationJourney", action, id: "away" }),
  ).toBe(away);
  const poor = structuredClone(earned);
  poor.herbs = 3;
  expect(
    dispatch(poor, { type: "foundationJourney", action, id: "poor" }),
  ).toBe(poor);
  expect(snowSupplyView(poor)?.processing[0]?.error).toBeTruthy();
  const unknown = structuredClone(earned);
  unknown.foundationJourney.won = unknown.foundationJourney.won.filter(
    (x) => x !== "deer",
  );
  expect(snowSupplyView(unknown)?.milestone.title).toContain("此行所求");
  expect(snowSupplyView(unknown)?.processing).toEqual([]);
});
