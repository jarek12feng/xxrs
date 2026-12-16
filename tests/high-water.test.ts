import { beforeAll, expect, it } from "vitest";
import {
  createGame,
  dispatch,
  migrateSave,
  validState,
  type State,
  type Intent,
} from "../src/core";
import { actionReceipt } from "../src/action-feedback";
import { foundationStep } from "../tools/foundation-playthrough";
import {
  floodMail,
  floodOpening,
  floodRoad,
  type FloodAction,
} from "../src/qi-journey/high-water";
import { passagePlan } from "../src/qi-journey/passage";
import { qiPower, qiQuote } from "../src/qi-journey/rules";
import { messageStatus } from "../src/correspondence/rules";

let serial = 0;
function play(s: State, c: Intent) {
  const out = dispatch(s, { ...c, id: "flood-" + ++serial });
  if (out === s || !validState(out) || serial > 1500)
    throw new Error(JSON.stringify([s.month, c, out.qiJourney.highWater]));
  return out;
}
function wait(s: State, end: number) {
  while (s.month < end || s.pending)
    s = play(
      s,
      s.pending
        ? foundationStep(s)
        : { type: "advance", activity: "work", months: 1 },
    );
  return s;
}
const action = (a: FloodAction) =>
  ({ type: "qiJourney", action: a, id: "road-work" }) as const;
const news = (s: State) =>
  s.correspondence.letters.filter((l) => l.id.startsWith("flood:"));
let first: State, active: State;
beforeAll(() => {
  let s = createGame("过涧", "wood", 42, "insightful", "female");
  while (!s.qiJourney.cultivation.middle) s = play(s, foundationStep(s));
  first = s;
  active = wait(s, 87);
});
it("只在真实过月时来信，长跨五年后药队自己凿路，读档不会替旧角色编旧闻", () => {
  expect(first.month).toBe(68);
  expect(floodOpening(active)).toBe(87);
  expect(news(active)).toMatchObject([
    { id: "flood:ford", received: 87, expires: 147 },
  ]);
  const last = wait(active, 146);
  const home = wait(last, 147);
  expect(news(home)).toHaveLength(2);
  expect(floodRoad(home)).toBe("ridge");
  expect(messageStatus(home, news(home)[0]!)).toContain("凿通");
  expect(floodMail(home, first)).toMatchObject([
    { id: "flood:pass", received: 147 },
  ]);
  expect(dispatch(home, action("flood:bank"))).toBe(home);
  const old = migrateSave({
    ...active,
    version: 110,
    correspondence: {
      letters: active.correspondence.letters.filter(
        (l) => !l.id.startsWith("flood:"),
      ),
    },
  });
  expect(floodRoad(old)).toBeUndefined();
  expect(floodMail(home, old)).toEqual([]);
  const lastWork = play(last, action("flood:span"));
  expect(lastWork.month).toBe(147);
  expect(news(lastWork)).toHaveLength(1);
  expect(floodRoad(lastWork)).toBe("span");
});
it("修路只扣一月，过期、旧编号、另选一条和伪造工期均被拒，错过旧信不能凭空领取", () => {
  const cmd = action("flood:span");
  expect(dispatch(first, cmd)).toBe(first);
  const done = play(active, cmd);
  expect(qiQuote(active, cmd.action)).toMatchObject({ months: 1, error: "" });
  expect(done.month).toBe(active.month + 1);
  expect(actionReceipt(active, done, cmd)).toMatchObject({
    title: "两崖通索",
    sceneLocal: true,
  });
  expect(done.qiJourney.last).toContain("滑索");
  expect(dispatch(active, cmd)).toEqual(dispatch(active, cmd));
  const current = migrateSave(
    JSON.parse(JSON.stringify(dispatch(active, cmd))),
  );
  expect(dispatch(current, cmd)).toBe(current);
  expect(dispatch(current, { ...action("flood:bank"), id: "extra" })).toBe(
    current,
  );
  expect(news(wait(done, 151))).toHaveLength(1);
  expect(() => migrateSave({ ...done, version: 110 })).toThrow();
  for (const highWater of [
    null,
    {},
    { action: "flood:span", month: 87 },
    { action: "flood:bank", month: 89 },
    { action: "hack", month: 88 },
  ])
    expect(
      validState({ ...done, qiJourney: { ...done.qiJourney, highWater } }),
    ).toBe(false);
  expect(validState({ ...done, correspondence: { letters: [] } })).toBe(false);
  expect(
    dispatch({ ...active, status: "dead" }, cmd).qiJourney.highWater,
  ).toBeUndefined();
});
it.each([
  ["flood:span", 12, 10],
  ["flood:bank", 24, 0],
  ["pass", 15, 0],
] as const)("在凝元内府实际借用药队回礼 %s", (route, recovery, lead) => {
  let s = route === "pass" ? wait(active, 147) : play(active, action(route));
  while (!(s.qiJourney.gates === 1 && s.qiJourney.node === 2))
    s = play(s, foundationStep(s));
  const plan = passagePlan(s, "meridian", qiPower(s).hp);
  expect(plan).toMatchObject({ lead, recovery });
  const tired = { ...s, qiJourney: { ...s.qiJourney, vigor: 20 } };
  expect(passagePlan(tired, "meridian", qiPower(s).hp).vigor).toBe(
    20 + recovery,
  );
  const d = play(s, { type: "qiJourney", action: "meridian" });
  expect(d.qiJourney.duel?.hp).toBe(plan.vigor);
  const plain = play(s, { type: "qiJourney", action: "force" });
  expect(plain.qiJourney.duel!.enemy - d.qiJourney.duel!.enemy).toBe(lead);
});
