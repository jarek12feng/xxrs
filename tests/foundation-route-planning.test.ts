import { actionReceipt } from "../src/action-feedback";
import { journeyOptions } from "../src/foundation-journey/view";
import { beforeAll, expect, it } from "vitest";
import { dispatch, migrateSave, validState, type State } from "../src/core";
import { estateSnowDepartureCheckpoint } from "../tools/estate-snow-checkpoint";
import { journeyPlayer } from "../tools/foundation-journey-checkpoint";
import { applyGrowth, growthQuote } from "../src/foundation-journey/growth";
import { snowPreparationPlan } from "../src/estate-life/snow-planning";
import { snowHerbSaving } from "../src/foundation-journey/fieldcraft";
import { formatStones } from "../src/economy";
let departure: State;
beforeAll(() => {
  departure = estateSnowDepartureCheckpoint();
}, 30000);
const action = {
  kind: "routePrepare",
  route: "snow",
  method: "supplies",
} as const;
it("lists only the actual resource shortfall for route supplies", () => {
  const p = journeyPlayer(departure);
  p.act({ kind: "travel", destination: "snow" });
  const game = structuredClone(p.state);
  game.stones = 200;
  game.herbs = 9;
  game.workshop.ward = 0;
  const quote = growthQuote(game, action);
  expect(quote.error).toContain("还缺护脉丹 1。");
  expect(quote.error).not.toContain("灵石");
  expect(quote.error).not.toContain("贡献");
});
it("行前比较只读，目的地报价与真正抵达后的四种准备一致", () => {
  const before = structuredClone(departure),
    plan = snowPreparationPlan(departure);
  const p = journeyPlayer(departure);
  p.act({ kind: "travel", destination: "snow" });
  for (const item of plan.methods) {
    const actual = growthQuote(p.state, { ...action, method: item.method });
    expect([
      item.quote.stones,
      item.quote.herbs,
      item.quote.ward,
      item.quote.months,
    ]).toEqual([actual.stones, actual.herbs, actual.ward, actual.months]);
  }
  expect(departure).toEqual(before);
  expect(plan.methods.map((x) => x.quote.months)).toEqual([1, 1, 6, 1]);
});
it("只有完成药谷护药才省一份辅草，不叠加、不影响其他准备；拒绝缺料与重复结算", () => {
  const p = journeyPlayer(departure);
  p.act({ kind: "travel", destination: "snow" });
  const s = structuredClone(p.state);
  for (const step of s.qiJourney.preparations) step.medicine = 0;
  expect(snowHerbSaving(s)).toBe(0);
  expect(growthQuote(s, action).herbs).toBe(2);
  s.qiJourney.preparations[0]!.medicine = 2;
  expect(growthQuote(s, action).herbs).toBe(2);
  s.qiJourney.preparations[0]!.medicine = 3;
  s.workshop.ward = 1;
  s.herbs = 1;
  expect(growthQuote(s, action).herbs).toBe(1);
  for (const step of s.qiJourney.preparations) step.medicine = 3;
  expect(growthQuote(s, action).herbs).toBe(1);
  expect(growthQuote(s, { ...action, method: "service" }).stones).toBe(300);
  expect(growthQuote(s, { ...action, route: "estate" }).herbs).toBe(3);
  const poor = structuredClone(s);
  poor.herbs = 0;
  const command = {
    type: "foundationJourney",
    action,
    id: "fieldcraft",
  } as const;
  expect(dispatch(poor, command)).toBe(poor);
  const n = dispatch(s, command);
  expect(validState(n)).toBe(true);
    expect(migrateSave(JSON.parse(JSON.stringify(n)))).toEqual(n);
    expect(n.herbs).toBe(0);
  expect(n.workshop.ward).toBe(0);
  expect(n.stones).toBe(s.stones - 20);
  expect(n.month).toBe(s.month + 1);
  expect(n.foundationJourney.last).toContain("辅草由2减为1");
  expect(dispatch(n, { ...command, id: "repeat" })).toBe(n);
  expect(dispatch(s, command)).toEqual(n);
});
it.each(["service", "training"] as const)(
  "同一真实行装可走%s整备—取材—炼化—返程，保存后不重发奖励",
  (method) => {
    const p = journeyPlayer(departure);
    p.act({ kind: "travel", destination: "snow" });
    const before = p.state,
      quote = growthQuote(before, { ...action, method });
    expect(quote.error).toBe("");
    p.act({ ...action, method });
    expect(p.state.month).toBe(before.month + quote.months);
    p.act({ kind: "routeChoose", route: "snow", choice: "careful" });
    p.fight("deer");
    p.act({ kind: "routeProcess", route: "snow", method: "self" });
    expect(p.state.foundationJourney.growth.routes.snow.processed).toBe(true);
    expect(validState(p.state)).toBe(true);
    const saved = migrateSave(JSON.parse(JSON.stringify(p.state)));
    expect(saved).toEqual(p.state);
    expect(
      dispatch(saved, {
        type: "foundationJourney",
        action: { kind: "routeProcess", route: "snow", method: "self" },
        id: "repeat-process",
      }),
    ).toBe(saved);
    p.act({ kind: "travel", destination: "home" });
    expect(p.state.foundationJourney.location).toBe("home");
  },
);

it("取材服务的按钮金额与实际结算报价一致", () => {
  for (const route of ["estate", "snow", "frontier"] as const) {
    const s = structuredClone(departure);
    s.foundationJourney.location = route;
    s.foundationJourney.cultivation = 200;
    const p = s.foundationJourney.growth.routes[route];
    p.prepared = false;
    const prepare = journeyOptions(s,"journey").find(o => o.action.kind === "routePrepare" && o.action.method === "service")!;
    expect(prepare.label).toContain(`灵石 ${formatStones(growthQuote(s,{kind:"routePrepare",route,method:"service"}).stones)}、`);
    p.prepared = true; p.choice = "careful"; p.processed = false;
    s.foundationJourney.won.push({estate:"salamander",snow:"deer",frontier:"frontier"}[route] as "salamander"|"deer"|"frontier");
    const process = journeyOptions(s,"journey").find(o => o.action.kind === "routeProcess" && o.action.method === "service")!;
    expect(process.label).toContain("灵石 2 中品 80 下品、");
  }
});

it.each([false, true])("处理药心按是否已经凝练交代成长，原有主材经历保留 (%s)", (refined) => {
  const s = structuredClone(departure);
  const q = s.foundationJourney;
  q.location = "estate";
  q.cultivation = 232;
  q.growth.refined = refined;
  q.heroine.route = refined ? "snow" : "none";
  Object.assign(q.growth.routes.estate, {prepared:true, choice:"careful", processed:false});
  q.won.push("salamander");
  s.herbs = 6;
  s.stones = 40;
  const before = structuredClone(s);
  const action = {kind:"routeProcess",route:"estate",method:"self"} as const;
  expect(applyGrowth(s,action)).toBe(true);
  expect(actionReceipt(before, s, {type:"foundationJourney", action})?.title).toBe(refined ? "药庄收功 · 药心已调和" : "药庄收功 · 灵元初凝");
  expect(q.growth.refined).toBe(true);
  expect(q.last.includes("灵元凝练已成")).toBe(!refined);
  expect(q.heroine.route).toBe(refined ? "snow" : "estate");
  expect([s.herbs,s.stones]).toEqual([0,0]);
});


it.each(["careful", "swift"] as const)("药庄在选定 %s 前展示实际订单报酬", choice => {
  const s = structuredClone(departure);
  s.foundationJourney.location = "estate";
  s.foundationJourney.cultivation = 232;
  const route = s.foundationJourney.growth.routes.estate;
  Object.assign(route, {prepared:true, choice:""});
  const option = journeyOptions(s, "journey").find(o => o.action.kind === "routeChoose" && o.action.choice === choice)!;
  route.choice = choice;
  const reward = growthQuote(s, {kind:"routeRevisit",route:"estate"}).settlement.reward.stones;
  expect(option.label).toContain(`回访订单 ${reward} 灵石`);
});

it.each([
  { inner: false, cost: 8, refined: false },
  { inner: true, cost: 6, refined: true },
])("借师门丹房按身份报价，贡献不足时给出师门途径，借炉后保留初炼或既有成果 ($cost)", ({ inner, cost, refined }) => {
  const s = structuredClone(departure);
  const q = s.foundationJourney;
  s.journey.branch = "dan";
  s.recognition.innerMonth = inner ? s.month : null;
  q.location = "estate";
  q.cultivation = 232;
  q.growth.refined = refined;
  q.heroine.route = refined ? "snow" : "none";
  Object.assign(q.growth.routes.estate, { prepared: true, choice: "careful", processed: false });
  if (!q.won.includes("salamander")) q.won.push("salamander");
  const action = { kind: "routeProcess", route: "estate", method: "sect" } as const;
  s.journey.contribution = cost - 2;
  const option = journeyOptions(s, "journey").find(row => row.action.kind === "routeProcess" && row.action.method === "sect")!;
  expect(option.label).toContain(`需贡献 ${cost}、1 月`);
  expect(option.error).toContain("还差 2。可接师门差事");
  expect(applyGrowth(s, action)).toBe(false);
  s.journey.contribution = cost;
  const original = [s.stones, s.herbs, q.cultivation];
  expect(applyGrowth(s, action)).toBe(true);
  expect(s.journey.contribution).toBe(0);
  expect([s.stones, s.herbs, q.cultivation]).toEqual(original);
  expect(q.last).toContain("凭门籍借了丹房");
  expect(q.last.includes("灵元凝练已成")).toBe(!refined);
  expect(q.heroine.route).toBe(refined ? "snow" : "estate");
  expect(applyGrowth(s, action)).toBe(false);
});
