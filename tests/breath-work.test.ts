import { beforeAll, expect, it } from "vitest";
import { createSSRApp } from "vue";
import { renderToString } from "vue/server-renderer";
import { createGame, dispatch, migrateSave, validState, type Intent, type State } from "../src/core";
import { originWindow } from "../src/origin-road/window";
import PracticeChoices from "../src/presentation/PracticeChoices.vue";
import { cultivationMonth, incidentalPractice } from "../src/progression";
import { practiceCosts, retreatPlan } from "../src/retreat";
import { foundationStep } from "../tools/foundation-playthrough";

function send(s: State, c: Intent) {
  const next = dispatch(s, { ...c, id: "breath-" + s.seen.length });
  if (s === next || !validState(next)) throw Error(JSON.stringify([c, s.month]));
  return next;
}
function work(s: State, months: number) {
  while (months > 0) {
    const batch = Math.min(12, months);
    s = send(s, { type: "advance", activity: "work", months: batch });
    months -= batch;
  }
  return s;
}

let learned: State, sword: State, breath: State;
beforeAll(() => {
  let s = createGame("怀安", "sword", 42, "insightful", "male");
  for (let i = 0; i < 300 && !s.qiJourney.originRoad; i++)
    s = send(s, foundationStep(s, true, "wander"));
  s = send(work(s, 8), { type: "learn", technique: "breath" });
  learned = send(s, { type: "equip", technique: "breath" });
  s = send(s, { type: "trainTechnique", technique: "breath" });
  sword = send(s, { type: "advance", activity: "train", months: 8 - s.mastery });
  breath = send(sword, { type: "equip", technique: "breath" });
});

it("同档同额备钱、布阵十年，归元息能赶上断峡护渡；改回剑经不再享有劳作兼修", () => {
  const { deadline, target } = originWindow(breath)!;
  function ready(start: State) {
    let s = work(start, 36);
    s = send(s, { type: "advance", activity: "cultivate", months: 120, spiritArray: true });
    return send(s, { type: "advance", activity: "cultivate", months: retreatPlan(s, "long", target).batchMonths });
  }
  const early = ready(breath), late = ready(sword);
  expect(early.stones).toBe(late.stones);
  expect([early.qi, late.qi]).toEqual([target, target]);
  expect(early.month).toBeLessThanOrEqual(deadline);
  expect(late.month).toBeGreaterThan(deadline);
  expect(send(early, { type: "qiJourney", action: "road:chase" }).qiJourney.originRoad?.outcome).toBe("chase");
  expect(originWindow(late)).toBeNull();
  const switched = send(breath, { type: "equip", technique: "blade" });
  expect(ready(switched).month).toBe(late.month);
});

it("报价按实际兼修重算，逐月读档与分批筹资布阵相同", () => {
  const { target } = originWindow(breath)!;
  const estimate = practiceCosts(breath, target, 40).array!;
  let s = work(breath, estimate.work);
  let split = breath;
  for (let i = 0; i < estimate.work; i++) split = migrateSave(work(split, 1));
  for (const field of ["age", "seed", "stones", "qi", "cultivationRemainder"] as const)
    expect(split[field]).toBe(s[field]);
  const funds = s.stones;
  while (s.qi < target) {
    const plan = practiceCosts(s, target, 40).array!;
    expect(plan.work).toBe(0);
    s = send(s, { type: "advance", activity: "cultivate", months: Math.min(120, plan.months), spiritArray: true });
  }
  expect(s.month - breath.month).toBe(estimate.total);
  expect(funds - s.stones).toBe(estimate.fee);
  expect(s.stones).toBeGreaterThanOrEqual(40);
});

it("归元息随修为与余寿结算，兼修不追过清修，旧余数不翻倍，寿尽当月无所得", () => {
  for (const [s, rate] of [[learned, 0.6], [breath, 0.8]] as const) {
    for (const remaining of [1, 120, 241, 480]) {
      const base = { ...s, age: s.limit - remaining, cultivationRemainder: 239 };
      const total = (p: { gain: number; remainder: number }) => p.gain * 240 + p.remainder - 239;
      const trained = total(cultivationMonth(base));
      const wages = total(incidentalPractice(base, "work"));
      expect(wages).toBe(Math.floor(trained * rate));
      expect(wages).toBeLessThan(trained);
    }
  }
  const last = { ...breath, age: breath.limit - 1 };
  const dead = work(last, 1);
  expect(dead.status).toBe("dead");
  expect(dead.stones).toBe(last.stones);
  expect(dead.qi).toBe(last.qi);
});

it("劳作现场只在归元息主修期间说明兼修程度", async () => {
  const view = (game: State) => renderToString(createSSRApp(PracticeChoices, {
    game, plan: null, disabled: false, modelValue: "work",
  }));
  expect(await view(learned)).toContain("清修的 60%");
  expect(await view(breath)).toContain("清修的 80%");
  expect(await view(sword)).not.toContain("归元息");
});
