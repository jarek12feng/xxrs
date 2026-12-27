import { withoutShadows } from "./legacy-world";
import { learnedSign } from "../src/qi-journey/vault-trail";
import { storyRoute } from "../src/wayfaring/story-routes";
import { completedStoryRoute } from "../src/wayfaring/completed-routes";
import { answer } from "../src/arena/pei-path";
import { springRoots } from "../src/arena/spring-seeds";
import { duelIntent } from "../src/social";
import { beforeAll, expect, it } from "vitest";
import {
  createGame,
  dispatch,
  migrateSave,
  validState,
  type Intent,
  type State,
} from "../src/core";
import { foundationStep } from "../tools/foundation-playthrough";
import {
  bellActions,
  bellPlan,
  vaultBeat,
  vaultObservation,
  type BellAction,
} from "../src/qi-journey/vault-bell";
import {
  qiPower,
  qiEnemyTell,
  qiPreview,
  qiQuote,
  type QiAction,
} from "../src/qi-journey/rules";
import { passagePlan } from "../src/qi-journey/passage";
import { qiBattleForecast } from "../src/qi-journey/battle-forecast";
import { qiCombatOptions } from "../src/qi-journey/combat-options";
import { qiBattleSnapshot } from "../src/qi-journey/battle-presentation";
import type { Move } from "../src/combat";

let serial = 0;
function play(s: State, c: Intent) {
  const next = dispatch(s, { ...c, id: "bell-" + ++serial });
  if (next === s || serial > 750 || !validState(next))
    throw new Error(JSON.stringify([s.month, c]));
  return next;
}
const act = (s: State, action: QiAction) =>
  play(s, { type: "qiJourney", action });
type School = "blade" | "spring" | "breath";
const banks = {} as Record<School, State>;
beforeAll(() => {
  let s = createGame("陆青萝", "wood", 42, "insightful", "female");
  while (!s.qiJourney.cultivation.middle) s = play(s, foundationStep(s));
  const work = (end: number) => {
    while (s.month < end || s.pending)
      s = play(
        s,
        s.pending
          ? foundationStep(s)
          : { type: "advance", activity: "work", months: 1 },
      );
  };
  work(87);
  s = act(s, "flood:span");
  for (;;) {
    const c = foundationStep(s);
    if (
      s.qiJourney.gates === 1 &&
      c.type === "qiJourney" &&
      c.action === "enter:medicine"
    )
      break;
    s = play(s, c);
  }
  work(s.month + 16);
  for (const technique of ["blade", "breath"] as const) {
    s = play(s, { type: "learn", technique });
    s = play(s, { type: "trainTechnique", technique });
  }
  for (const technique of ["blade", "spring", "breath"] as const) {
    let a =
      s.journey.main === technique ? s : play(s, { type: "equip", technique });
    a = act(a, "enter:medicine");
    const moves = ["discern", "strike", "guard"] as const;
    while (a.qiJourney.node === 1)
      a = act(a, moves[a.qiJourney.duel!.turn % 3]!);
    expect(a.qiJourney.node).toBe(2);
    banks[technique] = a;
  }
});
it.each([
  ["blade", "bell:edge", "strike", "guard", "铜销", 6, 0],
  ["spring", "bell:root", "guard", "strike", "苔根", 22, 1],
  ["breath", "bell:hollow", "discern", "strike", "钟声", 10, 0],
] as const)(
  "同档换主修 %s，借钟过阵只结算一次，两种首合均可，读档和战斗推演一致",
  (school, key, move, alt, tell, recovery, herbs) => {
    const s = banks[school];
    const copy = structuredClone(s);
    const cmd = { type: "qiJourney", action: key, id: "cross" } as const;
    const p = passagePlan(s, key, qiPower(s).hp);
    expect(p).toMatchObject({ recovery, herbs, error: "" });
    expect(qiQuote(s, key)).toMatchObject({
      months: 0,
      settlement: { cost: { herbs } },
    });
    expect(s).toEqual(copy);
    const entered = dispatch(s, cmd);
    expect(entered).toEqual(dispatch(s, cmd));
    const battle = migrateSave(JSON.parse(JSON.stringify(entered)));
    expect(entered).toEqual(battle);
    expect(dispatch(battle, cmd)).toBe(battle);
    expect(dispatch(battle, { ...cmd, id: "again" })).toBe(battle);
    expect(battle.month).toBe(s.month);
    expect(battle.herbs).toBe(s.herbs - herbs);
    expect(battle.qiJourney.duel).toMatchObject({
      turn: 0,
      hp: p.vigor,
      effect: move,
    });
    expect(qiEnemyTell(battle)).toContain(tell);
    expect(qiBattleSnapshot(battle)?.tell).toBe(move);
    for (const choice of [move, alt]) {
      const preview = qiPreview(battle, choice)!;
      expect(preview.correct).toBe(true);
      const forecast = qiBattleForecast(battle, choice)!;
      const n = act(battle, choice);
      expect(n.qiJourney.duel).toEqual(forecast.battle);
      expect(n.herbs).toBe(battle.herbs - preview.herbs);
      expect(vaultObservation(n.qiJourney.last)).toBeTruthy();
      expect(qiEnemyTell(n)).not.toContain(tell);
    }
    const left = act(battle, "withdraw");
    expect(left.qiJourney.duel).toBeNull();
    expect(left.herbs).toBe(battle.herbs);
  },
);
it("未修剑经可凭实战认剑，未学长春可凭旧根或札记，不伪造拜师经历", () => {
  const s = structuredClone(banks.breath);
  s.qiJourney.narrative.notes = "undecided";
  delete s.qiJourney.traces;
  s.social.arena.wins = 0;
  expect(bellPlan(s, "bell:edge").source).toBeUndefined();
  expect(bellPlan(s, "bell:root").source).toBeUndefined();
  s.social.arena.wins = 2;
  expect(bellPlan(s, "bell:edge").source).toBeUndefined();
  s.correspondence.letters.push({
    ...s.correspondence.letters[0]!,
    kind: "rumor",
    destination: "arena",
    id: "arena:qi:2",
    received: 50,
  });
  expect(bellPlan(s, "bell:edge").source).toContain("裴逐风");
  s.qiJourney.traces = ["gather"];
  expect(bellPlan(s, "bell:root").source).toContain("采药");
  delete s.qiJourney.traces;
  s.qiJourney.narrative.notes = "shared";
  expect(bellPlan(s, "bell:root").source).toContain("卢雁回");
  expect(bellPlan(banks.spring, "bell:hollow").source).not.toContain("裴铸");
  const taught = structuredClone(banks.spring);
  taught.qiJourney.people.smith = true;
  taught.qiJourney.preparations[1]!.wander = 0;
  expect(bellPlan(taught, "bell:hollow").source).toContain("裴铸");
});
it("缺草、缺经历、错场、死亡和未知过阵方式都不改变存档，原滑索仍在", () => {
  const s = structuredClone(banks.blade);
  s.herbs = 0;
  s.qiJourney.people.constructLesson = false;
  delete s.qiJourney.traces;
  function refused(state: State, key: string) {
    const c = {
      type: "qiJourney",
      action: key as BellAction,
      id: "bad",
    } as const;
    expect(dispatch(state, c)).toBe(state);
  }
  refused(s, "bell:root");
  refused(s, "bell:hollow");
  refused(s, "bell:fake");
  refused({ ...s, status: "dead" }, "bell:edge");
  for (const key of bellActions)
    refused({ ...s, qiJourney: { ...s.qiJourney, gates: 0 } }, key);
  const original = act(s, "meridian");
  expect(original.qiJourney.duel).toMatchObject({ effect: "none", enemy: 140 });
  expect(vaultBeat(original, "platform-guardian")).toBeUndefined();
});
it("反扑只随实出招式变化，并保留败退预警和辨影后的细算", () => {
  const start = act(banks.breath, "bell:hollow");
  const read = act(start, "discern");
  const hit = act(start, "strike");
  expect(qiEnemyTell(read)).toContain("肋下");
  expect(qiEnemyTell(hit)).toContain("收肘");
  expect(
    qiCombatOptions(read).find((o) => o.id === "strike")?.preview,
  ).toContain("气势余");
  expect(
    qiCombatOptions(hit).find((o) => o.id === "strike")?.preview,
  ).not.toContain("气势余");
  expect(qiPreview(hit, "guard")?.correct).toBe(true);
  expect(qiPreview(read, "strike")?.correct).toBe(true);
  expect(qiPreview(read, "strike")!.incoming).toBeGreaterThan(
    qiPreview(read, "discern")!.incoming,
  );
  const second = act(read, "strike");
  expect(vaultBeat(second, "platform-guardian")).toBeUndefined();
  hit.qiJourney.duel!.hp = 1;
  expect(
    qiCombatOptions(hit).find((o) => o.id === "strike")?.warning,
  ).toContain("败退");
});
it("同一关不能一路抢攻，长春和归元须变招，剑修守后再接连剑可胜", () => {
  for (const [school, route] of [
    ["blade", "bell:edge"],
    ["spring", "bell:root"],
    ["breath", "bell:hollow"],
  ] as const) {
    const start = act(banks[school], route);
    function finish(moves: Move[], rush = false) {
      let s = start;
      while (s.qiJourney.duel) {
        const action = moves[s.qiJourney.duel.turn % moves.length]!;
        s = play(s, {
          type: "qiJourney",
          action,
          ...(rush && action === "strike" ? { art: "swordRush" as const } : {}),
        });
      }
      return s;
    }
    expect(finish(["strike"]).qiJourney.essence).toBe(false);
    if (school === "blade")
      expect(
        finish(["strike", "guard", "strike", "guard"], true).qiJourney.essence,
      ).toBe(true);
    if (school === "breath") {
      expect(finish(["discern"]).qiJourney.essence).toBe(false);
      expect(finish(["discern", "guard", "discern"]).qiJourney.essence).toBe(
        true,
      );
    }
    if (school === "spring") {
      const attrition = finish(["guard"]);
      const mixed = finish(["guard", "discern", "strike", "guard"]);
      expect(attrition.qiJourney.essence).toBe(false);
      expect(mixed.qiJourney.essence).toBe(true);
    }
  }
});

it("守台过招后才识侧道，原价回到残钟，不继承敌伤，不重领巡廊所得", () => {
  const fight = act(banks.blade, "bell:edge");
  const instant = act(fight, "withdraw");
  const retry = { type: "qiJourney", action: "enter:ledge" } as const;
  expect(instant.qiJourney.vaultTrail).toBeUndefined();
  expect(dispatch(instant, { ...retry, id: "skip" })).toBe(instant);
  const struck = act(fight, "strike");
  const left = act(struck, "withdraw");
  expect(left.qiJourney.vaultTrail).toEqual({
    month: left.month,
    route: "medicine",
    vigor: banks.blade.qiJourney.vigor,
    seen: ["elbow"],
  });
  expect(migrateSave(JSON.parse(JSON.stringify(left)))).toEqual(left);
  expect(storyRoute(left, retry)).toMatchObject({
    months: 1,
    stones: 10,
    herbs: 4,
  });
  for (const shortage of [{ stones: 9 }, { herbs: 3 }, { injury: 6 }]) {
    const poor = { ...left, ...shortage };
    expect(qiQuote(poor, "enter:ledge").error).toBeTruthy();
    expect(dispatch(poor, { ...retry, id: "poor" })).toBe(poor);
  }
  const bank = play(left, retry);
  expect(bank).toMatchObject({
    month: left.month + 1,
    stones: left.stones - 10,
    herbs: left.herbs - 4,
    qiJourney: { node: 2, duel: null, vigor: banks.blade.qiJourney.vigor },
  });
  expect(dispatch(bank, { ...retry, id: "twice" })).toBe(bank);
  const replay = act(bank, "bell:edge");
  expect(replay.qiJourney.duel).toEqual(fight.qiJourney.duel);
  expect(learnedSign(replay)).toBeUndefined();
  expect(learnedSign(act(replay, "guard"))).toBeUndefined();
  expect(learnedSign(act(replay, "discern"))).toBeUndefined();
  const again = act(replay, "strike");
  expect(learnedSign(again)).toContain("石肘");
  expect(qiCombatOptions(again).find((o) => o.id === "guard")?.brief).toContain(
    "护甲 +3",
  );
  expect(qiPreview(again, "guard")!.incoming).toBeLessThan(
    qiPreview(struck, "guard")!.incoming,
  );
  const blocked = act(again, "guard");
  expect(blocked.qiJourney.last).toContain("顺着旧痕沉肩");
  expect(learnedSign(blocked)).toBeUndefined();
  const back = act(blocked, "withdraw");
  expect(back.qiJourney.vaultTrail?.seen).toEqual(["core", "elbow"]);
  expect(
    completedStoryRoute(back, blocked, {
      type: "qiJourney",
      action: "withdraw",
    }),
  ).toBeNull();
  let win = blocked;
  for (let turn = 0; turn < 5 && win.qiJourney.duel; turn++) {
    const response = (["discern", "guard", "strike"] as const).find(
      (move) => qiPreview(win, move)?.correct,
    );
    expect(response).toBeDefined();
    win = act(win, response!);
  }
  expect(win.qiJourney.essence).toBe(true);
  expect(win.qiJourney.last).toContain("拾得散落灵石 6 枚");
  expect(win.qiJourney.people.core).toBe(true);
  expect(win.qiJourney.vaultTrail).toBeUndefined();
  expect(dispatch(win, { ...retry, id: "again" })).toBe(win);
});

it("败退记下击溃自己的那一式，养伤不抹去，旧档不倒推旧招", () => {
  let s = act(banks.blade, "bell:edge");
  expect(
    migrateSave({ ...withoutShadows(s), version: 114 }).qiJourney.vaultTrail,
  ).toBeUndefined();
  for (const move of ["strike", "guard", "guard", "discern"] as const)
    s = act(s, move);
  expect(s.injury).toBe(banks.blade.injury + 1);
  expect(s.qiJourney.vaultTrail?.seen).toEqual(["quake"]);
  expect(() => migrateSave({ ...withoutShadows(s), version: 114 })).toThrow();
  for (const bad of [
    { month: s.month + 1 },
    { route: "ledge" },
    { vigor: 0 },
    { seen: [] },
    { seen: ["none"] },
    { seen: ["quake", "quake"] },
    { seen: ["quake", "core", "arm"] },
  ]) {
    const altered = structuredClone(s);
    Object.assign(altered.qiJourney.vaultTrail!, bad);
    expect(validState(altered)).toBe(false);
    expect(() => migrateSave(altered)).toThrow();
  }
  const healed = play(s, { type: "advance", activity: "rest", months: 1 });
  expect(healed.qiJourney.vaultTrail).toEqual(s.qiJourney.vaultTrail);
  expect(act(healed, "enter:ledge").qiJourney.node).toBe(2);
});

it("泉眼落到巩砚手上，九月后才见根须，残钟借根不耗草，争缘归属不变", () => {
  let s = createGame("周映溪", "wood", 42, "insightful", "female");
  const wait = (months: number) => {
    const until = s.month + months;
    while (s.month < until || s.pending)
      s = play(
        s,
        s.pending
          ? foundationStep(s)
          : { type: "advance", activity: "work", months: 1 },
      );
  };
  while (s.qi < 120) s = play(s, foundationStep(s));
  s = play(s, { type: "arenaScout", flag: true });
  s = play(s, { type: "arenaStart" });
  while (s.social.arena.duel)
    s = play(s, { type: "arenaTurn", stance: duelIntent(s)! });
  wait(6);
  const start = s;
  s = play(start, {
    type: "arenaRace",
    race: "spring",
    move: answer(start, "spring"),
  });
  wait(9);
  expect(springRoots(s)).toBe(false);
  s = start;
  wait(14);
  expect(s.social.arena.races?.spring?.move).toBe("late");
  wait(9);
  expect(springRoots(s)).toBe(true);
  s = play(start, { type: "arenaRace", race: "spring", move: "hold" });
  wait(8);
  expect(springRoots(s)).toBe(false);
  wait(1);
  expect(springRoots(s)).toBe(true);
  while (s.qiJourney.gates !== 1 || s.qiJourney.node !== 2)
    s = play(s, foundationStep(s));
  expect(bellPlan(s, "bell:root")).toMatchObject({
    herbs: 0,
    recovery: 22,
    error: "",
  });
  expect(qiQuote(s, "bell:root").settlement.cost.herbs).toBe(0);
  const battle = act(s, "bell:root");
  expect(battle.herbs).toBe(s.herbs);
  expect(battle.social.arena.races).toEqual(s.social.arena.races);
});

it("另走正门时沿用旧招记忆，改走识阵后重试不再扣药草", () => {
  const first = act(act(act(banks.blade, "bell:edge"), "strike"), "withdraw");
  let s = act(first, "enter:array");
  expect(s.qiJourney.node).toBe(1);
  while (s.qiJourney.duel) s = play(s, foundationStep(s));
  expect(s.qiJourney.node).toBe(2);
  const next = act(act(s, "bell:edge"), "strike");
  expect(learnedSign(next)).toContain("石肘");
  const left = act(next, "withdraw");
  expect(left.qiJourney.vaultTrail).toMatchObject({
    route: "array",
    seen: ["elbow"],
  });
  expect(
    storyRoute(left, { type: "qiJourney", action: "enter:ledge" }),
  ).toMatchObject({ herbs: 0, stones: 10 });
  expect(act(left, "enter:ledge").herbs).toEqual(left.herbs);
});

it.each([
  ["medicine", "findSpring", "guard"],
  ["sect", "escortRush", "strike"],
  ["wander", "followCircuit", "discern"],
] as const)(
  "走通两次%s后，内府逆流可带入专属起手，换路不冒领",
  (route, action, effect) => {
    const s = structuredClone(banks.breath);
    const [first, second] = s.qiJourney.preparations;
    first![route] = 2;
    second![route] = 3;
    expect(qiQuote(s, action).error).toContain("两次历练");
    expect(dispatch(s, { type: "qiJourney", action, id: "not-earned" })).toBe(
      s,
    );
    first![route] = 3;
    s.qiJourney.vigor = 9;
    const fight = act(s, action);
    const d = fight.qiJourney.duel!;
    expect(d.effect).toBe(effect);
    expect(d.hp).toBe(
      route === "medicine" ? qiPower(s).hp : route === "wander" ? 25 : 9,
    );
    expect(d.maxEnemy! - d.enemy).toBe(route === "sect" ? 18 : 0);
    expect(fight.month).toBe(s.month);
    expect(fight).toEqual(migrateSave(JSON.parse(JSON.stringify(fight))));
  },
);
