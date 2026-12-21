import { expect, it } from "vitest";
import { actionReceipt } from "../src/action-feedback";
import { dispatch, validState, migrateSave, type State } from "../src/core";
import { openingRun } from "../tools/opening-pace";
import { springStart, springRun } from "../tools/spring-pressure";
import { expeditionHerbReward } from "../src/expedition/content";
import { practicePair } from "../src/scene2d/practice-pair";
import { firstBreathPlan } from "../src/qi-cultivation/first-breath";
import { qiEnemyTell, qiError, qiPower, qiPreview, qiQuote, type QiAction } from "../src/qi-journey/rules";
import { passagePlan } from "../src/qi-journey/passage";
import { qiBattleForecast, springCrossingForecast } from "../src/qi-journey/battle-forecast";
import { qiBattleNext } from "../src/qi-journey/battle-result";
import { springOpening } from "../src/qi-journey/tactics";
import { qiCombatOptions } from "../src/qi-journey/combat-options";

function perform(s: State, action: QiAction) {
  return dispatch(s, { type: "qiJourney", action, id: "test-" + action });
}
function cold(s: State) {
  expect(validState(s)).toBe(true);
  return migrateSave(JSON.parse(JSON.stringify(s)));
}

it.each(["blade", "breath", "spring"] as const)("%s 药坪借草不扣实物，护车两招按相同招式结算", main => {
  const { practice, escort } = openingRun(main, false);
  const original = structuredClone(practice);
  const pair = practicePair(practice)!;
  expect(practice).toEqual(original);
  expect(pair.follow.incoming).toBe(0);
  expect(pair.follow.damage).toBeGreaterThanOrEqual(pair.ordinary.damage);
  const held = dispatch(escort, { type: "expedition", action: "guard", id: "hold" });
  expect(held.expedition.duel?.enemy).toBe(pair.first.battle.enemy);
  const cmd = { type: "expedition", action: pair.art.move, art: pair.counter.art, id: "follow" } as const;
  const hit = dispatch(held, cmd);
  expect(dispatch(cold(held), cmd)).toEqual(hit);
  expect(hit).not.toBe(held);
  expect(hit.expedition.duel?.enemy ?? 0).toBe(pair.follow.battle.enemy);
  expect(hit.month).toBe(escort.month);
  const reward = hit.expedition.cleared ? expeditionHerbReward : 0;
  expect(hit.herbs).toBe(escort.herbs - pair.first.herbs - pair.follow.herbs + reward);
  expect(validState(hit)).toBe(true);
});

it("雾林和山祠各限现场一次，旧档不补领、不接受伪造印记", () => {
  const { steps, practice } = openingRun("breath", false);
  for (const [place, action] of [["forest", "entry:moss"], ["shrine", "entry:mortar"]] as const) {
    const at = steps.find(x => x.game.adventure.step === place)!.game;
    const seen = perform(at, action);
    expect(seen.qiJourney.traces).toEqual([action.slice(6)]);
    expect(seen.month).toBe(at.month);
    expect(seen.seed).toBe(at.seed);
    expect(qiError(cold(seen), action)).toBeTruthy();
    expect(perform(practice, action)).toBe(practice);
    expect(() => migrateSave({ ...seen, version: 93 })).toThrow();
  }
  expect(migrateSave({ ...practice, version: 93 })).toEqual(practice);
  for (const traces of [["moss","moss"], ["x"], ["listen","gather"], []]) {
    expect(validState({ ...practice, qiJourney: { ...practice.qiJourney, traces } })).toBe(false);
  }
});

it("长修遵守会期，石沿机缘二选一，旧档、拒领和封顶只读", () => {
  const { finish } = openingRun("breath", false);
  const plan = firstBreathPlan(finish)!;
  const next = dispatch(finish, { type:"advance", activity:"cultivate", months:plan.months, id:"sit" });
  expect(next.month).toBe(finish.month + plan.months);
  expect(next.qi).toBe(finish.qi + plan.gain);
  expect(next.pending).toBeTruthy();
  expect(firstBreathPlan(next)).toBeNull();
  const ready = { ...finish, qi: 36, study: 1 };
  expect(perform({ ...ready, qi: 35 }, "entry:listen").study).toBe(1);
  expect(qiError({ ...ready, study: 4 }, "entry:listen")).toBeTruthy();
  const listen = cold(perform(ready, "entry:listen"));
  expect(listen.study).toBe(2);
  expect(perform(listen,"entry:gather")).toBe(listen);
  expect(qiQuote(ready, "entry:gather").settlement.reward).toEqual({ herbs: 2 });
  const full = { ...ready, herbs: 1e9 };
  expect(perform(full, "entry:gather")).toBe(full);
  expect(perform(next, "entry:gather")).toBe(next);
  const gather = cold(perform(ready, "entry:gather"));
  expect(gather.herbs).toBe(ready.herbs + 2);
  expect(gather.month).toBe(ready.month);
  expect(perform(gather,"entry:listen")).toBe(gather);
});

it.each([["blade","cutWater",16,0],["spring","drawRoots",0,1],["breath","holdBreath",0,0]] as const)(
  "%s 渡水消耗与先手、预演与读档后的实战一致", (main, action, lead, herbs) => {
    const start = springStart(main, main === "blade" ? "sword" : "vial");
    const s = springRun(start, "read").steps.find(x => x.qiJourney.node === 2)!;
    const plan = passagePlan(s, action, qiPower(s).hp);
    expect(plan.error).toBe("");
    const forecast = springCrossingForecast(s, plan)!;
    expect(qiQuote(s, action).settlement.cost.herbs).toBe(herbs);
    const ordinary = cold(perform(s, "readEddy"));
    expect(ordinary.qiJourney.duel?.effect).toBe("discern");
    expect(springOpening(ordinary)).toBeUndefined();
    const crossed = cold(perform(s, action));
    expect(springOpening(crossed)).toBe(action);
    expect(crossed.herbs).toBe(s.herbs - herbs);
    expect(crossed.month).toBe(s.month);
    expect(crossed.qiJourney.duel).toMatchObject({ enemy:100-lead, hp:plan.vigor, effect:main === "blade" ? "strike" : "guard" });
    const actionMove = main === "spring" ? "guard" : main === "blade" ? "strike" : "discern";
    const art = main === "breath" ? "qiWave" : undefined;
    expect(forecast.incoming).toBe(0);
    expect(forecast.herbs).toBe(0);
    expect(qiCombatOptions(crossed).find(o => o.id === (art ?? actionMove))?.brief).toContain("免伤");
    if (main === "blade") {
      expect(qiEnemyTell(crossed)).toContain("横剑");
      const chase = qiBattleForecast(crossed, "strike", "swordRush")!;
      expect(chase.damage).toBeGreaterThan(forecast.damage);
      expect(chase.incoming).toBeGreaterThan(0);
    }
    if (main === "breath") {
      expect(qiCombatOptions(crossed).find(o => o.id === "qiWave")?.concealed).toBe(false);
      expect(qiBattleForecast(crossed, "discern")!.incoming).toBeGreaterThan(0);
    }
    if (art) expect(qiCombatOptions(crossed).some(o => o.id === art && !o.disabled && !o.category)).toBe(true);
    const hit = dispatch(crossed, { type:"qiJourney", action:actionMove, art, id:"first" });
    expect(hit.herbs).toBe(crossed.herbs);
    expect(springOpening(cold(hit))).toBeUndefined();
    expect(perform(hit,"pluckByRoot")).toBe(hit);
    expect(hit.qiJourney.duel).toMatchObject({enemy:forecast.battle.enemy, hp:forecast.battle.hp});
    expect(perform(crossed,action)).toBe(crossed);
    for (const other of ["holdBreath","drawRoots","cutWater"] as const)
      if (other !== action) expect(perform(s, other)).toBe(s);
  });

it("小周天辨流与截水择一，离开回水、未贯通或主修未熟练都不能引蟒", () => {
  const start = springStart("blade","sword");
  const s = springRun(start, "read").steps.find(x => x.qiJourney.node === 2)!;
  const early = structuredClone(s);
  early.qiJourney.cultivation.middle = false;
  const untrained = structuredClone(s);
  untrained.growth.training.blade = 0;
  for (const blocked of [start, early, untrained, perform(s,"cutWater")])
    expect(perform(blocked,"readEddy")).toBe(blocked);
  const next = perform(s,"readEddy");
  expect(next.qiJourney.duel).toMatchObject({ turn:0, enemy:100, hp:s.qiJourney.vigor, effect:"discern" });
  expect([next.herbs,next.stones,next.month,next.seed,next.injury,next.workshop.ward]).toEqual(
    [s.herbs,s.stones,s.month,s.seed,s.injury,s.workshop.ward]);
  expect(perform(next,"cutWater")).toBe(next);
  expect(perform(next,"readEddy")).toBe(next);
  const low = structuredClone(next);
  low.qiJourney.duel!.hp = 2;
  expect(qiBattleForecast(low,"guard")?.outcome).toBe("ongoing");
  const lost = perform(low,"strike");
  expect(lost.qiJourney.duel).toBeNull();
  expect(qiBattleNext(low,lost,"loss")).toContain("守势化劲");
});

it.each(["blade","spring","breath"] as const)("%s 辨流引蟒后读档仍在浅滩，抢攻与卸尾分出两种后招，寻常辨影不重复触发", main => {
  const start = springStart(main, main === "blade" ? "sword" : "vial");
  const s = springRun(start, "read").steps.find(x => x.qiJourney.node === 2)!;
  const at = perform(s,"readEddy");
  const reloaded = cold(at);
  expect(qiEnemyTell(reloaded)).toContain("浅滩");
  expect(qiEnemyTell(perform(perform(s,"herbs"),"discern"))).not.toContain("浅滩");
  const forecast = springCrossingForecast(s,passagePlan(s,"readEddy",qiPower(s).hp));
  expect(forecast).toEqual(qiBattleForecast(reloaded,"strike"));
  const guard = qiPreview(reloaded,"guard")!, strike = qiPreview(reloaded,"strike")!;
  expect(guard.correct && strike.correct).toBe(true);
  expect(guard.incoming).toBeLessThan(strike.incoming);
  expect(guard.damage).toBeLessThan(strike.damage);
  for (const move of ["guard","strike"] as const) {
    const next = perform(at,move);
    expect(next).toEqual(perform(reloaded,move));
    expect(qiEnemyTell(cold(next))).toContain(move === "strike" ? "缠" : "鳞缝");
    expect(next.qiJourney.last).toContain(move === "strike" ? "白鳞" : "卸在浅滩");
    expect(next.qiJourney.duel).toEqual(qiBattleForecast(at,move)!.battle);
  }
});

it("石纹须配合古阵经历才能识阵，伏肩劲仅在岩獾扑来时触发，识兽引蛇实扣两株", () => {
  const start = springStart("breath","vial");
  start.sense = 6;
  start.qiJourney.traces = ["moss", "mortar"];
  expect(qiError(start, "enter:array")).toBeTruthy();
  start.qiJourney.preparations[0]!.wander = 3;
  expect(qiError(start, "enter:array")).toBe("");
  const entered = perform(start, "enter:array");
  expect(qiPreview(entered,"guard")?.note).toContain("伏肩劲");
  expect(qiPreview(perform(entered,"guard"),"guard")?.note).not.toContain("伏肩劲");
  const s = springRun(start,"read").steps.find(x => x.qiJourney.node === 2)!;
  expect(perform(s, "mossStep").qiJourney.duel?.enemy).toBe(94);
  const untrained = structuredClone(s);
  untrained.qiJourney.people.beastLesson = false;
  expect(perform(untrained, "baitSnake")).toBe(untrained);
  const bait = perform(s, "baitSnake");
  expect(bait.herbs).toBe(s.herbs - 2);
  expect(bait.qiJourney.duel?.enemy).toBe(88);
  expect(qiError({ ...s, herbs:1 }, "baitSnake")).toBeTruthy();
  s.qiJourney.gates = 1;
  expect(qiError(s, "mossStep")).toBeTruthy();
});

it("长春循根只能在回水处择一，取草离开不结算战果、不重入、不空手取药", () => {
  const s = springRun(springStart("spring", "vial"), "read").steps.find(x => x.qiJourney.node === 2)!;
  const take = (state: State) => perform(state, "pluckByRoot");
  expect(qiQuote(s, "pluckByRoot")).toMatchObject({ months:0, error:"", settlement:{cost:{herbs:1}} });
  for (const blocked of [{ ...s, herbs:0 }, perform(s,"drawRoots"), perform(s,"relic"),
      {...s, qiJourney:{...s.qiJourney, gates:1}},
      springRun(springStart("breath", "vial"), "read").steps.find(x => x.qiJourney.node === 2)!])
    expect(take(blocked)).toBe(blocked);
  const n = cold(take(s));
  expect(actionReceipt(s, n, { type: "qiJourney", action: "pluckByRoot" })?.title).toContain("凝露草已入囊");
  expect(take(cold(s))).toEqual(n);
  expect(n.qiJourney).toMatchObject({essence:true, node:0, duel:null, people:{scales:false}});
  expect(n.qiJourney.springFind).toBeUndefined();
  expect(n.qiJourney.shadows).toEqual(s.qiJourney.shadows);
  expect(n).toMatchObject({herbs:s.herbs - 1, stones:s.stones, foundation:s.foundation, month:s.month, seed:s.seed});
  expect(take(n)).toBe(n);
  expect(perform(n, "enter:medicine")).toBe(n);
});
