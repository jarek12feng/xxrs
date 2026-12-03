import { beforeAll, expect, it } from "vitest";
import { dispatch, migrateSave, validState, type State } from "../src/core";
import { companionChronology } from "../src/golden-story/companion";
import { tideEdition, tideNotice, tidePeriod } from "../src/tide-survey";
import {
  knownWorldMessages,
  publishWorldMessage,
  settleWorldDispatch,
  validWorldDispatch,
  worldChannels,
  type WorldMessage,
} from "../src/world-dispatch";
import { auctionFixture } from "../tools/auction-checkpoint";
import { goldenLateCheckpoint } from "../tools/golden-completion-checkpoint";

let base: State;
beforeAll(() => {
  base = goldenLateCheckpoint();
  delete base.worldDispatch;
}, 30000);

function passTime(s: State, month: number) {
  return { ...structuredClone(s), month, age: s.age + month - s.month };
}

function nextTide(s: State) {
  return tideEdition(Math.floor((s.month + tideNotice) / tidePeriod) + 1);
}

it("会期实际发生后，苏婉宁晚一月知晓，未联络者与无关人物各自隔绝", () => {
  const s = structuredClone(base);
  const tide = nextTide(s);
  const onAnnouncement = passTime(s, tide.announces);
  settleWorldDispatch(s, onAnnouncement);
  const id = `tide:${tide.edition}:announced`;
  expect(onAnnouncement.worldDispatch?.messages.find(m => m.fact.id === id)).toMatchObject({
    fact: { occurredAt: tide.announces, opens: tide.opens, closes: tide.closes },
    knownAt: tide.announces + 1,
  });
  expect(knownWorldMessages(onAnnouncement, "su-wanning").some(m => m.fact.id === id)).toBe(false);
  const next = passTime(onAnnouncement, tide.announces + 1);
  expect(knownWorldMessages(next, "su-wanning").some(m => m.fact.id === id)).toBe(true);
  expect(knownWorldMessages(next, "ye-zhao").some(m => m.fact.id === id)).toBe(false);
  expect(knownWorldMessages(next, "he-chong").some(m => m.fact.id === id)).toBe(false);
  expect(next.correspondence).toEqual(s.correspondence);
  expect(next.seed).toBe(s.seed);
  const noConfirmation = structuredClone(s);
  noConfirmation.goldenStory.companionConfirmedAt = null;
  const unconfirmed = passTime(noConfirmation, tide.announces + 1);
  settleWorldDispatch(noConfirmation, unconfirmed);
  expect(knownWorldMessages(unconfirmed, "su-wanning")).toEqual([]);
  expect(knownWorldMessages(unconfirmed, "gu-cangyao").some(m => m.fact.id === id)).toBe(true);
});

it("四类频道沿现有会历、会馆和私人信路分别传播", () => {
  expect(Object.keys(worldChannels)).toHaveLength(4);
  const market = auctionFixture("market", 6);
  market.adventure.road.met = true;
  const catalogue = dispatch(market, { type: "treasure", action: { kind: "catalog", venue: "market" }, id: "known-market" });
  expect(catalogue).not.toBe(market);
  const marketEnd = passTime(catalogue, 19);
  settleWorldDispatch(catalogue, marketEnd);
  expect(knownWorldMessages(marketEnd, "yu-qing").map(m => m.fact.channel)).toEqual(["market"]);
  expect(knownWorldMessages(marketEnd, "su-wanning")).toEqual([]);
  expect(knownWorldMessages(marketEnd, "ye-zhao")).toEqual([]);

  const s = structuredClone(base);
  s.treasures.goldenKnown = true;
  const after = passTime(s, s.month + 700);
  settleWorldDispatch(s, after);
  expect(knownWorldMessages(after, "ye-wenling").map(m => m.fact.channel)).toEqual(
    expect.arrayContaining(["market", "sect", "ruins"]),
  );
  expect(knownWorldMessages(after, "gu-cangyao").every(m => m.fact.channel !== "market")).toBe(true);

  const earlier = structuredClone(s);
  earlier.goldenStory.companionGoldenAt = null;
  earlier.goldenStory.companionConfirmedAt = null;
  earlier.goldenStory.companionLetters = [];
  const goldenAt = companionChronology(earlier)!.goldenAt!;
  earlier.month = goldenAt - 241;
  const recovered = passTime(earlier, goldenAt + 1);
  settleWorldDispatch(earlier, recovered);
  expect(knownWorldMessages(recovered, "player").map(m => m.fact)).toEqual([
    expect.objectContaining({ newsId: 5, channel: "personal" }),
    expect.objectContaining({ newsId: 6, channel: "personal" }),
    expect.objectContaining({ newsId: 4, channel: "personal" }),
  ]);
  expect(knownWorldMessages(recovered, "ye-wenling").every(m => m.fact.channel !== "personal")).toBe(true);
});

it("整段推进、逐月推进与重复结算得出同一有界路由记录", () => {
  const s = structuredClone(base);
  const finish = s.month + 1201;
  const whole = passTime(s, finish);
  const monthly = structuredClone(s);
  settleWorldDispatch(s, whole);
  for (let n = s.month; n < finish; n++) {
    const previous = { ...monthly };
    monthly.month++;
    monthly.age++;
    settleWorldDispatch(previous, monthly);
  }
  expect(whole.worldDispatch).toEqual(monthly.worldDispatch);
  expect(whole.worldDispatch?.messages.filter(m => m.fact.kind === "tide-announced")).toHaveLength(8);
  expect(validWorldDispatch(whole)).toBe(true);
  const old = structuredClone(whole.worldDispatch);
  settleWorldDispatch(s, whole);
  expect(whole.worldDispatch).toEqual(old);
  const ended: State = { ...passTime(whole, finish + 1200), status: "complete" };
  settleWorldDispatch(whole, ended);
  expect(ended.worldDispatch).toEqual(old);
  expect(validWorldDispatch(ended)).toBe(true);
});

it("苏婉宁的实测只走既有古渡关系，私人测图不扩散，结束事实保留且校验来源", () => {
  const s = structuredClone(base);
  s.goldenStory.reunion.stage = "departed";
  const tide = nextTide(s);
  const surveyed = passTime(s, tide.closes);
  const fact: WorldMessage = {
    id: `su-survey:${tide.edition}:finished`,
    kind: "su-survey-finished",
    channel: "personal",
    edition: tide.edition,
    occurredAt: tide.closes,
    outcome: "alone",
  };
  publishWorldMessage(surveyed, fact);
  publishWorldMessage(surveyed, { ...fact, outcome: "together" });
  expect(knownWorldMessages(surveyed, "ye-wenling")).toEqual([]);
  const received = passTime(surveyed, tide.closes + 1);
  for (const person of ["gu-cangyao", "ye-wenling"] as const) {
    expect(knownWorldMessages(received, person)).toEqual([{ fact, knownAt: tide.closes + 1 }]);
  }
  expect(knownWorldMessages(received, "ye-zhao")).toEqual([]);
  expect(knownWorldMessages(received, "su-wanning")).toEqual([]);
  const next = passTime(received, received.month + 1201);
  settleWorldDispatch(received, next);
  expect(knownWorldMessages(next, "ye-wenling")).toContainEqual({ fact, knownAt: tide.closes + 1 });
  expect(validWorldDispatch(next)).toBe(true);
  const forged = structuredClone(received);
  forged.worldDispatch!.messages[0]!.recipients.push("ye-zhao");
  expect(validWorldDispatch(forged)).toBe(false);
  const beforeContact = passTime(surveyed, tide.closes + 1);
  delete beforeContact.worldDispatch;
  beforeContact.outerSea.met = false;
  publishWorldMessage(beforeContact, fact);
  expect(beforeContact.worldDispatch).toBeUndefined();
});

it("实际命令跨会期产生路由，冷读保持送达月与确定性的结果", () => {
  let s = structuredClone(base);
  const tide = nextTide(s);
  for (let step = 0; s.month <= tide.announces; step++) {
    const command = {
      type: "advance" as const,
      activity: "work" as const,
      months: Math.min(12, tide.announces + 1 - s.month),
      id: `advance-to-tide-${step}`,
    };
    const next = dispatch(s, command);
    expect(next.month).toBeGreaterThan(s.month);
    expect(next).toEqual(dispatch(s, command));
    s = next;
  }
  expect(validState(s)).toBe(true);
  const restored = migrateSave(JSON.parse(JSON.stringify(s)));
  expect(restored).toEqual(s);
  expect(knownWorldMessages(restored, "su-wanning")).toContainEqual({
    fact: {
      id: `tide:${tide.edition}:announced`,
      channel: "ruins",
      kind: "tide-announced",
      edition: tide.edition,
      occurredAt: tide.announces,
      opens: tide.opens,
      closes: tide.closes,
    },
    knownAt: tide.announces + 1,
  });
  expect(() => migrateSave({ ...s, version: s.version - 1 })).toThrow();
});
