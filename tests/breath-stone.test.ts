import { beforeAll, expect, it } from "vitest";
import {
  createGame,
  dispatch,
  validState,
  migrateSave,
  type Intent,
  type State,
} from "../src/core";
import {
  stoneVisit,
  stoneLessons,
  type StoneAction,
} from "../src/qi-journey/breath-stone";
import { caravanVisit } from "../src/qi-journey/caravan";
import { passagePlan } from "../src/qi-journey/passage";
import { qiPower, qiQuote, qiEnemyTell } from "../src/qi-journey/rules";
import {
  commitmentWarnings,
  commitments,
  messageThreads,
} from "../src/correspondence/view";
import { messageStatus } from "../src/correspondence/rules";
import { duelIntent } from "../src/social";
import { foundationStep } from "../tools/foundation-playthrough";

let serial = 0;
function play(s: State, c: Intent) {
  const n = dispatch(s, { ...c, id: "echo-" + ++serial });
  if (s === n || !validState(n) || serial > 1800)
    throw Error(JSON.stringify([s.month, c, n.month]));
  return n;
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
const act = (action: StoneAction) =>
  ({ type: "qiJourney", action, id: "stone-once" }) as const;
const mail = (s: State) =>
  s.correspondence.letters.filter((l) => l.id.startsWith("stone:"));
let first: State, arrive: State;
beforeAll(() => {
  let s = createGame("闻溪", "wood", 42, "insightful", "female");
  while (!s.qiJourney.cultivation.middle) s = play(s, foundationStep(s));
  first = s;
  arrive = wait(s, 96);
});

it("只在真实过月时求助，余一月仍可赴约，过期才见掌印", () => {
  const prior = wait(first, 95);
  expect(dispatch(prior, act("stone:clinic"))).toBe(prior);
  expect(mail(arrive)).toMatchObject([
    { kind: "request", sender: "温蘅", received: 96, expires: 114 },
  ]);
  expect(commitmentWarnings(arrive, 17).join("")).not.toContain("听息石");
  expect(commitmentWarnings(arrive, 18).join("")).toContain("巩砚");
  const last = wait(arrive, 113);
  expect(stoneVisit(last)?.remaining).toBe(1);
  expect(dispatch(last, act("stone:clay"))).toBe(last);
  const onTime = play(last, act("stone:clinic"));
  expect(commitments(onTime).some((c) => c.id === "stone:ask")).toBe(false);
  expect(mail(wait(onTime, 116)).map((l) => l.id)).toEqual([
    "stone:ask",
    "stone:echo",
  ]);
  const missed = wait(last, 114);
  expect(caravanVisit(missed)?.sounding).toBe(true);
  expect(messageStatus(missed, mail(missed)[0]!)).toContain("泥样");
  expect(dispatch(missed, act("stone:cart"))).toBe(missed);
  expect(
    stoneVisit(migrateSave(JSON.parse(JSON.stringify(missed))))?.late,
  ).toBe(true);
});

it("巩砚先取春眼，雇人提前一趟车；开信后的胜负不会倒改日期", () => {
  function race(s: State) {
    s = play(s, { type: "arenaScout" });
    s = play(s, { type: "arenaStart" });
    while (s.social.arena.duel)
      s = play(s, { type: "arenaTurn", stance: duelIntent(s)! });
    return s;
  }
  const early = wait(race(first), 96);
  expect(early.social.arena.races?.spring?.move).toBe("late");
  expect(mail(early)[0]).toMatchObject({
    expires: 105,
    body: expect.stringContaining("雇了人"),
  });
  expect(stoneVisit(wait(early, 105))?.late).toBe(true);
  const later = wait(race(arrive), 116);
  expect(mail(later).map((l) => l.received)).toEqual([96, 114]);
  expect(play(later, act("stone:clay")).qiJourney.breathStone?.month).toBe(116);
});

it.each([
  ["stone:clinic", 18, 0, "guard"],
  ["stone:cart", 6, 12, "strike"],
  ["stone:clay", 14, 0, "discern"],
] as const)(
  "同一角色分流 %s，来信、重载、内府实际过阵",
  (action, recovery, lead, effect) => {
    let s = arrive;
    if (action === "stone:clay") {
      for (let i = 0; i < 2; i++)
        s = play(s, { type: "advance", activity: "cultivate", months: 12 });
      expect(mail(s)).toMatchObject([
        { id: "stone:ask" },
        { id: "stone:gone", received: 114 },
      ]);
      expect(s.pending).toBeTruthy();
      expect(dispatch(s, act(action))).toBe(s);
      while (s.pending) s = play(s, foundationStep(s));
    }
    const cmd = act(action);
    expect(qiQuote(s, action)).toMatchObject({ error: "", months: 0 });
    const learned = dispatch(s, cmd);
    expect(learned).toEqual(dispatch(s, cmd));
    expect(learned).toMatchObject({
      month: s.month,
      seed: s.seed,
      herbs: s.herbs,
      stones: s.stones,
      qiJourney: { breathStone: { action, month: s.month } },
    });
    s = migrateSave(JSON.parse(JSON.stringify(learned)));
    expect(caravanVisit(s)?.sounding).toBe(action !== "stone:clinic");
    expect(dispatch(s, cmd)).toBe(s);
    for (const other of Object.keys(stoneLessons) as StoneAction[])
      expect(dispatch(s, { ...act(other), id: "retry" })).toBe(s);
    while (s.qiJourney.node !== 2 || s.qiJourney.gates !== 1)
      s = play(s, foundationStep(s));
    expect(mail(s).at(-1)).toMatchObject({
      received: learned.month + 3,
      body: stoneLessons[action].echo,
    });
    expect(messageThreads(mail(s))).toHaveLength(1);
    const plan = passagePlan(s, "stoneBreath", qiPower(s).hp);
    expect(plan).toMatchObject({ recovery, lead, error: "" });
    const normal = play(s, { type: "qiJourney", action: "meridian" });
    const duel = play(s, { type: "qiJourney", action: "stoneBreath" });
    expect(duel.qiJourney.duel).toMatchObject({
      hp: plan.vigor,
      effect,
      enemy: normal.qiJourney.duel!.enemy - lead,
    });
    expect(duel.month).toBe(s.month);
    expect(duel.herbs).toBe(s.herbs);
    const reload = migrateSave(JSON.parse(JSON.stringify(duel)));
    expect(reload.qiJourney.duel).toEqual(duel.qiJourney.duel);
    expect(qiEnemyTell(reload)).toContain(
      action === "stone:clinic"
        ? "温蘅"
        : action === "stone:cart"
          ? "头车"
          : "旧掌印",
    );
    const next = play(reload, { type: "qiJourney", action: effect });
    expect(next.qiJourney.last).not.toMatch(/铜销|钟声|苔根/);
    expect(next.qiJourney.last).toContain(
      action === "stone:clinic"
        ? "缓息"
        : action === "stone:cart"
          ? "长鸣"
          : "掌印",
    );
    const fake = structuredClone(duel);
    fake.qiJourney.duel!.effect = "none";
    expect(validState(fake)).toBe(false);
    expect(normal.qiJourney.duel?.stoneEntry).toBeUndefined();
  },
);

it("v111 不补发过去的信，拒绝预填、伪造日期和偷换取石结果", () => {
  const legacy = migrateSave({
    ...arrive,
    version: 111,
    correspondence: {
      letters: arrive.correspondence.letters.filter(
        (l) => !l.id.startsWith("stone:"),
      ),
    },
  });
  expect(mail(wait(legacy, 115))).toHaveLength(0);
  expect(stoneVisit(legacy)).toBeUndefined();
  const done = play(arrive, act("stone:cart"));
  expect(() => migrateSave({ ...done, version: 111 })).toThrow();
  expect(validState({ ...done, correspondence: legacy.correspondence })).toBe(
    false,
  );
  for (const breathStone of [
    null,
    {},
    { action: "stone:cart", month: 95 },
    { action: "stone:cart", month: 97 },
    { action: "stone:clay", month: 96 },
    { action: "oops", month: 96 },
  ])
    expect(
      validState({ ...done, qiJourney: { ...done.qiJourney, breathStone } }),
    ).toBe(false);
  for (const status of ["dead", "complete", "legacy"] as const)
    expect(
      dispatch({ ...arrive, status }, act("stone:clinic")).qiJourney
        .breathStone,
    ).toBeUndefined();
});
