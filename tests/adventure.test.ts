import { createCultivator as createGame } from "../tools/cultivator-fixture";
import { expect, it } from "vitest";
import { actionReceipt } from "../src/action-feedback";
import { rescuePreviewText } from "../src/scene2d/opening";
import {
  dispatch,
  migrateSave,
  validState,
  type State,
  type AdventureAction,
} from "../src/core";
let sequence = 0;
function act(s: State, action: AdventureAction) {
  const before = structuredClone(s);
  const n = dispatch(s, {
    id: `story-${++sequence}`,
    type: "adventure",
    action,
  });
  expect(s).toEqual(before);
  expect(validState(n)).toBe(true);
  return n;
}
function ready(method: "medicine" | "guide" | "ward") {
  let s = createGame("旅人", "wood");
  for (const action of [
    "inspect",
    "depart",
    method,
    "prepare",
    "depart",
    "trail",
  ] as AdventureAction[])
    s = act(s, action);
  return s;
}
it.each(["medicine", "guide", "ward"] as const)(
  "completes %s rescue with distinct outcome, one reward and no monthly grind",
  (method) => {
    let s = ready(method);
    const money = s.stones;
    s = act(s, "challenge");
    expect(s.adventure.step).toBe("home");
    expect(s.adventure.result).toContain(
      { medicine: "药气顺着阵纹散开", guide: "陆迟牵绳", ward: "等余音落尽才换气" }[method],
    );
    s = act(s, "return");
    expect(s.stones).toBe(money + 12);
    expect(s.month).toBe(0);
    if (method === "medicine") expect(s.study).toBe(1);
    if (method === "guide") expect(s.sense).toBe(4);
    if (method === "ward") expect(s.foundation).toBe(2);
    expect(s.story).toEqual(createGame("旅人", "wood").story);
    expect(act(s, "return")).toBe(s);
  },
);
it("requires a clue, permits failure, and supports informed recovery", () => {
  let s = createGame("客", "wood");
  expect(act(s, "depart")).toBe(s);
  s = act(s, "inspect");
  s = act(s, "depart");
  s = act(s, "depart");
  s = act(s, "trail");
  s = act(s, "challenge");
  expect(s.adventure.step).toBe("shrine");
  expect(s.adventure.attempts).toBe(1);
  expect(s.adventure.clue).toBe(true);
  s = act(s, "retreat");
  s = act(s, "guide");
  s = act(s, "rush");
  expect(s.adventure.ready).toBe(false);
  expect(s.adventure.result).toContain("陆迟");
  expect(s.adventure.result).not.toContain("温蘅");
  s = act(s, "prepare");
  s = act(s, "depart");
  s = act(s, "trail");
  s = act(s, "challenge");
  expect(s.adventure.step).toBe("home");
});
it("wrong route disrupts preparation but never erases the clue", () => {
  let s = ready("ward");
  s = act(s, "retreat");
  s = act(s, "depart");
  s = act(s, "shortcut");
  expect(s.adventure.ready).toBe(false);
  expect(s.adventure.clue).toBe(true);
  expect(act(s, "challenge").adventure.step).toBe("shrine");
});
it("只结算最终选定的救援方法，走错路先对暗号，错答不得入阵", () => {
  const start = createGame("晚棠", "wood");
  let s = act(act(start, "inspect"), "depart");
  expect(rescuePreviewText(s, "ward")).toContain("根基 +2");
  s = act(act(s, "ward"), "prepare");
  expect(rescuePreviewText(s, "medicine")).toContain("替换护体");
  s = act(act(s, "medicine"), "prepare");
  expect(rescuePreviewText(s, "guide")).toContain("替换避瘴药");
  s = act(s, "guide");
  expect(s.adventure.ready).toBe(false);
  expect(act(s, "signal")).toBe(s);
  const wood = act(act(s, "prepare"), "depart");
  s = act(wood, "shortcut");
  expect(actionReceipt(wood, s, {type:"adventure",action:"shortcut"})?.scene?.unlocks.join("")).toContain("与陆迟重试");
  expect(s.adventure.ready).toBe(false);
  s = act(s, "tighten");
  expect(s.adventure.ready).toBe(false);
  expect(act(s, "confront")).toBe(s);
  const recovered = act(migrateSave(s), "signal");
  expect(recovered.adventure).toMatchObject({step:"shrine", ready:true, method:"guide", attempts:0});
  expect(act(recovered, "signal")).toBe(recovered);
  expect(act(recovered, "tighten")).toBe(recovered);
  expect(act(recovered, "confront").adventure.rescue?.turn).toBe(0);
  const done = act(act(recovered, "challenge"), "return");
  expect(done).toMatchObject({foundation:start.foundation, study:start.study, sense:start.sense+1, month:start.month, seed:start.seed});
  expect(act(done, "return")).toBe(done);
});
it.each(["medicine", "ward"] as const)("没有归绳不能凭空接应，%s 仍需回药庐", method => {
  const s = act(act(act(ready(method), "retreat"), "depart"), "shortcut");
  expect(act(s, "signal")).toBe(s);
  expect(act(s, "tighten")).toBe(s);
});
it("准备预览和归来所得均按实际可增长的余量显示", () => {
  const full = { ...ready("medicine"), study:4 };
  expect(rescuePreviewText(full, "medicine")).toContain("辨药心得已满");
  const done = act(act(full, "challenge"), "return");
  expect(done.study).toBe(4);
  expect(done.adventure.result).toContain("辨药心得已满");
  const one = { ...ready("ward"), foundation:23 };
  expect(rescuePreviewText(one, "ward")).toContain("根基 +1");
  expect(act(act(one, "challenge"), "return").foundation).toBe(24);
});
it("preserves scene through saves and ordinary actions; honors pending events and command ids", () => {
  const s = ready("medicine");
  expect(migrateSave(s)).toEqual(s);
  const command = {
    id: "one-rescue",
    type: "adventure",
    action: "challenge",
  } as const;
  const n = dispatch(s, command);
  expect(dispatch(n, command)).toBe(n);
  const advanced = dispatch(s, {
    id: "one-month",
    type: "advance",
    activity: "work",
    months: 1,
  });
  expect(advanced.adventure).toEqual(s.adventure);
  const pending = dispatch(createGame("客", "wood"), {
    id: "meeting",
    type: "advance",
    activity: "work",
    months: 3,
  });
  expect(act(pending, "inspect")).toBe(pending);
});
it("migrates v5 without rewriting progress or forcing the new adventure", () => {
  const current = ready("guide");
  const { adventure: _, ...old } = current;
  const raw = { ...old, version: 5 };
  const s = migrateSave(raw);
  expect(s.adventure.step).toBe("invitation");
  expect(s.story).toEqual(current.story);
  expect(s.social).toEqual(current.social);
  expect(s.stones).toBe(current.stones);
  expect(act(s, "enter").adventure.step).toBe("ferry");
  expect(() => migrateSave({ ...raw, qi: -10 })).toThrow();
});
