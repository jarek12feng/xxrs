import { beforeAll, expect, it } from "vitest";
import { dispatch, migrateSave, validState, type State } from "../src/core";
import { runGoldenStory } from "../src/golden-story/rules";
import { reunionQuote, type ReunionAction } from "../src/golden-reunion";
import { matchingSignal, suSounding } from "../src/golden-reunion/rope-signal";
import { actionReceipt } from "../src/action-feedback";
import { outerSeaCheckpoint, seaPlayer } from "../tools/outer-sea-checkpoint";
import { goldenLateCheckpoint } from "../tools/golden-completion-checkpoint";

let early: State, late: State;
let serial = 0;
beforeAll(() => {
  const p = seaPlayer(outerSeaCheckpoint());
  p.send({ type: "outerSea", action: { kind: "sail" } });
  p.send({ type: "outerSea", action: { kind: "meet" } });
  p.send({ type: "goldenStory", action: { kind: "companion" } });
  early = p.state;
  late = goldenLateCheckpoint();
}, 30000);
function command(action: ReunionAction) {
  return {
    type: "goldenStory",
    action: { kind: "reunion", action },
    id: "su-signal-" + ++serial,
  } as const;
}
function act(s: State, a: ReunionAction) {
  const i = command(a);
  const n = dispatch(s, i);
  expect(n).not.toBe(s);
  expect(validState(n)).toBe(true);
  expect(dispatch(s, i)).toEqual(n);
  expect(dispatch(n, i)).toBe(n);
  return migrateSave(structuredClone(n));
}
const meet = (s: State) => act(act(s, { kind: "invite" }), { kind: "meet" });
it.each([
  ["early", "survey", "ease", "勒进掌心", "合成了一道"],
  ["late", "ward", "draw", "浮起", "顺着绳子"],
  ["detour", "ward", "ease", "绕过弯", "绕过桩脚"],
] as const)(
  "苏婉宁 %s 用不同分工和绳势，接错、读档、重试只有一次成果",
  (when, approach, signal, sign, consequence) => {
    const base = structuredClone(when === "early" ? early : late);
    if (when === "detour") base.foundationJourney.heroine.map = "detour";
    expect(validState(base)).toBe(true);
    const met = meet(base);
    const date = base.goldenStory.companionGoldenAt!;
    expect(met.month - date < 120).toBe(when === "early");
    const s = act(met, { kind: "plan", approach });
    expect(matchingSignal(s)?.sign).toContain(sign);
    const wrong = command({
      kind: "cross",
      signal: signal === "ease" ? "draw" : "ease",
    });
    const miss = dispatch(s, wrong);
    expect(miss.goldenStory.reunion).toMatchObject({
      stage: "planned",
      mistakes: 1,
    });
    expect(actionReceipt(s, miss, wrong)?.sceneLocal).toBe(true);
    expect(miss.month).toBe(s.month + 1);
    expect(miss.injury).toBe(s.injury);
    const later = migrateSave(structuredClone(miss));
    expect(matchingSignal(later)).toEqual(matchingSignal(s));
    const quote = reunionQuote(later, { kind: "cross", signal });
    expect(quote).toMatchObject({ error: "", months: 1, herbs: 0 });
    const n = act(later, { kind: "cross", signal });
    expect(n.goldenStory.reunion.stage).toBe("resolved");
    expect(n.goldenStory.reunion.last).toContain(consequence);
    expect(n.month).toBe(s.month + 2);
    expect(n.herbs).toBe(s.herbs);
    expect(n.seed).toBe(s.seed);
    expect(n.social).toEqual(s.social);
    expect(n.friendJourney.startedAt).toBeNull();
    expect(n.suAgenda).toBeUndefined();
    expect(dispatch(n, command({ kind: "cross", signal }))).toBe(n);
    const paid = act(n, { kind: "share", sharing: "private" });
    expect(paid.stones).toBe(s.stones + 800);
    expect(dispatch(paid, command({ kind: "share", sharing: "public" }))).toBe(
      paid,
    );
  },
);
it("分工不合、缺失原有履历、布锚之后均不能冒领；中断后不推进", () => {
  const met = meet(late);
  const noMap = structuredClone(met);
  noMap.foundationJourney.heroine.map = "none";
  expect(suSounding(noMap)).toBeUndefined();
  const other = act(met, { kind: "plan", approach: "edge" });
  const cross = command({ kind: "cross", signal: "draw" });
  expect(dispatch(other, cross)).toBe(other);
  const ready = act(other, { kind: "plan", approach: "ward" });
  expect(
    dispatch(ready, command({ kind: "cross", signal: "bad" as "draw" })),
  ).toBe(ready);
  const interrupted = runGoldenStory(ready, cross.action, "su-stop", (s) => ({
    ...s,
    status: "dead",
  }));
  expect(interrupted.goldenStory.reunion).toEqual(ready.goldenStory.reunion);
  expect(interrupted.herbs).toBe(ready.herbs);
  const anchored = act(ready, { kind: "anchor" });
  expect(dispatch(anchored, cross)).toBe(anchored);
  expect(act(anchored, { kind: "cross" }).goldenStory.reunion.stage).toBe(
    "resolved",
  );
});
it("以结丹日到会面日为准，核信日期和等到下一年不会更换手法", () => {
  const first = meet(early);
  const after = { ...first, month: first.month + 240 };
  expect(suSounding(first)?.approach).toBe("survey");
  expect(suSounding(after)).toEqual(suSounding(first));
  const long = meet(late);
  expect(long.goldenStory.companionConfirmedAt).toBe(
    long.goldenStory.reunion.metAt,
  );
  expect(suSounding(long)?.approach).toBe("ward");
});
