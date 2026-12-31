import { beforeAll, expect, it } from "vitest";
import { dispatch, migrateSave, validState, type State } from "../src/core";
import { offers } from "../src/first-volume/rules";
import { highView } from "../src/high-realms/rules";
import { schoolWords } from "../src/household/school";
import { play } from "../docs/verification/first-volume-1228/play";
import { journey } from "../docs/verification/second-volume-1228/play";
import { run } from "../docs/verification/high-1229/play";
import { build } from "../src/abode/state";

const stops: Record<string, State> = {};
beforeAll(() => {
  play("breath", 64229, "cold", (s) => {
    if (s.qiJourney.volume!.scene === "trial")
      stops["trial" + s.qiJourney.gates] ??= s;
  });
  journey("breath", 64229, "cold", (s) => {
    if (s.second!.scene === "ferry") stops.ferry ??= s;
  });
  run("blade", 56231, "friend", (s) => {
    if (!s.high!.duel) stops[s.high!.scene] ??= s;
  });
});
function act(s: State, action: string) {
  const step = s.qiJourney.volume!.step;
  const next = dispatch(s, {
    type: "volume",
    action,
    step,
    id: "school-" + step,
  });
  expect(next, action).not.toBe(s);
  expect(validState(next), action).toBe(true);
  return migrateSave(JSON.parse(JSON.stringify(next)));
}
function member(place: string) {
  const s = structuredClone(stops[place]!);
  s.journey.branch = "jian";
  return s;
}

it("试阵首胜之后才领阵，筑基师问认得铜铃", () => {
  const title = (s: State) => offers(s).find((a) => a.id === "sect")!.text;
  expect(title(stops.trial0!)).not.toContain("领阵");
  expect(title(stops.trial1!)).toContain("领阵");
  expect(act(stops.trial1!, "sect").qiJourney.volume!.last).toContain("师兄");
  expect(schoolWords(stops.ferry!)).toContain("铜铃");
});

it("金丹为弟子演出错招，再教他补救，旧课不重复记功", () => {
  const s = member("ash");
  expect(schoolWords(s)).toContain("真人");
  expect(act(s, "school-practice").qiJourney.volume!.last).toContain(
    "弟子各守一峰",
  );
  const err = act(s, "school-rush");
  expect(err.qiJourney.volume!.last).toContain("弟子");
  const fixed = act(err, "school-guard");
  expect(fixed.journey.contribution).toBe(s.journey.contribution + 2);
  expect(highView(fixed).list.some((a) => a.id === "school-guard")).toBe(false);
});

it("归山问法分清青岳本脉与山外来客，留给后辈的回身剑能在席前再见", () => {
  const guest = act(stops.tea!, "returnHall");
  expect(highView(guest).frame.story).toContain("前辈");
  const s = member("tea");
  s.qiJourney.volume!.house = {
    acts: ["visitTutor", "returnForm", "farewellTutor"],
    picked: [],
  };
  const hall = act(s, "returnHall");
  expect(highView(hall).frame.story).toContain("回身剑");
  expect(act(hall, "openPeak").qiJourney.volume!.last).toContain("剑");
});

it("本脉掌印可调剑意援阵，保留园药，和捐药、换种共用一次请托", () => {
  const s = member("emerge");
  build(s, "garden");
  build(s, "pool");
  Object.assign(s.abode!, { mode: "sword", charge: 1, fruit: 1 });
  const canOrder = (g: State) =>
    highView(g).list.some((a) => a.id === "house-command");
  const denied = (g: State, action = "house-command") =>
    expect(
      dispatch(g, {
        type: "volume",
        action,
        step: g.qiJourney.volume!.step,
        id: "retry-" + action,
      }),
    ).toBe(g);
  expect(canOrder(s)).toBe(false);
  denied(s);
  const sealed = act(s, "acceptSeal");
  expect(canOrder(sealed)).toBe(true);
  const outsider = structuredClone(sealed);
  outsider.journey.branch = "none";
  outsider.high!.marks.push("sectSeat");
  expect(canOrder(outsider)).toBe(false);
  denied(outsider);
  const order = act(sealed, "house-command");
  expect(order.abode).toMatchObject({ fruit: 1, charge: 0 });
  expect(order.journey.contribution).toBe(sealed.journey.contribution + 4);
  expect(canOrder(order)).toBe(false);
  for (const id of ["house-command", "house-merit", "house-swap"])
    denied(order, id);
  expect(
    highView(order).list.some((a) =>
      ["house-merit", "house-swap"].includes(a.id),
    ),
  ).toBe(false);
  expect(act(sealed, "house-merit").abode).toMatchObject({
    fruit: 0,
    charge: 1,
  });
  const stars = structuredClone(sealed);
  build(stars, "stars");
  stars.abode!.mode = "star";
  expect(act(stars, "house-command").abode).toMatchObject({
    fruit: 1,
    charge: 0,
  });
});
