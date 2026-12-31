import { readiness } from "../src/combat/game";
import { thunderExchange, startThunder } from "../src/nascent-soul/thunder";
import { goldenLateCheckpoint } from "../tools/golden-completion-checkpoint";
import { chooseThunderMove } from "../tools/nascent-thunder-policy";
import { it, expect } from "vitest";
import { dispatch, type State } from "../src/core";
import { freshNascentSoul, validNascentSoul } from "../src/nascent-soul/state";
import { nascentPromises, nascentQuote, runNascent, type NascentAction } from "../src/nascent-soul/rules";
const baselines = new Map<string, State>();
const tick = (s: State) => ({ ...s, month: s.month + 1, age: s.age + 1 });
function fixture(main: "spring" | "blade" | "breath" = "spring") {
  if (!baselines.has(main)) baselines.set(main, goldenLateCheckpoint(main));
  const s = structuredClone(baselines.get(main)!);
  s.pending = null;
  s.story.stage = "resolved";
  s.story.choice = "self";
  s.adventure.step = "done";
  s.realm = 2;
  s.limit = 6000;
  s.age = 1600;
  s.month = 1408;
  s.stones = 60000;
  s.materials = {foundation:0,golden:100,nascent:0};
  s.herbs = 100;
  s.study = 4;

  s.journey.main = main;
  s.outerSea.location = "ferry";
  s.outerSea.cultivation = 899;
  s.conclave.stage = 2;
  s.conclave.depth = 2;
  s.conclave.method = "inherit";
  s.conclave.attuned = true;
  s.lizhao = {
    ...s.lizhao,
    cleared: true,
    outerCleared: true,
    recipeVerified: true,
    reagent: 8,
    route: "independent",
  };
  s.nascentSoul = freshNascentSoul();
  s.goldenStory.companionGoldenAt = null;
  return s;
}
let serial = 0;
function act(s: State, a: NascentAction) {
  expect(nascentQuote(s, a).error, JSON.stringify(a)).toBe("");
  const n = runNascent(s, a, "n" + serial++, tick);
  expect(n).not.toBe(s);
  expect(validNascentSoul(n)).toBe(true);
  return n;
}
it("委托化婴丹和换用合作灵地可抢回行功所需的余寿，自炼和修复保留省钱路线", () => {
  const s = act(fixture(), { kind: "claimMarrow" });
  Object.assign(s, { path: "wood", wisdom: 8, aptitude: "insightful", sense: 12, root: 4, stones: 8400, limit: s.age + 36 });
  const commission = {kind: "brew", method: "commission", fire: "steady"} as const;
  const self = { ...commission, method: "self" } as const;
  const repair = { kind: "land", choice: "independent" } as const;
  const shared = { kind: "land", choice: "shared" } as const;
  expect(nascentQuote(s, self)).toMatchObject({months: 4, stones: 1200});
  expect(nascentQuote(s, repair)).toMatchObject({months: 12, stones: 2400});
  const sword = { ...s, path: "sword", wisdom: 4, root: 8, aptitude: "sturdy", sense: 36 } as const;
  expect(nascentQuote(sword, self)).toMatchObject({months: 6, stones: 1800});
  expect(nascentQuote(sword, repair)).toMatchObject({months: 8, stones: 1200});
  expect(nascentQuote(s, commission)).toMatchObject({months: 2, stones: 4800});
  expect(nascentQuote(s, shared)).toMatchObject({months: 3, stones: 3600});
  const poor = {...s, stones: 4799};
  expect(runNascent(poor, commission, "short", tick)).toBe(poor);
  const interrupted = runNascent(s, commission, "pause", x => ({ ...tick(x), pending: { id: "pause-meeting", kind: "meeting" } }));
  expect(interrupted.age).toBe(s.age + 1);
  expect(interrupted.stones).toBe(s.stones);
  expect(interrupted.nascentSoul.marrow).toBe(s.nascentSoul.marrow);
  expect(interrupted.lizhao.reagent).toBe(s.lizhao.reagent);
  expect(interrupted.materials).toEqual(s.materials);
  const paid = act(act(s, commission), shared);
  expect(paid.stones).toBe(0);
  expect(paid.limit - paid.age).toBe(31);
  expect(paid.nascentSoul.pills).toBe(1);
  const saved = act(act(s, self), repair);
  expect(saved.stones).toBe(4800);
  expect(saved.limit - saved.age).toBe(20);
  expect(saved.nascentSoul.pills).toBe(1);
  expect(saved.materials).toEqual(paid.materials);
});

function complete(s: State) {
  s = act(s, { kind: "trial" });
  for (const move of [
    "body",
    "mind",
    "break",
    "body",
    "mind",
    "break",
  ] as const)
    s = act(s, { kind: "trialMove", move });
  expect(s.nascentSoul.trialWon).toBe(true);
  s = act(s, { kind: "complete" });
  s.outerSea.cultivation = 1200;
  return s;
}
function prepare(s: State) {
  s = complete(s);
  for (const [topic, choice] of [
    ["duty", "decline"],
    ["home", "remember"],
    ["promise", "carry"],
    ["companion", "solitary"],
  ] as const)
    if (nascentPromises(s)[topic]) s = act(s, { kind: "commit", topic, choice });
  s = act(s, { kind: "claimMarrow" });
  s = act(s, { kind: "brew", method: "commission", fire: "steady" });
  s = act(s, { kind: "land", choice: "independent" });
  s = act(s, { kind: "protection", choice: "array" });
  s = act(s, { kind: "discoverMethod" });
  s = act(s, {
    kind: "studyMethod",
    method: s.journey.main === "spring" ? "stillness" : "continuity",
  });
  s = act(s, { kind: "practiceThunder" });
  s = thunder(s);
  expect(s.nascentSoul.thunder.practiced).toBe(true);
  return s;
}
function thunder(s: State) {
  for (let i = 0; s.nascentSoul.thunder.battle; i++) {
    if (i > 36) throw Error("thunder stuck");
    s = act(s, { kind: "thunderMove", move: chooseThunderMove(s) });
  }
  return s;
}
function ascend(
  s: State,
  moves: (
    "release" | "channel" | "anchor" | "observe" | "unite" | "circulate"
  )[] = ["channel", "observe", "unite"],
) {
  s = act(s, { kind: "begin" });
  for (const move of moves) s = act(s, { kind: "step", move });
  expect(s.realm).toBe(2);
  expect(s.nascentSoul.thunder.battle?.kind).toBe("tribulation");
  s = thunder(s);
  expect(s.realm).toBe(3);
  return s;
}

it("元婴续篇与亲自试雷是门槛，行功结束仍须应劫", () => {
  const s = prepare(fixture("blade"));
  const original = structuredClone(s);
  s.nascentSoul.thunder.method = "none";
  expect(nascentQuote(s, { kind: "begin" }).error).not.toBe("");
  s.nascentSoul.thunder = structuredClone(original.nascentSoul.thunder);
  s.nascentSoul.thunder.practiced = false;
  expect(nascentQuote(s, { kind: "begin" }).error).not.toBe("");
});
it("三重天劫中途序列化续战一致，禁止跨域推进和改换准备", () => {
  let s = prepare(fixture("breath"));
  s = act(s, { kind: "begin" });
  for (const move of ["channel", "observe", "unite"] as const)
    s = act(s, { kind: "step", move });
  s = act(s, { kind: "thunderMove", move: "discern" });
  const restored = JSON.parse(JSON.stringify(s)) as State;
  const action = { kind: "thunderMove", move: "strike" } as const;
  expect(runNascent(s, action, "same", tick)).toEqual(
    runNascent(restored, action, "same", tick),
  );
  expect(
    nascentQuote(s, { kind: "studyMethod", method: "stillness" }).error,
  ).not.toBe("");
  expect(
    dispatch(s, {
      type: "advance",
      activity: "work",
      months: 1,
      id: "blocked-work",
    }).month,
  ).toBe(s.month);
});
it("叩关提前校验全部30月，25与30月拒绝耗丹，31月可迎劫", () => {
  const prepared = prepare(fixture("blade"));
  for (const remaining of [25, 30]) {
    const s = structuredClone(prepared);
    s.age = s.limit - remaining;
    const before = structuredClone(s);
    expect(nascentQuote(s, { kind: "begin" }).error).toContain("31月");
    expect(runNascent(s, { kind: "begin" }, "life", tick)).toEqual(before);
  }
  let s = structuredClone(prepared);
  s.age = s.limit - 31;
  s = act(s, { kind: "begin" });
  for (const move of ["channel", "observe", "unite"] as const)
    s = act(s, { kind: "step", move });
  expect(s.limit - s.age).toBe(1);
  expect(s.nascentSoul.thunder.battle?.kind).toBe("tribulation");
  expect(nascentQuote(s, { kind: "thunderMove", move: "guard" }).error).toBe(
    "",
  );
});
it("药理、护持和元婴战力均有同源实际差分，恢复与普通养伤一致", () => {
  const base = prepare(fixture("breath"));
  const reviewed = act(structuredClone(base), { kind: "review" });
  const normalBegin = act(base, { kind: "begin" }),
    reviewedBegin = act(reviewed, { kind: "begin" });
  expect(
    reviewedBegin.nascentSoul.attempt!.stability -
      normalBegin.nascentSoul.attempt!.stability,
  ).toBe(1);
  const array = structuredClone(base),
    friends = structuredClone(base);
  array.nascentSoul.protection = "array";
  friends.nascentSoul.protection = "friends";
  startThunder(array, "tribulation");
  startThunder(friends, "tribulation");
  expect(
    friends.nascentSoul.thunder.battle!.maxHp -
      array.nascentSoul.thunder.battle!.maxHp,
  ).toBe(1800);
  expect(
    thunderExchange(friends, "strike")!.incoming -
      thunderExchange(array, "strike")!.incoming,
  ).toBe(300);
  const hurt = structuredClone(base);
  hurt.injury = 3;
  let healed = hurt;
  for (let i = 0; i < 3; i++) healed = act(healed, { kind: "recover" });
  expect(healed.injury).toBe(0);
  expect(healed.month - hurt.month).toBe(3);
  const ascended = ascend(structuredClone(base)),
    before = readiness(base),
    after = readiness(ascended);
  expect(after.hp).toBe(Math.floor(before.hp / 100 * 1.25) * 1000);
  expect(after.damage).toBe(Math.floor(before.damage / 100 * 1.2) * 1000);
  expect(after.armor).toBe(Math.floor(before.armor / 100 * 1.25) * 1000);
});
