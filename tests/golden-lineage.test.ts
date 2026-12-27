import { readFoundationLines } from "../tools/foundation-route-update";
import { expect, it } from "vitest";
import {
  createGame,
  dispatch,
  migrateSave,
  validState,
  type Intent,
  type State,
} from "../src/core";
import { beforeCrossing } from "./legacy-world";
import { actionReceipt } from "../src/action-feedback";
import { ascensionOptions } from "../src/ascension/rules";
import { goldenChance, goldenQuote } from "../src/golden-core/rules";
import {
  daoForms,
  retemperError,
  validDaoLineage,
  type LineageForm,
} from "../src/golden-core/lineage";
import spring from "../docs/verification/turning-point-p2/spring.json";
import blade from "../docs/verification/turning-point-p2/blade.json";
import breath from "../docs/verification/turning-point-p2/breath.json";

const routes = {
  spring: {
    name: "江长青",
    path: "wood",
    aptitude: "sturdy",
    seed: 2961362219,
    steps: spring,
  },
  blade: {
    name: "陆听松",
    path: "sword",
    aptitude: "perceptive",
    seed: 1688394030,
    steps: blade,
  },
  breath: {
    name: "谢归澜",
    path: "wood",
    aptitude: "insightful",
    seed: 3900277394,
    steps: breath,
  },
} as const;

// Preserve every earlier decision. Only branch at the chamber with a ready pill.
function chamber(form: LineageForm) {
  const route = routes[form];
  let s = createGame(
    route.name,
    route.path,
    route.seed,
    route.aptitude,
    "male",
  );
  for (const [i, action] of readFoundationLines(route.steps as Intent[]).entries()) {
    if (action.type === "goldenCore" && action.action.kind === "break")
      return s;
    const next = dispatch(s, { ...action, id: "chamber-" + i });
    if (next === s) throw Error("叩关前停在第 " + i + " 步");
    s = next;
  }
  throw Error("未到静室");
}

const temper = (s: State, form: LineageForm, id = "temper") =>
  dispatch(s, { type: "goldenCore", action: { kind: "temper", form }, id });
const attempt = (s: State) =>
  dispatch(s, { type: "goldenCore", action: { kind: "break" }, id: "attempt" });
const reload = (s: State) => migrateSave(JSON.parse(JSON.stringify(s)));

it.each(["spring", "blade", "breath"] as const)(
  "%s 静室温养只改变丹纹，叩关仍走原把握和同一次判定",
  (form) => {
    const start = chamber(form);
    const plain = attempt(start);
    const original = structuredClone(start);
    const prepared = temper(start, form);
    expect(prepared).toEqual(temper(original, form));
    expect(start).toEqual(original);
    expect(prepared.goldenCore.temper).toEqual({
      form,
      temperedAt: start.month + 72,
    });
    expect(prepared.month - start.month).toBe(72);
    expect(prepared.age - start.age).toBe(72);
    expect(start.stones - prepared.stones).toBe(240);
    expect(prepared.seed).toBe(start.seed);
    expect(prepared.goldenCore.pills).toBe(start.goldenCore.pills);
    expect(prepared.daoLineage).toBeUndefined();
    expect(goldenChance(prepared)).toBe(goldenChance(start));
    expect(reload(prepared)).toEqual(prepared);
    expect(temper(prepared, form, "again")).toBe(prepared);
    const made = attempt(prepared);
    expect(made.realm).toBe(2);
    expect(made.daoLineage).toEqual({
      form,
      temperedAt: prepared.month,
      formedAt: made.month,
    });
    expect(made.goldenCore.temper).toBeUndefined();
    expect(made.goldenCore.last).toContain(daoForms[form].name);
    expect(made.goldenCore.lastRoll).toBe(plain.goldenCore.lastRoll);
    expect(made.seed).toBe(plain.seed);
    expect(made.limit).toBe(plain.limit);
    expect(reload(made)).toEqual(made);
    expect(temper(made, form, "again")).toBe(made);
    expect(retemperError(made, form)).toBeTruthy();
    expect(plain.daoLineage).toBeUndefined();
    expect(retemperError(plain, form)).toBe("");
    expect(validDaoLineage(made, 126)).toBe(false);
    expect(validDaoLineage(prepared, 126)).toBe(false);
    for (const bad of [
      { ...made, daoLineage: null },
      { ...made, daoLineage: { ...made.daoLineage, form: "guard" } },
      { ...made, daoLineage: { ...made.daoLineage, formedAt: made.month - 1 } },
      {
        ...made,
        daoLineage: { ...made.daoLineage, temperedAt: made.month - 5 },
      },
      { ...made, daoLineage: { ...made.daoLineage, retempered: true } },
      { ...made, daoLineage: { ...made.daoLineage, evil: true } },
      {
        ...made,
        goldenCore: { ...made.goldenCore, temper: prepared.goldenCore.temper },
      },
      {
        ...prepared,
        goldenCore: {
          ...prepared.goldenCore,
          temper: { form, temperedAt: prepared.month + 1 },
        },
      },
    ])
      expect(validState(bad)).toBe(false);
    expect(() => migrateSave({ ...made, version: 126 })).toThrow();
    expect(() => migrateSave({ ...prepared, version: 126 })).toThrow();
    expect(migrateSave({ ...beforeCrossing(plain), version: 126 })).toEqual(beforeCrossing(plain));
  },
);

it("未得传承也可凭自身修行温养，研修、寿元与灵石不足时不能强领", () => {
  const s = chamber("blade");
  const form = "blade";
  const offer = { kind: "temper", form } as const;
  const trained = {
    ...s,
    mastery: 6,
    foundationJourney: {
      ...s.foundationJourney,
      inheritance: "spring" as const,
    },
  };
  expect(goldenQuote(trained, offer).error).toBe("");
  for (const bad of [
    { ...trained, mastery: 5 },
    {
      ...s,
      growth: { ...s.growth, training: { ...s.growth.training, blade: 1 } },
    },
    { ...s, stones: 239 },
    { ...s, age: s.limit - 78 },
    { ...s, injury: 1 },
    { ...s, goldenCore: { ...s.goldenCore, pills: 0 } },
  ]) {
    expect(goldenQuote(bad, offer).error).toBeTruthy();
    expect(temper(bad, form)).toBe(bad);
  }
  expect(temper(s, "spring")).toBe(s);
  const atLimit = temper({ ...s, stones: 240, age: s.limit - 79 }, form);
  expect(atLimit.stones).toBe(0);
  expect(atLimit.limit - atLimit.age).toBe(7);
});

it("暂退保留丹胎，强行叩关失手扣丹、扣护持并散去丹胎", () => {
  const s = temper(chamber("blade"), "blade");
  const start = dispatch(s, {
    type: "ascension",
    action: "start",
    id: "begin",
  });
  const retreat = dispatch(start, {
    type: "ascension",
    action: "withdraw",
    id: "withdraw",
  });
  expect(retreat.goldenCore.temper).toEqual(s.goldenCore.temper);
  expect(retreat.month).toBe(s.month + 1);
  let n = start;
  for (let i = 0; i < 3; i++)
    n = dispatch(n, { type: "ascension", action: "press", id: "press" + i });
  const failed = dispatch(n, {
    type: "ascension",
    action: "commit",
    id: "commit",
  });
  expect(failed.realm).toBe(1);
  expect(failed.goldenCore.lastRoll).toBeGreaterThan(
    failed.goldenCore.lastChance,
  );
  expect(failed.goldenCore.temper).toBeUndefined();
  expect(failed.daoLineage).toBeUndefined();
  expect(failed.goldenCore.guard).toBe(false);
  expect(failed.goldenCore.pills).toBe(0);
  expect(reload(failed)).toEqual(failed);
});

it.each(["spring", "blade", "breath"] as const)(
  "%s 三段行功后的回执写明本命金丹，直接凝丹沿用原题",
  (form) => {
    const ready = chamber(form);
    for (const initial of [ready, temper(ready, form)]) {
      let before = dispatch(initial, {
        type: "ascension",
        action: "start",
        id: "begin",
      });
      for (let i = 0; i < 3; i++) {
        const option = ascensionOptions(before).find(
          (x) => !x.error && x.strain <= 0,
        )!;
        before = dispatch(before, {
          type: "ascension",
          action: option.id,
          id: "step-" + i,
        });
      }
      const commit = { type: "ascension", action: "commit" } as const;
      const after = dispatch(before, { ...commit, id: "commit" });
      expect(after.realm).toBe(2);
      const name = initial === ready ? "金丹" : daoForms[form].name;
      expect(actionReceipt(before, after, commit)?.title).toBe(
        name + "已成 · 云壁之外",
      );
    }
  },
);
