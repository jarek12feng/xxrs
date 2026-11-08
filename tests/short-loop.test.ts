import { createCultivator as createGame } from "../tools/cultivator-fixture";
import { expect, it } from "vitest";
import { dispatch, migrateSave, validState, type State } from "../src/core";
import { SAVE_VERSION } from "../src/save-version";
import { freshShortLoops, validShortLoops } from "../src/short-loop/state";
import { shortLoopQuote, runShortLoop } from "../src/short-loop/rules";
import { loopDefs } from "../src/short-loop/content";
import { shortLoopView } from "../src/short-loop/view";
const ids = loopDefs.map((d) => d.id);
let n = 0;
const send = (s: State, action: Parameters<typeof runShortLoop>[1]) =>
  dispatch(s, { id: `loop-${++n}`, type: "shortLoop", action });
function market() {
  const s = createGame("坊市短工", "wood", 42, "insightful", "male");
  Object.assign(s.adventure, {
    step: "done",
    clue: true,
    method: "medicine",
    ready: true,
    attempts: 1,
    rescueChoice: "supplies",
  });
  s.adventure.road.stage = "market";
  s.adventure.road.thanked = true;
  s.adventure.road.met = true;
  s.adventure.road.commission = true;
  return s;
}
it("接一桩、走完两步、领报酬，活计随即可以再接", () => {
  const start = market();
  const month = start.month;
  const took = send(start, "accept:ledger");
  expect(took.shortLoops.work).toEqual({ def: "ledger", step: 0, strain: 0 });
  expect(took.shortLoops.last).toContain("兴和堂");
  const first = send(took, "step:ledger:source");
  expect(first.shortLoops.work).toEqual({ def: "ledger", step: 1, strain: 0 });
  expect(first.month).toBe(month + 1);
  const done = send(first, "step:ledger:omit");
  expect(done.shortLoops.work).toBeNull();
  expect(done.shortLoops.completed.ledger).toBe(1);
  expect(done.stones).toBe(took.stones + 6);
  expect(done.study).toBe(took.study + 1);
  expect(done.shortLoops.last).toContain("药单誊清");
  expect(shortLoopQuote(done, "accept:ledger").error).toBe("");
  expect(validState(done)).toBe(true);
});
it("冒险那一步省掉一月，稳妥一路多花一月；心得至多补到四点", () => {
  const start = market();
  const took = send(start, "accept:ledger");
  const fast = send(took, "step:ledger:guess");
  expect(fast.month).toBe(took.month);
  expect(fast.shortLoops.work?.strain).toBe(2);
  const done = send(fast, "step:ledger:omit");
  expect(done.month).toBe(start.month + 1);
  expect(done.stones).toBe(took.stones + 6);
  const capped = market();
  capped.study = 4;
  let s = send(capped, "accept:ledger");
  s = send(s, "step:ledger:source");
  s = send(s, "step:ledger:omit");
  expect(s.study).toBe(4);
  expect(s.stones).toBe(capped.stones + 6);
});
it("护车失手不发工钱且带伤，账房失手不添伤势", () => {
  const start = market();
  let s = send(start, "accept:cart");
  s = send(s, "step:cart:rush");
  s = send(s, "step:cart:squeeze");
  expect(s.shortLoops.work).toBeNull();
  expect(s.stones).toBe(start.stones);
  expect(s.injury).toBe(start.injury + 1);
  expect(s.shortLoops.last).toContain("伤势+1");
  let desk = send(market(), "accept:ledger");
  desk = send(desk, "step:ledger:guess");
  desk = send(desk, "step:ledger:fill");
  expect(desk.injury).toBe(0);
});
it("压力到五就失手：不发报酬、不留活计，也不改已完成次数", () => {
  let s = send(market(), "accept:ledger");
  s = send(s, "step:ledger:guess");
  expect(s.shortLoops.work?.strain).toBe(2);
  const before = s.stones;
  s = send(s, "step:ledger:fill");
  expect(s.shortLoops.work).toBeNull();
  expect(s.shortLoops.completed.ledger ?? 0).toBe(0);
  expect(s.stones).toBe(before);
  expect(s.shortLoops.last).toContain("对不上");
});
it("不在坊市、手头有活、选错步骤都会给出可见原因", () => {
  const away = createGame("行路", "wood", 42, "insightful", "male");
  expect(shortLoopQuote(away, "accept:ledger").error).toContain("坊市");
  const s = market();
  expect(shortLoopQuote(s, "step:ledger:source").error).toContain("没有接下");
  const took = send(s, "accept:ledger");
  expect(shortLoopQuote(took, "accept:sort").error).toContain("手头还有");
  expect(shortLoopQuote(took, "step:ledger:fill").error).toContain("做不了");
  const cooling = structuredClone(took);
  cooling.shortLoops.availableAt.ledger = cooling.month + 6;
  cooling.shortLoops.work = null;
  expect(shortLoopQuote(cooling, "accept:ledger").error).toContain("第");
});
it("护车是郁青委托里的必经一段：未接委托只列不接，接下才派得出", () => {
  const before = market();
  before.adventure.road.commission = false;
  expect(shortLoopQuote(before, "accept:cart").error).toContain("委托");
  expect(
    shortLoopView(before).here.find((job) => job.id === "cart")?.locked,
  ).toContain("委托");
  expect(shortLoopQuote(market(), "accept:cart").error).toBe("");
});
it("交还活计不领工钱，也不占用手头", () => {
  const took = send(market(), "accept:cart");
  const left = send(took, "leave");
  expect(left.shortLoops.work).toBeNull();
  expect(left.stones).toBe(took.stones);
  expect(left.shortLoops.last).toContain("交还");
  expect(shortLoopQuote(left, "accept:cart").error).toBe("");
});
it("同一命令不重放，视图只读不改状态", () => {
  const s = send(market(), "accept:ledger");
  const again = dispatch(s, { id: `loop-${n}`, type: "shortLoop", action: "leave" });
  expect(again).toBe(s);
  const before = JSON.stringify(s);
  const view = shortLoopView(s);
  expect(view.active?.options).toHaveLength(2);
  expect(view.here.map((j) => j.id)).toEqual(ids);
  expect(JSON.stringify(s)).toBe(before);
});
it("v60 旧档迁到 v61 时补上空的短差记录，原有进度不变", () => {
  const old = { ...market(), version: 60 } as unknown as State;
  delete (old as unknown as Record<string, unknown>).shortLoops;
  const next = migrateSave(old);
  expect(next.version).toBe(SAVE_VERSION);
  expect(next.shortLoops).toEqual(freshShortLoops());
  expect(next.stones).toBe(old.stones);
  expect(validState(next)).toBe(true);
  expect(() =>
    migrateSave({ ...market(), shortLoops: { work: null } }),
  ).toThrow();
});
it("存档校验拒绝不认识或越界的短差记录", () => {
  expect(validShortLoops(freshShortLoops(), ids)).toBe(true);
  expect(validShortLoops({ ...freshShortLoops(), work: { def: "nope", step: 0, strain: 0 } }, ids)).toBe(false);
  expect(validShortLoops({ ...freshShortLoops(), work: { def: "ledger", step: -1, strain: 0 } }, ids)).toBe(false);
  expect(validShortLoops({ ...freshShortLoops(), completed: { ledger: -1 } }, ids)).toBe(false);
});
