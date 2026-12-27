import { expect, it } from "vitest";
import { dispatch, validState } from "../src/core";
import { autoDecision } from "../src/combat/auto-plan";
import { qiCombatOptions } from "../src/qi-journey/combat-options";
import { actionReceipt } from "../src/action-feedback";
import { settlementReceipt } from "../src/scene2d/combat/battle-settlement";
import { recordBattleTurn } from "../src/scene2d/combat/battle-contribution";
import { springRun, springStart } from "../tools/spring-pressure";

for (const main of ["spring", "blade", "breath"] as const) {
  for (const relic of ["sword", "vial"] as const) {
    it(main + " / " + relic + " · 刚贯通小周天，读招与过水取舍影响胜负，授权用草时可自动取材", () => {
      const start = springStart(main, relic);
      expect(start.journey.main).toBe(main);
      expect(springRun(start, "strike").steps.some(s => s.qiJourney.node === 2)).toBe(false);
      const forced = springRun(start, "read", "force");
      expect(forced.steps.some(s => s.qiJourney.node === 3)).toBe(true);
      // Two pauses to recover stamina give the spring/vial build just
      // enough time to finish the python. Forcing the ford still costs one injury.
      const survives = main === "spring" && relic === "vial";
      expect(forced.finish.qiJourney.essence).toBe(survives);
      if (survives) {
        expect(forced.steps.at(-2)?.qiJourney.duel).toMatchObject({ hp:3, enemy:1 });
        expect(forced.finish.injury).toBe(start.injury + 1);
        expect(validState(forced.finish)).toBe(true);
      }
      expect(forced.finish.injury).toBeGreaterThan(start.injury);
      for (const strategy of ["read","style","balanced","cautious"] as const) {
        const { finish } = springRun(start, strategy);
        expect(finish.qiJourney.essence, strategy).toBe(true);
        expect(validState(finish)).toBe(true);
      }
    });
  }
}

it.each([0, 3])("长春配瓶每场限用 %i 株，过水另付三株，重压前可藏锋接截势", limit => {
  const start = springStart("spring", "vial");
  for (const strategy of ["style", "cautious", "balanced"] as const) {
    const { steps, finish } = springRun(start, strategy, "herbs", limit);
    const crossing = steps.find(s => s.qiJourney.node === 2)!;
    expect(crossing, strategy).toBeDefined();
    const snake = steps.find(s => s.qiJourney.node === 3)!;
    expect(steps[0].herbs - crossing.herbs).toBeLessThanOrEqual(limit);
    expect(crossing.herbs - snake.herbs).toBe(3);
    expect(snake.herbs - finish.herbs).toBeLessThanOrEqual(limit);
    expect(finish.injury).toBe(start.injury);
    if (limit === 0) {
      const rock = steps.filter(s => s.qiJourney.node === 1);
      const guard = rock.findIndex(s => s.qiJourney.last.includes("藏锋守势"));
      expect(guard).toBeGreaterThan(0);
      expect(rock[guard + 1].qiJourney.last).toContain("截势断流");
      expect(rock.every(s => s.herbs === steps[0].herbs)).toBe(true);
      expect(steps.filter(s => s.qiJourney.node === 3).every(s => s.herbs === snake.herbs)).toBe(true);
    }
    if (limit || strategy === "style") expect(finish.qiJourney.essence, strategy).toBe(true);
    expect(validState(finish)).toBe(true);
  }
});

it.each([0, 3])("上限 %i 株时，战报分列过水和斗法的实际耗草，读档续战不追记过水", limit => {
  const { steps, inputs, finish } = springRun(springStart("spring", "vial"), "style", "herbs", limit);
  const crossing = steps.find(s => s.qiJourney.node === 2)!;
  const snake = steps.find(s => s.qiJourney.node === 3)!;
  const receipt = actionReceipt(steps.at(-2)!, finish, inputs.at(-1)!)!;
  let report;
  for (let i = steps.indexOf(snake); i < steps.length - 1; i++)
    report = recordBattleTurn(report, steps[i]!, inputs[i + 1]!, false);
  expect(finish.qiJourney.essence).toBe(true);
  const full = settlementReceipt("story", receipt, crossing, finish, false, report);
  expect(full.breakdown).toBe(`灵草 · 过水 3 株 · 斗法 ${snake.herbs - finish.herbs} 株`);
  expect(settlementReceipt("story", receipt, snake, finish, true, report).breakdown).toBe("");
});

it("保留手排抢攻；强渡败退后能养伤改走草药护脉", () => {
  const start = springStart("blade","sword");
  const lost = springRun(start, "read", "force").finish;
  const rested = dispatch(lost, { type:"advance", activity:"rest", months:1, id:"rest-for-retry" });
  expect(rested.injury).toBeLessThan(lost.injury);
  const retry = springRun(rested, "read");
  expect(retry.finish.qiJourney.essence).toBe(true);
  const seen = retry.steps.find(s => s.qiJourney.node === 3 && s.qiJourney.duel?.turn === 1)!;
  const options = qiCombatOptions(seen);
  const hp = seen.qiJourney.duel!.hp;
  expect(autoDecision(options,hp,"balanced",seen.herbs,"swordRush")?.id).toBe("swordRush");
});
