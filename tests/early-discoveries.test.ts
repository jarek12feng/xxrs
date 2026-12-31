import { expect, it } from "vitest";

import { dispatch, validState, migrateSave, type State } from "../src/core";
import { openingRun } from "../tools/opening-pace";

import { firstBreathPlan } from "../src/qi-cultivation/first-breath";
import { qiError, qiQuote, type QiAction } from "../src/qi-journey/rules";

function perform(s: State, action: QiAction) {
  return dispatch(s, { type: "qiJourney", action, id: "test-" + action });
}
function cold(s: State) {
  expect(validState(s)).toBe(true);
  return migrateSave(JSON.parse(JSON.stringify(s)));
}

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
  expect(() => migrateSave({ ...practice, version: 93 })).toThrow();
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
