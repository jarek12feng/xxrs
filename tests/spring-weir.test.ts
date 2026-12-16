import { expect, it } from "vitest";
import { dispatch, migrateSave, validState, type State } from "../src/core";
import { springRun, springStart } from "../tools/spring-pressure";
import {
  qiBattleForecast,
  springCrossingForecast,
} from "../src/qi-journey/battle-forecast";
import { passagePlan } from "../src/qi-journey/passage";
import {
  qiEnemy,
  qiEnemyTell,
  qiPower,
  qiPreview,
  qiQuote,
  type QiAction,
} from "../src/qi-journey/rules";
import { qiExpectedMove } from "../src/qi-journey/tactics";
import {
  struckWeir,
  weirActions,
  weirClue,
  weirInlet,
  weirNames,
} from "../src/qi-journey/spring-weir";

function act(s: State, action: QiAction) {
  return dispatch(s, { type: "qiJourney", action, id: "fish-" + action });
}
function bank(main: "blade" | "spring" | "breath") {
  const base = springStart(main, main === "blade" ? "sword" : "vial");
  return springRun(base, "read").steps.find((s) => s.qiJourney.node === 2)!;
}

it("药理、剑意、识阵各自闯过岩獾后，皆可发现石鱼，回气不越本路上限", () => {
  const start = springStart("blade", "sword");
  start.sense = Math.max(8, start.sense);
  start.study = Math.max(2, start.study);
  start.mastery = Math.max(4, start.mastery);
  expect(validState(start)).toBe(true);
  for (const route of ["medicine", "sword", "array"] as const) {
    let s = act(start, `enter:${route}`);
    for (let i = 0; i < 16 && s.qiJourney.duel; i++) {
      const e = qiEnemy(s)!;
      s = dispatch(s, {
        type: "qiJourney",
        action: qiExpectedMove(s, e.identity, e.pattern),
        id: "bank-" + i,
      });
    }
    expect(s.qiJourney.node).toBe(2);
    const id = weirActions[weirInlet(s)]!;
    expect(struckWeir(act(s, id))).toBe(true);
    s.qiJourney.vigor = qiPower(s).hp - 1;
    expect(act(s, id).qiJourney.duel?.hp).toBe(qiPower(s).hp);
  }
});

it.each(["blade", "spring", "breath"] as const)(
  "%s 石鱼借泉可选，霜痕首合实效、预演与读档一致",
  (main) => {
    const s = bank(main);
    const id = weirActions[weirInlet(s)]!;
    const first = passagePlan(s, id, qiPower(s).hp);
    expect(qiQuote(s, id)).toMatchObject({
      months: 0,
      error: "",
      settlement: { cost: { herbs: 0, ward: 0 }, reward: {} },
    });
    expect(weirClue(s)).toContain(weirNames[weirInlet(s)]);
    for (const other of weirActions.filter((k) => k !== id))
      expect(act(s, other)).toBe(s);
    const n = act(s, id);
    expect(n).toEqual(act(migrateSave(structuredClone(s)), id));
    expect(validState(n)).toBe(true);
    expect(n.qiJourney.duel).toMatchObject({
      hp: Math.min(s.qiJourney.vigor + 8, qiPower(s).hp),
      enemy: 100,
      turn: 0,
      effect: "strike",
    });
    expect(n).toMatchObject({
      month: s.month,
      herbs: s.herbs,
      seed: s.seed,
      injury: s.injury,
      stones: s.stones,
      workshop: s.workshop,
    });
    const restored = migrateSave(structuredClone(n));
    expect(struckWeir(restored)).toBe(true);
    expect(qiEnemyTell(restored)).toContain("鳞甲冻出细裂");
    expect(
      dispatch(restored, { type: "qiJourney", action: id, id: "again" }),
    ).toBe(restored);
    expect(springCrossingForecast(s, first)).toEqual(
      qiBattleForecast(restored, "discern"),
    );
    for (const move of ["strike", "discern"] as const) {
      const p = qiPreview(restored, move)!;
      expect(p.correct).toBe(true);
      expect(p.note).toContain(move === "strike" ? "冰鳞" : "霜痕");
      const after = act(restored, move);
      expect(after.qiJourney.duel).toEqual(
        qiBattleForecast(restored, move)?.battle,
      );
      expect(struckWeir(after)).toBe(false);
      expect(qiEnemyTell(after)).not.toContain("石鱼");
      expect(validState(after)).toBe(true);
    }
    const ordinary = act(s, "herbs");
    expect(struckWeir(ordinary)).toBe(false);
    expect(qiPreview(restored, "strike")!.damage).toBeGreaterThan(
      qiPreview(ordinary, "strike")!.damage,
    );
    expect(qiPreview(restored, "discern")!.incoming).toBeLessThan(
      qiPreview(ordinary, "discern")!.incoming,
    );
    const away = act(s, "withdraw");
    expect(act(away, id)).toBe(away);
  },
);

it("三孔随月更换，石沿旧事只影响观察，入府、未贯通、错孔和伪造均无所得", () => {
  const s = bank("breath");
  for (const offset of [0, 1, 2]) {
    const at = { ...s, month: s.month + offset };
    expect(weirActions.filter((id) => !qiQuote(at, id).error)).toEqual([
      weirActions[at.month % 3],
    ]);
  }
  const id = weirActions[weirInlet(s)]!;
  expect(weirClue(s)).toContain("碎叶");
  s.qiJourney.traces = ["listen"];
  expect(weirClue(s)).toContain("听水");
  s.qiJourney.traces = ["gather"];
  expect(weirClue(s)).toContain("苔根");
  expect(act(s, "weir:fake" as QiAction)).toBe(s);
  const dead = { ...s, status: "dead" as const };
  expect(act(dead, id)).toBe(dead);
  s.qiJourney.cultivation.middle = false;
  expect(act(s, id)).toBe(s);
  s.qiJourney.cultivation.middle = true;
  s.qiJourney.gates = 1;
  expect(act(s, id)).toBe(s);
});
