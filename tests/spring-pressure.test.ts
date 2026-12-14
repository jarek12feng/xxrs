import { beforeAll, expect, it } from "vitest";
import { dispatch, migrateSave, validState, type State } from "../src/core";
import { qiArtContext, qiEnemyTell, qiPower, qiPreview, qiRound, type QiAction } from "../src/qi-journey/rules";
import { qiBattleForecast, springActionRisk, springCrossingForecast } from "../src/qi-journey/battle-forecast";
import { passagePlan } from "../src/qi-journey/passage";
import { qiEntryCheckpoint } from "../tools/forward-growth-audit";
import { qiBattleSnapshot } from "../src/qi-journey/battle-presentation";
import { autoDecision } from "../src/combat/auto-plan";
import type { CombatArt, Move } from "../src/combat";

let start: State;
beforeAll(() => { start = qiEntryCheckpoint(); });
function act(s: State, action: QiAction, art?: CombatArt) {
  const t = dispatch(s, { type: "qiJourney", action, art, id: "spring-test-" + s.seen.length });
  expect(t).not.toBe(s);
  return t;
}
const rock = () => act(start, "enter:medicine");
function snake() {
  return act(crossing(), "herbs");
}
function crossing() {
  let s = rock();
  for (const move of ["guard","strike","discern","guard","strike"] as const) {
    if (!s.qiJourney.duel) break;
    s = act(s, move);
  }
  expect(s.qiJourney.node).toBe(2);
  return s;
}
function checkTurn(s: State, move: Move, art?: CombatArt) {
  const before = structuredClone(s);
  const forecast = qiBattleForecast(s, move, art)!;
  const turn = qiRound(s, move, art)!;
  expect(s).toEqual(before);
  const t = act(s, move, art);
  expect(t).toEqual(act(migrateSave(JSON.parse(JSON.stringify(s))), move, art));
  expect(t.qiJourney.duel).toMatchObject({hp:forecast.battle.hp, enemy:forecast.battle.enemy});
  expect(t.herbs).toBe(s.herbs - forecast.herbs);
  expect(t.herbs).toBe(turn.remainingHerbs);
  expect([t.month,t.seed,t.stones]).toEqual([s.month,s.seed,s.stones]);
  expect(validState(t)).toBe(true);
  return t;
}

it("撞上守势才翻身露腹，硬攻会让岩獾贴地折返，读档和自动推演看到同一招", () => {
  const s = rock();
  const held = checkTurn(s, "guard");
  const rushed = checkTurn(s, "strike");
  expect(qiEnemyTell(held)).toContain("露腹");
  expect(qiEnemyTell(rushed)).not.toContain("露腹");
  expect(qiEnemyTell(rushed)).toContain("折返");
  expect(qiBattleSnapshot(held)?.tell).toBe("strike");
  expect(qiBattleSnapshot(rushed)?.tell).toBe("discern");
  expect(qiArtContext(rushed)?.tell).toBe("discern");
  const attack = qiPreview(held, "strike")!;
  expect(attack.note).toContain("露腹");
  expect(attack.damage).toBeGreaterThan(qiPreview(rushed,"strike")!.damage);
  expect(qiPreview(rushed,"strike")!.correct).toBe(false);
  expect(qiPreview(rushed,"discern")!.correct).toBe(true);
  const options = (["guard","strike","discern"] as const).map(id=>({id,forecast:qiBattleForecast(rushed,id)!}));
  expect(autoDecision(options,rushed.qiJourney.duel!.hp,"balanced",rushed.herbs)?.id).toBe("discern");
  checkTurn(rushed, "discern");
  const next = checkTurn(held, "strike");
  expect(qiEnemyTell(next)).toContain("爪声");
  expect(next.qiJourney.last).toContain("露腹");
});

it("青蟒首合辨影可选护身或抢攻，错读后再攻要承担缠足，药气偏头仍生效", () => {
  const s = snake();
  const seen = checkTurn(s, "discern");
  const missed = checkTurn(s, "strike");
  const herb = checkTurn(s, "guard");
  expect(qiEnemyTell(seen)).toContain("七寸");
  expect(qiEnemyTell(missed)).toContain("缠");
  expect(qiEnemyTell(herb)).toContain("鳞缝");
  expect(qiPreview(herb,"strike")!.correct).toBe(true);
  const strike = qiPreview(seen,"strike")!;
  const guard = qiPreview(seen,"guard")!;
  expect([guard.correct,strike.correct]).toEqual([true,true]);
  expect(strike.damage).toBeGreaterThan(guard.damage);
  expect(strike.incoming).toBeGreaterThan(guard.incoming);
  expect(qiPreview(missed,"strike")!.incoming).toBeGreaterThan(strike.incoming);
  expect(qiPreview(missed,"guard")!.correct).toBe(true);
  expect(checkTurn(seen,"strike").qiJourney.last).toContain("七寸");
  expect(qiEnemyTell(checkTurn(missed,"guard","springBind"))).toContain("鳞缝");
});

it("过水前按实际余草与强过伤势比较首合辨影，不预扣补给", () => {
  const s = crossing();
  const copy = structuredClone(s);
  for (const method of ["herbs","relic","sense","force"] as const) {
    const plan = passagePlan(s, method, qiPower(s).hp);
    const forecast = springCrossingForecast(s, plan);
    expect(s).toEqual(copy);
    const t = act(s,method);
    const after = act(t,"discern");
    expect(forecast?.battle.hp).toBe(after.qiJourney.duel!.hp);
    expect(forecast?.incoming).toBe(qiRound(t,"discern")!.incoming);
    expect(after.month).toBe(s.month);
  }
  expect(springCrossingForecast(s,passagePlan(s,"meridian",qiPower(s).hp))).toBeNull();
});

it("低气势可读出先手收尾和本合败退，未收尾的硬攻会败退", () => {
  const seen = act(snake(),"discern");
  seen.qiJourney.duel!.hp = 10;
  const risk = springActionRisk(qiBattleForecast(seen,"strike"));
  expect(risk.warning).toContain("败退");
  const failed = act(seen, "strike");
  expect(failed.qiJourney.essence).toBe(false);
  expect(failed.injury).toBe(seen.injury + 1);
  seen.qiJourney.duel!.enemy = qiPreview(seen,"strike")!.damage;
  const win = qiBattleForecast(seen,"strike")!;
  expect(springActionRisk(win).detail).toContain("收尾");
  expect(win.incoming).toBe(0);
  expect(act(seen,"strike").qiJourney.essence).toBe(true);
});
