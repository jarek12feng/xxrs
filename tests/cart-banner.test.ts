import { gameAudioScene } from "../src/audio-scene";
import { retreatLetter } from "../src/presentation/retreat/timeline";
import { actionReceipt } from "../src/action-feedback";
import { beforeAll, it, expect } from "vitest";
import {
  createGame,
  dispatch,
  validState,
  migrateSave,
  type State,
  type Intent,
} from "../src/core";
import { duelIntent } from "../src/social";
import {
  cartScene,
  cartHelp,
  cartMail,
  type Teaching,
} from "../src/arena/cart-banner";
import { foundationStep } from "../tools/foundation-playthrough";
import { recognitionQuote } from "../src/recognition/rules";
import { retreatReturn } from "../src/retreat-return";
import { messageStatus } from "../src/correspondence/rules";

let id = 0,
  met: State,
  twelve: State;
function act(s: State, c: Intent) {
  const next = dispatch(s, { ...c, id: "banner" + ++id });
  if (next === s || id > 2500) throw Error(JSON.stringify([s.month, c]));
  return next;
}
function wait(s: State, years: number) {
  const end = met.month + 12 * years;
  while (s.month < end || s.pending)
    s = act(
      s,
      s.pending
        ? foundationStep(s)
        : { type: "advance", activity: "work", months: 1 },
    );
  expect(validState(s)).toBe(true);
  return s;
}
function teach(way: Teaching) {
  return act(twelve, { type: "teachCart", way });
}

beforeAll(() => {
  let s = createGame("周映溪", "wood", 42, "insightful", "female");
  while (s.qi < 120) s = act(s, foundationStep(s));
  s = act(s, { type: "arenaScout", flag: true });
  s = act(s, { type: "arenaStart" });
  while (s.social.arena.duel)
    s = act(s, { type: "arenaTurn", stance: duelIntent(s)! });
  met = s;
  twelve = wait(s, 12);
});

it("争旗相识十二年后才来信，出关出现新信，重读不重教、不改年月和种子", () => {
  const c = { id: "bell", type: "teachCart", way: "bell" } as const;
  expect(dispatch(met, c)).toBe(met);
  expect(cartScene(twelve)?.speaker).toBe("巩砚");
  expect(cartScene(twelve)?.words).toContain("头旗归你");
  expect(retreatReturn(met, twelve).join()).toContain("巩砚");
  const learned = dispatch(twelve, c);
  expect(learned).toMatchObject({ month: twelve.month, seed: twelve.seed });
  expect(migrateSave(JSON.parse(JSON.stringify(learned)))).toEqual(learned);
  expect(dispatch(learned, { ...c, id: "fork", way: "fork" })).toBe(learned);
  expect(cartHelp(learned)).toBeUndefined();
  expect(cartScene(learned)?.speaker).toBeUndefined();
  expect(cartScene(learned)?.stepping).toBe(true);
  const again = wait(learned, 13);
  expect(cartScene(again)?.speaker).toBe("巩砚");
  expect(cartScene(again)?.words).toContain("三长一短");
  expect(cartScene(again)?.stepping).toBe(false);
  expect(
    retreatReturn(twelve, { ...learned, month: learned.month + 12 }).join(),
  ).not.toContain("巩砚");
});

it("未赴约仍换旗，跨两站只报近况，百岁以后只见旧物", () => {
  const changed = wait(twelve, 30);
  expect(cartScene(changed)?.speaker).toBe("老三");
  expect(cartScene(changed)?.trace).toContain("老人");
  expect(cartMail(changed, met).map((l) => l.id)).toEqual(["race:cart:passed"]);
  expect(cartHelp(changed)).toBeUndefined();
  expect(
    dispatch(changed, { id: "late", type: "teachCart", way: "fork" }),
  ).toBe(changed);
  const old = changed.correspondence.letters.find(
    (l) => l.id === "race:cart:lesson",
  )!;
  expect(messageStatus(changed, old)).toContain("换了掌旗人");
  expect(retreatReturn(twelve, changed).join()).toContain("老三");
  expect(cartScene({ ...changed, month: 984 })?.speaker).toBeUndefined();
  expect(cartScene({ ...changed, month: 984 })?.words).toContain("旗杆");
  const unknown = structuredClone(changed);
  delete unknown.social.arena.flag;
  unknown.correspondence.letters = [];
  expect(cartScene(unknown)).toBeUndefined();
});

it.each(["bell", "fork"] as const)(
  "传授 %s 只改变对应山口差事的结算",
  (way) => {
    let s = teach(way);
    while (!s.realm) s = act(s, foundationStep(s));
    s = wait(s, 30);
    expect(cartHelp(s)).toBe(way);
    expect(cartScene(s)?.trace).toContain(way === "bell" ? "铃" : "两面");
    s = act(s, { type: "recognition", action: { kind: "appoint" } });
    s = act(s, { type: "advance", activity: "gather", months: 1 });
    const plain = structuredClone(s);
    delete plain.social.arena.cartLesson;
    for (const method of ["supplies", "skill"] as const) {
      const action = { kind: "undertake", tier: 0, method } as const;
      const base = recognitionQuote(plain, action);
      const quote = recognitionQuote(s, action);
      expect(quote.error).toBe("");
      expect(quote.herbs).toBe(
        base.herbs - (way === "bell" && method === "supplies" ? 1 : 0),
      );
      expect(quote.stones).toBe(
        base.stones + (way === "fork" && method === "skill" ? 2 : 0),
      );
      const next = act(s, { type: "recognition", action });
      const receipt = actionReceipt(s, next, { type: "recognition", action });
      expect(receipt?.returnTo).toBe(
        s.journey.branch === "none" ? "caravan" : "sect",
      );
      if (method === "skill" && way === "fork")
        expect(receipt?.escortPressure?.outcome).toContain("急药");
      expect(next.herbs).toBe(s.herbs - quote.herbs);
      expect(next.stones).toBe(s.stones + quote.stones);
      expect(validState(next)).toBe(true);
    }
  },
);
it("旧档不补授业；降级夹带、越界月份和错误手法拒绝", () => {
  const old = { ...twelve, version: 113 };
  expect(migrateSave(old).social.arena.cartLesson).toBeUndefined();
  const s = teach("bell");
  expect(() => migrateSave({ ...s, version: 113 })).toThrow();
  for (const bad of [
    { month: met.month, way: "bell" },
    { month: twelve.month + 1, way: "fork" },
    { month: twelve.month, way: "third" },
    null,
  ]) {
    const altered = structuredClone(s);
    Object.assign(altered.social.arena, { cartLesson: bad });
    expect(validState(altered)).toBe(false);
    expect(() => migrateSave(altered)).toThrow();
  }
});

it("闭关遇到交旗消息和稍后的收场通报，限时邀约仍优先，山下场景不会抢走擂台配乐", () => {
  const lesson = twelve.correspondence.letters.find(
    (l) => l.id === "race:cart:lesson",
  )!;
  const next = twelve.month + 2;
  const closed = { ...lesson, id: "race:ford:closed", received: next };
  expect(retreatLetter([lesson, closed], next)?.id).toBe(lesson.id);
  expect(
    retreatLetter(
      [lesson, { ...closed, id: "urgent", expires: next + 1 }],
      next,
    )?.id,
  ).toBe("urgent");
  expect(
    gameAudioScene(twelve, "arena", "", undefined, false, "cart-bells").music,
  ).toBe("cart-bells");
  expect(
    gameAudioScene(twelve, "arena", "", "qi", false, "cart-bells").music,
  ).toBe("terrace-call");
});
