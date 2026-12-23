import { expect, it } from "vitest";
import { SAVE_VERSION } from "../src/save-version";
import { actionSound } from "../src/action-sound";
import {
  dispatch,
  migrateSave,
  repairShortLoopSave,
  roadError,
  roadGoal,
  validState,
  type Intent,
  type RoadAction,
  type State,
} from "../src/core";
import { shortLoopQuote } from "../src/short-loop/rules";
import { shortLoopView } from "../src/short-loop/view";
import commissionSave from "./fixtures/road-market-commission.json";
import cartSave from "./fixtures/road-market-cart-delivered.json";
import herbsSave from "./fixtures/road-market-herbs-delivered.json";
import verifySave from "./fixtures/road-market-verified.json";

// Frozen saves were recorded by driving a normal new character through the
// market in the built Electron app on 2026-11-09 (version 62). They keep the
// real browser paths, including the cart callback after save/reload.
const saves = {
  commission: migrateSave(commissionSave),
  cart: migrateSave(cartSave),
  herbs: migrateSave(herbsSave),
  verified: migrateSave(verifySave),
};

let n = 0;
function send(s: State, intent: Intent) {
  return dispatch(s, { ...intent, id: `fixture-${++n}` });
}
function road(s: State, action: RoadAction) {
  return send(s, { type: "road", action });
}

it("冻结的v62坊市存档迁移后通过校验且再次迁移无副作用", () => {
  for (const [name, save] of Object.entries(saves)) {
    expect(save.version, name).toBe(SAVE_VERSION);
    expect(validState(save), name).toBe(true);
    expect(migrateSave(save), name).toEqual(save);
    expect(repairShortLoopSave(save), name).toBe(save);
  }
});

it("委托中的冻结档给出可选护车与两条直接换图路线", () => {
  const s = saves.commission;
  expect(roadGoal(s)).toBe(
    "伤药已齐，可以交给郁青换图角。",
  );
  expect(roadError(s, "deliver")).toBe("");
  expect(roadError(s, "verify")).toBe("需要神识 6、心得 2");
  expect(shortLoopQuote(s, "accept:cart").error).toBe("");
  expect(shortLoopView(s).here.map((job) => job.id)).toContain("cart");

  const delivered = send(s, { type: "road", action: "deliver" });
  expect(validState(delivered)).toBe(true);
  expect(delivered.adventure.road.map).toBe(true);
  const invited = road(delivered, "invite");
  expect(roadGoal(invited)).toContain("在街口等你");
  expect(invited.adventure.road.result).toContain("咱们一道走");
  expect(delivered.herbs).toBe(0);
  expect(delivered.stones).toBe(s.stones);
  expect(delivered.month).toBe(s.month);
  expect(delivered.shortLoops.completed.cart).toBeUndefined();
  expect(shortLoopView(delivered).here.map((job) => job.id)).toEqual([
    "ledger",
    "sort",
  ]);

  const ready = structuredClone(s);
  ready.sense = 6;
  ready.study = 2;
  const verified = send(ready, { type: "road", action: "verify" });
  expect(validState(verified)).toBe(true);
  expect(verified.adventure.road.map).toBe(true);
  expect(verified.herbs).toBe(s.herbs);
  expect(verified.stones).toBe(s.stones);
  expect(verified.month).toBe(s.month);
  expect(verified.shortLoops.completed.cart).toBeUndefined();
});

it("护车完成后保留竹签记录与盘缠，并在回到坊市时回响", () => {
  const s = saves.cart;
  expect(s.adventure.road.map).toBe(true);
  expect(s.stones).toBe(saves.commission.stones + 10);
  expect(s.herbs).toBe(0);
  expect(s.shortLoops.completed.cart).toBe(1);
  expect(s.shortLoops.availableAt.cart).toBe(2);
  expect(s.shortLoops.last).toContain("竹签");

  expect(roadGoal(s)).toBe("航图补全了。可以邀郁青同行，去青嶂关看看。");
  expect(roadError(s, "deliver")).toBe("已拿到图角");
  expect(roadError(s, "verify")).toBe("已拿到图角");
  expect(shortLoopView(s).here.map((job) => job.id)).toEqual([
    "ledger",
    "sort",
  ]);
  expect(shortLoopQuote(s, "accept:cart").error).not.toBe("");
  expect(road(s, "deliver")).toBe(s);
  expect(road(s, "verify")).toBe(s);

  const away = road(s, "pass");
  expect(away.adventure.road.stage).toBe("pass");
  const back = road(away, "market");
  expect(back.month).toBe(s.month);
  expect(back.stones).toBe(s.stones);
  expect(back.herbs).toBe(s.herbs);
  // Assert the earned callback, not the editable staging prose around it.
  expect(back.adventure.road.result).toContain("渡口竹签");
  expect(back.adventure.road.result).toContain("那趟车多亏有人搭手");
});

it("长春诀续药兑现首册功法，补图后可不耗时走到青嶂药道", () => {
  const start = saves.commission;
  const intent = { type: "road", action: "preserveMedicine" } as const;
  expect(roadError(start, intent.action)).toContain("主修长春诀");
  expect(send(start, intent)).toBe(start);
  const prepared = send(start, { type: "learning", choice: "spring", equip: true });
  expect(prepared.journey.main).toBe("spring");
  const before = JSON.stringify(prepared);
  expect(roadError({ ...prepared, herbs: 1 }, intent.action)).toContain("灵草 2");
  const finished = send(prepared, intent);
  expect(JSON.stringify(prepared)).toBe(before);
  expect(finished.adventure.road.map).toBe(true);
  expect(finished.adventure.road.result).toContain("湿药根");
  expect(finished.herbs).toBe(prepared.herbs - 2);
  expect(finished.stones).toBe(prepared.stones);
  expect(finished.month).toBe(prepared.month);
  expect(finished.seed).toBe(prepared.seed);
  expect(actionSound(prepared, finished, intent)).toBe("medicine");
  expect(send(finished, intent)).toBe(finished);
  expect(migrateSave(JSON.parse(JSON.stringify(finished)))).toEqual(finished);
  const reached = road(finished, "pass");
  expect(validState(reached)).toBe(true);
  expect(reached.adventure.road.stage).toBe("pass");
  expect(reached.adventure.road.passed).toBe(false);
  expect(reached.expedition.accepted).toBe(false);
  expect(reached.adventure.road.obstacle).toBe("none");
  expect(roadError(reached, intent.action)).toBe("不在对应地点");
});

it("直接交灵草的冻结档不伪造护车记录，也没有竹签回响", () => {
  const s = saves.herbs;
  expect(s.adventure.road.map).toBe(true);
  expect(s.herbs).toBe(0);
  expect(s.stones).toBe(saves.commission.stones);
  expect(s.month).toBe(saves.commission.month);
  expect(s.shortLoops.completed).toEqual({});
  expect(s.shortLoops.availableAt.cart).toBeUndefined();
  expect(roadGoal(s)).toBe("航图补全了。可以邀郁青同行，去青嶂关看看。");
  expect(roadError(s, "deliver")).toBe("已拿到图角");
  expect(roadError(s, "verify")).toBe("已拿到图角");
  expect(shortLoopView(s).here.map((job) => job.id)).toEqual([
    "ledger",
    "sort",
  ]);
  expect(road(s, "deliver")).toBe(s);
  expect(road(s, "verify")).toBe(s);

  const back = road(road(s, "pass"), "market");
  expect(back.adventure.road.result).toBe(
    "郁青替你留着茶，问你山口的风是否还大。",
  );
  expect(back.adventure.road.result).not.toContain("竹签");
});

it("辨药完成的冻结档保留灵草与神识心得，也没有竹签回响", () => {
  const s = saves.verified;
  expect(s.adventure.road.map).toBe(true);
  expect(s.herbs).toBe(4);
  expect(s.sense).toBe(6);
  expect(s.study).toBe(4);
  expect(s.stones).toBe(saves.commission.stones);
  expect(s.month).toBe(5);
  expect(s.shortLoops.completed).toEqual({});
  expect(roadGoal(s)).toBe("航图补全了。可以邀郁青同行，去青嶂关看看。");
  expect(roadError(s, "deliver")).toBe("已拿到图角");
  expect(roadError(s, "verify")).toBe("已拿到图角");
  expect(shortLoopView(s).here.map((job) => job.id)).toEqual([
    "ledger",
    "sort",
  ]);
  expect(road(s, "deliver")).toBe(s);
  expect(road(s, "verify")).toBe(s);

  const back = road(road(s, "pass"), "market");
  expect(back.stones).toBe(s.stones);
  expect(back.herbs).toBe(s.herbs);
  expect(back.adventure.road.result).toBe(
    "郁青替你留着茶，问你山口的风是否还大。",
  );
  expect(back.adventure.road.result).not.toContain("竹签");
});

it.each([
  ["partWater", "wakeShard", "scaleDew"],
  ["freeShoots", "splitCone", "basketPin"],
  ["nurseRoots", "seedShell", "roots"],
] as const)("两处亲历合用救回湿药 · %s", (action, first, second) => {
  const s = structuredClone(saves.commission);
  s.qiJourney.traces = [first];
  s.adventure.rescueChoice = "supplies";
  expect(road(s, action)).toBe(s);
  if (second === "roots") s.adventure.rescueChoice = second;
  else s.qiJourney.traces.push(second);
  const n = road(s, action);
  expect(n.adventure.road.map).toBe(true);
  expect(n).toMatchObject({ seed:s.seed, month:s.month, herbs:s.herbs, stones:s.stones });
  expect(migrateSave(structuredClone(n))).toEqual(n);
  expect(road(n, action)).toBe(n);
  expect(road(n, "deliver")).toBe(n);
  const elsewhere = structuredClone(s);
  elsewhere.adventure.road.stage = "home";
  expect(road(elsewhere,action)).toBe(elsewhere);
});
