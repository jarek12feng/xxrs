import { expect, it } from "vitest";
import { dispatch, migrateSave, validState, type State } from "../src/core";
import { actionReceipt } from "../src/action-feedback";
import { realmPressure } from "../src/realm-pressure";
import { eligibleOffice, recognitionQuote, runRecognition } from "../src/recognition/rules";
import { additionalStoryRoute } from "../src/wayfaring/additional-story";
import qi from "../docs/promotion-save-play-20261116/foundation-ready.json";
import foundation from "../docs/foundation-completion-20261113/normal-save-month1240.json";
import golden from "../docs/normal-travel-review-20261116/golden-month1866.json";

const skill = { type: "recognition", action: { kind: "undertake", tier: 0, method: "skill" } } as const;
const supplies = { ...skill, action: { ...skill.action, method: "supplies" } } as const;
function takeOffice(game: State) {
  const s = dispatch(game, { type: "recognition", action: { kind: "appoint" }, id: "invite" });
  expect(s.recognition.office).toBeGreaterThan(0);
  return s;
}

it.each([["筑基", foundation, "灵息"], ["金丹", golden, "丹元"]] as const)(
  "山口重行依境界退兽，花费、履历和交差只算一次 · %s",
  (realm, save, ability) => {
    const s = realm === "金丹" ? migrateSave(save) : takeOffice(migrateSave(save));
    const old = structuredClone(s);
    const quote = recognitionQuote(s, skill.action);
    expect(quote).toMatchObject({ months: 1, herbs: 0, error: "" });
    expect(additionalStoryRoute(s, skill)?.note).toContain(ability);
    const n = dispatch(s, { ...skill, id: "escort" });
    expect(n.recognition.last).toContain(ability);
    expect(n.recognition.last).toContain("逐香灵貂");
    expect(n.herbs).toBe(old.herbs);
    expect(n.stones).toBe(s.stones + quote.stones);
    expect(n.month).toBe(s.month + 1);
    expect(n.recognition.deeds).toHaveLength(1);
    expect(n.qiJourney).toEqual(s.qiJourney);
    expect(validState(n)).toBe(true);
    expect(dispatch(s, { ...skill, id: "escort" })).toEqual(n);
    expect(dispatch(n, { ...skill, id: "escort" })).toEqual(n);
    expect(s).toEqual(old);
    const scene = actionReceipt(s, n, skill)?.escortPressure;
    expect(scene?.cultivation).toContain(realm);
    expect(scene?.outcome).toContain(ability);
    expect(scene?.outcome).toContain("逐香灵貂");
    const repeat = { ...skill, action: { ...skill.action, kind: "routine" } } as const;
    const again = dispatch(n, { ...repeat, id: "repeat" });
    expect(again.recognition.deeds).toHaveLength(1);
    expect(again).toBe(n);
    expect(actionReceipt(n, again, repeat)?.escortPressure).toBeUndefined();
    const ready = { ...s, herbs: 4 };
    const steady = dispatch(ready, { ...supplies, id: "steady" });
    expect(steady.herbs).toBe(2);
    if (realm === "金丹") {
      const soup = actionReceipt(ready, steady, supplies);
      expect(soup?.next).toBe("");
      expect(soup?.notes.join("")).toContain("久违的苦味");
      expect(soup?.notes.join("")).not.toMatch(/行程耗时|重游耗时|灵石/);
    }
    expect(steady.recognition.last).not.toContain("逐香灵貂");
    expect(actionReceipt(ready, steady, supplies)?.escortPressure).toBeUndefined();
  },
);

it("炼气护路、行前有信、停在外海都不能凭空驱兽", () => {
  const s = takeOffice(migrateSave(qi));
  const n = dispatch(s, { ...skill, id: "qi-escort" });
  expect(n.recognition.last).toContain("山口逆流");
  expect(actionReceipt(s, n, skill)?.escortPressure).toBeUndefined();
  const returning = migrateSave(golden);
  const held = runRecognition(returning, skill.action, "postpone", game => ({
    ...game, month: game.month + 1, pending: { kind: "relic", id: "letter" },
  }));
  expect(held.stones).toBe(returning.stones);
  expect(actionReceipt(returning, held, skill)?.escortPressure).toBeUndefined();
  returning.outerSea.location = "ferry";
  expect(recognitionQuote(returning, skill.action).error).toContain("回");
  expect(dispatch(returning, { ...skill, id: "overseas" })).toBe(returning);
});

it("低境对手明确显示境界优势，照既有战斗规则结算", () => {
  const s = migrateSave(golden);
  const result = realmPressure(s, { realm: 0, stage: 1 });
  expect(result.description).toContain("你高出两个大境界");
  expect(result).toMatchObject({ damageFactor: 1, incomingExtra: 0, gap: 0 });
});

it("初入金丹不再受低阶行牌，重游不换报酬", () => {
  const s = migrateSave(golden);
  s.conclave.stage = 0;
  expect(eligibleOffice(s)).toBe(0);
  expect(recognitionQuote(s, skill.action)).toMatchObject({ stones: 0, contribution: 0, error: "" });
  expect(recognitionQuote(s, {kind:"appoint"}).error).toBeTruthy();
  expect(additionalStoryRoute(s, skill)?.note).not.toMatch(/交差|灵石/);
  const n = dispatch(s, {...skill, id:"visit"});
  expect(n.recognition.last).not.toMatch(/灵石|报酬|任用|交差/);
  expect(actionReceipt(s,n,skill)?.next).toContain("收回丹元");
  s.expedition.cleared = 0;
  for (const route of s.qiJourney.preparations) route.medicine = route.sect = route.wander = 0;
  expect(eligibleOffice(s)).toBe(0);
});

it("金丹旧地护车，两车同过窄弯只在有旧事时出现，结算不变", () => {
  const s = migrateSave(golden);
  const ordinary = dispatch(s, { ...skill, id: "escort" });
  expect(actionReceipt(s, ordinary, skill)?.escortPressure?.secondCart).toBe(false);
  s.shortLoops.completed.cart = 1;
  const n = dispatch(s, { ...skill, id: "escort" });
  expect(validState(n)).toBe(true);
  expect(n.recognition.last).toContain("两辆车已先后过了弯");
  expect(actionReceipt(s, n, skill)?.escortPressure).toMatchObject({
    secondCart: true, outcome: expect.stringContaining("三道短线"),
  });
  expect([n.month, n.herbs, n.stones]).toEqual([ordinary.month, ordinary.herbs, ordinary.stones]);
});
