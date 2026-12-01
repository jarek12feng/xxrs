import { expect, it } from "vitest";
import { actionReceipt } from "../src/action-feedback";
import { dispatch, migrateSave, validState } from "../src/core";
import { goldenRetreat } from "../src/growth-continuity/golden-retreat";
import { conclaveCheckpoint } from "../tools/conclave-checkpoint";
import outer from "../docs/outer-sea-continuation-20261113/normal-save-month1399.json";
import nascent from "../docs/lizhao-continuation-20261113/normal-save-month2921.json";

it("accumulates to the threshold in one confirmation, then leaves the breakthrough to the player", () => {
  const s = migrateSave(outer);
  const plan = goldenRetreat(s, "goldenMiddle")!;
  expect(plan).toMatchObject({ target: 299, error: "", reachesTarget: true });
  expect(plan.batchMonths).toBeGreaterThan(120);
  const advance = { type: "advance", activity: "cultivate", months: plan.batchMonths } as const;
  const againstLimit = dispatch(s, { ...advance, id: "ordinary" });
  expect(againstLimit).toBe(s);
  const next = dispatch(s, { ...advance, until: "goldenMiddle", id: "plan" });
  let earlier = s;
  for (let used = 0; used < plan.batchMonths; used += 120)
    earlier = dispatch(earlier, { ...advance, months: Math.min(120, plan.batchMonths - used), id: `batch-${used}` });
  expect(next).toEqual({ ...earlier, seen: next.seen });
  expect(next.conclave.stage).toBe(0);
  expect(next.outerSea.cultivation).toBe(299);
  expect(validState(next)).toBe(true);
});

it("cultivates to opening day with the regular letter, without travelling or entering a contest", () => {
  const s = conclaveCheckpoint();
  s.outerSea.notice = s.month - 443;
  s.outerSea.reminded = false;
  const plan = goldenRetreat(s, "conclaveMeeting")!;
  expect(plan).toMatchObject({ batchMonths: 157, stopsForMeeting: true, error: "" });
  const intent = { type: "advance", activity: "cultivate", until: "conclaveMeeting", months: plan.batchMonths } as const;
  const n = dispatch(s, { ...intent, id: "cultivate-to-opening" });
  expect(n.month).toBe(s.month + 157);
  expect(n.outerSea.cultivation).toBe(s.outerSea.cultivation + plan.batchGain);
  expect(n.outerSea.reminded).toBe(true);
  expect(n.conclave).toEqual(s.conclave);
  expect(n.outerSea.location).toBe(s.outerSea.location);
  const receipt = actionReceipt(s, n, intent);
  expect(receipt?.next).toContain("顾沧遥来信");
  expect(receipt?.retreatRevealCue).toBe("signal-reply");
  expect(goldenRetreat(n, "conclaveMeeting")).toBeNull();
  const capped = { ...s, outerSea: { ...s.outerSea, cultivation: 598 } };
  expect(goldenRetreat(capped, "conclaveMeeting")).toMatchObject({ reachesTarget: true, stopsForMeeting: false });
});

it("fills the core while leaving the formal rite and its lifespan reserve intact", () => {
  const s = migrateSave(nascent);
  const plan = goldenRetreat(s, "nascentPreparation")!;
  expect(plan).toMatchObject({ target: 1200, error: "", reachesTarget: true });
  const intent = { type: "advance", activity: "cultivate", until: "nascentPreparation", months: plan.batchMonths } as const;
  expect(dispatch(s, { ...intent, months: plan.batchMonths + 1, id: "over-plan" })).toBe(s);
  const n = dispatch(s, { ...intent, id: "fill-core" });
  expect(n.outerSea.cultivation).toBe(1200);
  expect(n.nascentSoul).toEqual(s.nascentSoul);
  expect(n.stones).toBe(s.stones);
  expect(n.herbs).toBe(s.herbs);
  expect(n.realm).toBe(2);
  const old = { ...s, age: s.limit - 30 };
  expect(goldenRetreat(old, "nascentPreparation")?.error).toContain("正式叩关");
  expect(dispatch(old, { ...intent, months: 1, id: "keep-reserve" })).toBe(old);
});
