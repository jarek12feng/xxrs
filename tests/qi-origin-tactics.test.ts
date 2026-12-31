import { beforeAll, expect, it } from "vitest";
import { dispatch, migrateSave, validState, type State } from "../src/core";

import { qiPreview, type QiAction } from "../src/qi-journey/rules";
import { qiEntryCheckpoint } from "../tools/forward-growth-audit";

let first: State, python: State;

function act(s: State, action: QiAction) {
  const cmd = { type: "qiJourney", id: "origin-test-" + s.seen.length, action } as const;
  const next = dispatch(s, cmd);
  expect(next).not.toBe(s);
  expect(dispatch(next, cmd)).toBe(next);
  expect(validState(next)).toBe(true);
  return next;
}

beforeAll(() => {
  first = act(qiEntryCheckpoint(), "enter:medicine");
  let s = first;
  for (const move of ["guard", "strike", "discern", "guard", "strike"] as const) {
    if (!s.qiJourney.duel) break;
    s = act(s, move);
  }
  python = act(s, "herbs");
});

it("根骨、悟性和神识需要不同的前招，错读与连按不能触发", () => {
  const s = act(python, "strike");
  const braced = qiPreview({ ...s, root: 8 }, "guard")!;
  expect(braced.tactic).toBe("沉肩");
  expect(braced.incoming).toBeLessThan(qiPreview(s, "guard")!.incoming);
  const shadow = act(first, "strike");
  expect(qiPreview({ ...shadow, sense: 7 }, "discern")?.tactic).toBeUndefined();
  expect(qiPreview({ ...shadow, sense: 8 }, "discern")?.tactic).toBe("追影");
  expect(qiPreview(shadow, "guard")?.tactic).toBeUndefined();
  const feint = act(act(first, "guard"), "guard");
  expect(qiPreview(feint, "discern")?.tactic).toBe("识虚");
  expect(qiPreview({ ...feint, wisdom: 4 }, "discern")?.tactic).toBeUndefined();
});

it("淬脉后重走熟路可提前整备，重读后不丢进度，也不能提前入府", () => {
  const s = qiEntryCheckpoint();
  s.qiJourney.gates = 1;
  s.qiJourney.preparations[0]!.medicine = 3;
  s.qiJourney.preparations[0]!.wander = 0;
  s.qiJourney.people.scout = true;
  s.qi = 179;
  const prepare = {id:"practice",type:"qiJourney", action:"prep:medicine:prepare"} as const;
  expect(dispatch(s,prepare)).toBe(s);
  s.qi++;
  expect(dispatch(s,{...prepare,action:"prep:wander:prepare"})).toBe(s);
  const prepared = dispatch(s,prepare);
  expect(prepared.qiJourney.preparations[1]!.medicine).toBe(1);
  const received = migrateSave(prepared);
  const next = act(received,"prep:medicine:origin");
  expect(next.qiJourney.preparations[1]!.medicine).toBe(2);
  next.qiJourney.preparations[1]!.medicine = 3;
  expect(dispatch(next,{...prepare,action:"enter:medicine",id:"vault"})).toBe(next);
});
