import { beforeAll, expect, it } from "vitest";
import { dispatch, migrateSave, validState, type State } from "../src/core";
import { reunionReceipt, departureReceipt } from "../src/foundation-journey/reunion";
import { foundationMapCheckpoint } from "../tools/foundation-sites-checkpoint";
import { journeyPlayer } from "../tools/foundation-journey-checkpoint";

let home: State;
beforeAll(() => { home = foundationMapCheckpoint(); }, 30000);

it("公共命令的分别重逢承接雪线与地图选择，保持约期、奖励、存读及重复拒绝", () => {
  const p = journeyPlayer(home);
  p.act({ kind: "mapPlan", plan: "public" });
  p.act({ kind: "contact", contact: "letters" });
  p.act({ kind: "depart" });
  expect(p.state.foundationJourney.last).not.toContain("护脉药");
  const away = p.state;
  p.act({ kind: "reunion" });
  expect(p.state).toBe(away);
  p.send({ type: "advance", activity: "work", months: 3 });
  const before = p.state;
  p.act({ kind: "reunion" });
  const after = p.state;
  expect(after.foundationJourney.whereabouts).toBe("returned");
  expect(after.foundationJourney.last).toContain("雪线缓坡");
  expect(after.foundationJourney.last).toContain("百年之外");
  expect(after.foundationJourney.last).toContain("轮值的药工");
  expect(after.social.bonded).toBe(false);
  expect(after.social.affection).toBe(Math.min(100, before.social.affection + 10));
  expect(after.study).toBe(Math.min(4, before.study + 1));
  expect([after.herbs, after.stones]).toEqual([before.herbs, before.stones]);
  expect(validState(after)).toBe(true);
  expect(migrateSave(JSON.parse(JSON.stringify(after)))).toEqual(after);
  expect(dispatch(after, { type: "foundationJourney", action: { kind: "reunion" }, id: "repeat-reunion" })).toBe(after);
});

it("只读回应区分求道意愿、隐私与路线，不替缺失历史补选项", () => {
  const s = structuredClone(home), h = s.foundationJourney.heroine;
  h.purpose = "private"; h.map = "detour";
  expect(reunionReceipt(s)).toContain("没有追问");
  expect(reunionReceipt(s)).toContain("多走这一截");
  expect(reunionReceipt(s)).not.toContain("百年之外");
  h.purpose = "strength";
  expect(reunionReceipt(s)).toContain("先回来，下回才有得试");
  s.foundationJourney.growth.routes.snow.choice = "swift";
  expect(reunionReceipt(s)).toContain("抢行的路不能直接交给背粮药工");
  s.foundationJourney.growth.routes.snow.choice = "";
  h.purpose = "none"; h.map = "none";
  const before = structuredClone(s);
  expect(reunionReceipt(s)).not.toMatch(/雪线|井边|公开图|多走这一截/);
  expect(s).toEqual(before);
});

it("分别只带走仍有效的共同药包，女性路线仍由尹照川讲自己的经历", () => {
  const s = structuredClone(home);
  s.foundationJourney.aid = true;
  expect(departureReceipt(s)).toContain("药还未用上");
  s.foundationJourney.aid = false;
  expect(departureReceipt(s)).not.toContain("药包");
  s.social.gender = "female";
  expect(reunionReceipt(s)).toContain("尹照川");
  expect(reunionReceipt(s)).not.toContain("苏婉宁");
  expect(departureReceipt(s)).toContain("值夜簿");
});
