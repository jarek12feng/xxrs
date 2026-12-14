import { expect, it } from "vitest";
import { dispatch, validState } from "../src/core";
import { autoDecision } from "../src/combat/auto-plan";
import { qiCombatOptions } from "../src/qi-journey/combat-options";
import { springRun, springStart } from "../tools/spring-pressure";

for (const main of ["spring", "blade", "breath"] as const) {
  for (const relic of ["sword", "vial"] as const) {
    it(main + " / " + relic + " · 刚贯通小周天，读招与过水取舍影响胜负，授权用草时可自动取材", () => {
      const start = springStart(main, relic);
      expect(start.journey.main).toBe(main);
      expect(springRun(start, "strike").steps.some(s => s.qiJourney.node === 2)).toBe(false);
      const forced = springRun(start, "read", "force");
      expect(forced.steps.some(s => s.qiJourney.node === 3)).toBe(true);
      expect(forced.finish.qiJourney.essence).toBe(false);
      expect(forced.finish.injury).toBeGreaterThan(start.injury);
      for (const strategy of ["read","style","balanced","cautious"] as const) {
        const { finish } = springRun(start, strategy);
        expect(finish.qiJourney.essence, strategy).toBe(true);
        expect(validState(finish)).toBe(true);
      }
    });
  }
}

it("守住用草上限，保留手排抢攻；强渡败退后能养伤改走草药护脉", () => {
  const spring = springStart("spring","vial");
  const stopped = springRun(spring, "style", "herbs", 0);
  expect(stopped.finish.qiJourney.duel).toBeTruthy();
  expect(stopped.finish.herbs).toBe(stopped.steps[0]!.herbs);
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
