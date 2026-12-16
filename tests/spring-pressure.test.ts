import { beforeAll, expect, it } from "vitest";
import { dispatch, migrateSave, validState, type State } from "../src/core";
import { qiArtContext, qiEnemyTell, qiPower, qiPreview, qiRound, type QiAction } from "../src/qi-journey/rules";
import { qiBattleForecast, springActionRisk, springCrossingForecast, springReserve } from "../src/qi-journey/battle-forecast";
import { qiCombatOptions } from "../src/qi-journey/combat-options";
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

it("青蟒第二合受抢攻就潜身，水泡与药气偏头各有来势，重读存档不换招", () => {
  const flank = checkTurn(snake(), "discern");
  const dived = checkTurn(flank,"strike");
  const medicine = checkTurn(flank,"guard");
  const idle = checkTurn(flank,"discern");
  expect(qiEnemyTell(medicine)).toContain("鳞缝");
  expect(qiEnemyTell(idle)).toContain("昂首");
  expect(qiEnemyTell(dived)).toContain("水泡逆流");
  expect(qiEnemyTell(dived)).not.toMatch(/辨影|反击|守势/);
  expect(qiBattleSnapshot(dived)?.tell).toBe("discern");
  expect(qiArtContext(dived)?.tell).toBe("discern");
  expect(qiPreview(dived,"strike")?.correct).toBe(false);
  expect(qiPreview(dived,"discern")?.correct).toBe(true);
  expect(qiPreview(idle,"strike")?.correct).toBe(true);
  expect(qiEnemyTell(migrateSave(JSON.parse(JSON.stringify(dived))))).toBe(qiEnemyTell(dived));
  const seen = checkTurn(dived,"discern");
  expect(seen.qiJourney.last).toContain("浮石");
  expect(qiEnemyTell(seen)).not.toContain("水泡");
});

it("凝神探路只换来下一合精算，辨流引蟒入水时已有此利，费用与退败警示始终可见", () => {
  const first = snake();
  const seen = act(first,"discern");
  const eddy = act(crossing(),"readEddy");
  const held = act(seen,"guard");
  for (const s of [first, held, seen, eddy]) {
    const source = structuredClone(s);
    const choices = qiCombatOptions(s);
    expect(s).toEqual(source);
    for (const choice of choices.filter(o => !o.disabled && o.forecast?.outcome !== "loss")) {
      const exact = s === seen || s === eddy;
      const preview = choice.preview!;
      if (exact) {
        expect(preview).toContain(`承伤 ${choice.forecast!.incoming}`);
        expect(preview).toContain("气势余");
      } else {
        expect(preview).not.toMatch(/伤害 \d|承伤 \d|气势余|收尾/);
        expect(preview).toContain("余势");
      }
      if (choice.forecast!.herbs) expect(preview).toContain(`耗草 ${choice.forecast!.herbs}`);
    }
  }
  expect([29,30,50,51].map(n=>springReserve(n,100))).toEqual(["余势不及三成","余势至多一半","余势至多一半","余势过半"]);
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
  expect(springActionRisk(win).result).toContain("收尾");
  expect(win.incoming).toBe(0);
  expect(act(seen,"strike").qiJourney.essence).toBe(true);
});

it("外露线索不替玩家选招，功法耗草与败退风险保留，完整结果可推演", () => {
  const s = rock();
  const held = act(s, "guard");
  const seen = act(snake(), "discern");
  for (const state of [s, held, act(s, "strike"), snake(), seen, act(snake(), "guard"), act(snake(), "strike")]) {
    expect(qiEnemyTell(state)).not.toMatch(/守势|反击|辨影|守住|可抢攻/);
  }
  const bind = qiCombatOptions(s).find(option => option.id === "springBind")!;
  expect(bind.disabled).toBe(false);
  expect(bind.brief).toContain("耗草 1");
  expect(bind.brief).not.toMatch(/削势|承伤|收尾|气势余/);
  expect(bind.preview).toContain("耗草 1");
  expect(bind.preview).toContain("余势");
  expect(bind.preview).not.toMatch(/承伤 \d|气势余 \d|收尾/);
  const seenBind = qiCombatOptions(seen).find(option => option.id === "springBind")!;
  expect(seenBind.preview).toContain(`气势余 ${qiRound(seen, "guard", "springBind")!.battle.hp}`);
  seen.qiJourney.duel!.hp = 1;
  const unsafe = qiCombatOptions(seen).find(option => option.id === "strike")!;
  expect(unsafe.warning).toContain("本合将败退");
  expect(unsafe.preview).toContain("气势余 0");
  expect(unsafe.forecast?.outcome).toBe("loss");
});
