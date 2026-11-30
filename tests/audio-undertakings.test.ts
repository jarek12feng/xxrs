import { expect, it } from "vitest";
import { createCultivator } from "../tools/cultivator-fixture";
import { dispatch, type Intent } from "../src/core";
import { actionSound, battleMoveSound } from "../src/action-sound";
import type { Undertaking } from "../src/qi-cultivation/state";

it.each([
  ["circulation", "cultivation:spread", "upgrade"],
  ["relic", "cultivation:spread", "array-open"],
  ["herb", "cultivation:harvest", "gather"],
  ["alchemy", "cultivation:condense", "medicine"],
  ["herbs", "cultivation:warm", "gather"],
  ["watch", "cultivation:shelter", "guard"],
  ["copy", "cultivation:restore", "study"],
] as const)("%s 完成、失手、撤回使用真实结算音效", (kind, action, cue) => {
  const s = createCultivator("修行声音", "wood", 42);
  s.qiJourney.cultivation.middle = false;
  s.qiJourney.cultivation.relic = false;
  s.qiJourney.cultivation.work = {
    kind: kind as Undertaking, progress: kind === "circulation" || kind === "relic" ? 5 : 2,
    pressure: kind === "alchemy" ? 3 : 0, vigor: 10, prepared: true, turn: 5,
  };
  const intent: Intent = { type: "qiJourney", action };
  const n = dispatch(s, { ...intent, id: `finish-${kind}` });
  expect(n).not.toBe(s);
  expect(n.qiJourney.cultivation.work).toBeNull();
  expect(actionSound(s, n, intent)).toBe(cue);
  const weak = structuredClone(s);
  weak.qiJourney.cultivation.work!.vigor = 1;
  const failed = dispatch(weak, { ...intent, id: `fail-${kind}` });
  expect(failed.qiJourney.cultivation.work).toBeNull();
  expect(actionSound(weak, failed, intent)).toBe("failure");
  const withdraw = { type: "qiJourney", action: "cultivation:withdraw" } as const;
  const left = dispatch(s, { ...withdraw, id: `leave-${kind}` });
  expect(left.qiJourney.cultivation.work).toBeNull();
  expect(actionSound(s, left, withdraw)).toBe("rest");
});

it.each(["zhaoxuan", "brokenStele"] as const)("%s 逐手交锋与退场有对应音效", site => {
  let s = createCultivator("险阵声音", "wood", 42);
  s.realm = 1;
  Object.assign(s.secretPact, { site, trial: "crossing", hazard: { hp: 100, progress: 0, turn: 0 } });
  for (const [action, cue] of [["guardFlow", "guard"], ["readFlow", "discern"], ["breakFlow", "victory"]] as const) {
    const intent = { type: "secretPact", action } as const;
    const next = dispatch(s, { ...intent, id: `flow-${action}` });
    expect(next).not.toBe(s);
    expect(actionSound(s, next, intent)).toBe(cue);
    s = next;
  }
  s.secretPact.hazard = { hp: 1, progress: 0, turn: 0 };
  const loss = { type: "secretPact", action: "breakFlow" } as const;
  expect(battleMoveSound(loss)).toBe("strike");
  const lost = dispatch(s, { ...loss, id: "flow-loss" });
  expect(lost.secretPact.hazard).toBeNull();
  expect(actionSound(s, lost, loss)).toBe("failure");
  const withdraw = { type: "secretPact", action: "withdrawFlow" } as const;
  const left = dispatch(s, { ...withdraw, id: "flow-leave" });
  expect(left.secretPact.hazard).toBeNull();
  expect(actionSound(s, left, withdraw)).toBe("rest");
});
