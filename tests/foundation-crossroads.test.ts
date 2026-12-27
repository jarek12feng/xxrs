// @vitest-environment happy-dom
import { createApp, h, nextTick, shallowRef } from "vue";
import { it, expect } from "vitest";
import {
  createGame,
  dispatch,
  migrateSave,
  validState,
  type Intent,
  type State,
} from "../src/core";
import { beforeCrossing } from "./legacy-world";
import {
  crossroads,
  runCrossroads,
  validCrossroads,
  type CrossroadsCommand,
} from "../src/progression/foundation-crossroads";
import Panel from "../src/presentation/FoundationCrossroads.vue";
import spring from "../docs/verification/turning-point-p2/spring.json";
import { readFoundationLines } from "../tools/foundation-route-update";
import blade from "../docs/verification/turning-point-p2/blade.json";
import breath from "../docs/verification/turning-point-p2/breath.json";

const routes = [
  {
    form: "spring",
    path: "wood",
    seed: 2961362219,
    aptitude: "sturdy",
    steps: spring,
  },
  {
    form: "blade",
    path: "sword",
    seed: 1688394030,
    aptitude: "perceptive",
    steps: blade,
  },
  {
    form: "breath",
    path: "wood",
    seed: 3900277394,
    aptitude: "insightful",
    steps: breath,
  },
] as const;

// Ignore both opportunities all the way to the first late-stage visit home.
function play(route: (typeof routes)[number]) {
  let s = createGame("林青", route.path, route.seed, route.aptitude, "male");
  let middle: State | undefined;
  for (const [i, action] of readFoundationLines(route.steps as Intent[]).entries()) {
    const next = dispatch(s, { ...action, id: "travel-" + i });
    if (next === s) throw Error("行旅中断 " + i);
    s = next;
    if (!middle && s.foundationJourney.location === "home" && crossroads(s).length === 1) middle = s;
    if (middle && crossroads(s).length === 2) return { middle, late: s };
  }
  throw Error("未回洞府");
}
const load = (s: State) => migrateSave(JSON.parse(JSON.stringify(s)));
const command = (
  s: State,
  stage: 200 | 400,
  choice: "keep" | "share",
): CrossroadsCommand => ({
  id: "reply-" + stage,
  type: "crossroads",
  form: crossroads(s)[0]!.form,
  stage,
  choice,
});

it.each(routes)("$form 两次回府自愿拆信，功法和已做过的事决定所得", (route) => {
  const { middle, late } = play(route);
  expect(middle.foundationJourney.cultivation).toBeGreaterThan(200);
  expect(late.foundationCrossroads).toBeUndefined();
  expect(crossroads(late).map((x) => x.stage)).toEqual([200, 400]);
  const a = command(middle, 200, "keep");
  const trained = dispatch(middle, a);
  expect(trained).toEqual(dispatch(middle, a));
  expect(trained.seed).toBe(middle.seed);
  expect(
    trained.foundationJourney.cultivation -
      middle.foundationJourney.cultivation,
  ).toBe(route.form === "blade" ? 60 : 54);
  expect(trained.month - middle.month).toBe(
    { spring: 12, blade: 3, breath: 1 }[route.form],
  );
  expect(trained.age - middle.age).toBe(trained.month - middle.month);
  expect(load(trained)).toEqual(trained);
  expect(dispatch(trained, { ...a, id: "again", choice: "share" })).toBe(
    trained,
  );
  expect(crossroads(trained)).toEqual([]);
  const worked = dispatch(trained, {
    type: "advance",
    activity: "work",
    months: 1,
    id: "work",
  });
  expect(worked.month).toBe(trained.month + 1);
  expect(worked.foundationCrossroads).toEqual(trained.foundationCrossroads);
  expect(dispatch(worked, { ...a, id: "repeat" })).toBe(worked);
  const paid = dispatch(middle, command(middle, 200, "share"));
  expect(paid.stones - middle.stones).toBe(
    route.form === "breath" ? 6720 : 2880,
  );
  expect(
    paid.foundationJourney.cultivation - middle.foundationJourney.cultivation,
  ).toBe(route.form === "spring" ? 24 : 0);
  expect(paid.goldenCore.guard).toBe(false);
  expect(validState(paid)).toBe(true);
  const helped = dispatch(late, command(late, 400, "share"));
  expect(helped.goldenCore.guard).toBe(true);
  expect(helped.month).toBe(late.month + 6);
  expect(crossroads(helped).map((x) => x.stage)).toEqual([200]);
  const both = dispatch(load(helped), command(helped, 200, "keep"));
  expect(load(both)).toEqual(both);
  expect(crossroads(both)).toEqual([]);
  expect(Object.keys(both.foundationCrossroads!)).toEqual(["200", "400"]);
  expect(both.foundationJourney.cultivation).toBeLessThan(600);
  const duplicate = structuredClone(both);
  duplicate.foundationCrossroads![400]!.month = both.month;
  expect(validState(duplicate)).toBe(false);
});

it("瓶颈不溢出，离府、事务、寿元不足或陈旧命令均不结算", () => {
  const { middle: s } = play(routes[2]);
  const c = command(s, 200, "keep");
  for (const bad of [
    { ...c, stage: 400 as const },
    { ...c, form: "blade" as const },
    { ...c, choice: "forge" as const },
  ]) {
    expect(dispatch(s, bad as CrossroadsCommand)).toBe(s);
  }
  const field = structuredClone(s);
  field.foundationJourney.location = "snow";
  expect(crossroads(field)).toEqual([]);
  expect(dispatch(field, c)).toBe(field);
  const empty = { ...s, stones: 0 };
  expect(dispatch(empty, c)).toBe(empty);
  const last = { ...s, limit: s.age + 1 };
  expect(dispatch(last, c)).toBe(last);
  const close = structuredClone(s);
  close.foundationJourney.cultivation = 390;
  const full = dispatch(close, c);
  expect(full.foundationJourney.cultivation).toBe(399);
  expect(full.cultivationRemainder).toBe(0);
  expect(dispatch(full, { ...c, id: "blocked", stage: 400 })).toBe(full);
  const due = runCrossroads(
    s,
    c,
    (n) => ({ ...n, status: "dead", age: n.age + 1, month: n.month + 1 }),
    () => {},
  );
  expect(due.stones).toBe(s.stones);
  expect(due.foundationJourney.cultivation).toBe(
    s.foundationJourney.cultivation,
  );
  expect(due.foundationCrossroads).toBeUndefined();
});

it("旧档不发奖励，跨版本、伪造阶段和未来回信不能载入", () => {
  const { middle: s } = play(routes[1]);
  const upgraded = migrateSave({ ...beforeCrossing(s), version: 126 });
  expect(upgraded.foundationCrossroads).toBeUndefined();
  expect(upgraded.stones).toBe(s.stones);
  const used = dispatch(s, command(s, 200, "keep"));
  expect(validCrossroads(used, 126)).toBe(false);
  expect(() => migrateSave({ ...used, version: 126 })).toThrow();
  const decision = used.foundationCrossroads![200]!;
  for (const record of [
    {},
    { 400: decision },
    { 201: decision },
    { 200: { ...decision, month: s.month + 200 } },
    { 200: { ...decision, form: "unknown" } },
    { 200: { ...decision, choice: "all" } },
  ]) {
    const invalid = { ...used, foundationCrossroads: record } as State;
    expect(validState(invalid)).toBe(false);
  }
});

it("拆信、收起和切换都不发命令，主动选择才扣年月", async () => {
  const state = shallowRef(play(routes[0]).late);
  const original = state.value;
  const host = document.createElement("div");
  const onAct = (action: Intent) => {
    state.value = dispatch(state.value, { ...action, id: "ui-reply" });
  };
  const app = createApp({
    render: () => h(Panel, { game: state.value, busy: false, onAct }),
  });
  app.mount(host);
  const click = async (label: string) => {
    const button = [...host.querySelectorAll("button")].find((b) =>
      b.textContent?.includes(label),
    );
    expect(button?.disabled).toBe(false);
    button!.click();
    await nextTick();
  };
  try {
    expect(host.querySelectorAll("button")).toHaveLength(2);
    await click("枯藤返青");
    await click("收起");
    await click("一床双生药");
    expect(host.textContent).toContain("备好凝丹护持");
    expect(state.value).toBe(original);
    await click("分根给药行");
    expect(state.value.month).toBe(original.month + 6);
    expect(host.querySelectorAll("button")).toHaveLength(1);
    expect(host.textContent).toContain("枯藤返青");
  } finally {
    app.unmount();
  }
});
