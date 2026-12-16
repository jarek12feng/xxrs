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
  work(s.month + 14);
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
it("同一关不能一路抢攻，长春守势能以草换气，剑修守后再接连剑可胜", () => {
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
    if (school === "breath")
      expect(finish(["discern"]).qiJourney.essence).toBe(true);
    if (school === "spring") {
      const attrition = finish(["guard"]);
      const mixed = finish(["guard", "discern", "strike", "guard"]);
      expect(attrition.qiJourney.essence && mixed.qiJourney.essence).toBe(true);
      expect(attrition.herbs).toBeLessThan(mixed.herbs);
    }
  }
});
