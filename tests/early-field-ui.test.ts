// @vitest-environment happy-dom
import { createApp, h, nextTick, ref, shallowRef, type App } from "vue";
import { afterEach, expect, it, vi } from "vitest";
import { createCultivator } from "../tools/cultivator-fixture";
import { dispatch, type Intent } from "../src/core";
import CartRoadField from "../src/short-loop/CartRoadField.vue";
import QiJourneyPanel from "../src/qi-journey/QiJourneyPanel.vue";

let app: App;
afterEach(() => app.unmount());

it.each(["blade", "breath", "spring", "ropes"])("药车响应已落定的 %s，续办窄弯不重演断木", async action => {
  const host = document.createElement("div");
  const step = ref(0);
  const mount = () => {
    app = createApp({render: () => h(CartRoadField, {step:step.value, gender:"male", realm:0, action})});
    app.mount(host);
  };
  mount();
  expect(host.querySelectorAll(".porter")).toHaveLength(1);
  expect(host.querySelector(".timber")).not.toBeNull();
  expect(host.querySelector(".art")).toBeNull();
  step.value = 1;
  await nextTick();
  expect(host.querySelectorAll(".porter")).toHaveLength(2);
  expect(host.querySelector(".cart-field")?.getAttribute("data-rescue")).toBe(action);
  expect(!!host.querySelector(".art")).toBe(action !== "ropes");
  app.unmount();
  mount();
  expect(host.querySelector(".timber")).toBeNull();
  expect(host.querySelector(".art")).toBeNull();
});

it.each([
  ["blade", "sect", "stones", 2, "车轮"],
  ["breath", "wander", "herbs", 1, "风"],
  ["spring", "medicine", "herbs", 1, "草尖"],
] as const)("%s 试招不改变存档，整备后现场施术按原价结算，读档不重演", async (main, route, material, cost, clue) => {
  const s = createCultivator("山行", "wood");
  Object.assign(s, { qi:120, herbs:5, stones:12, study:3 });
  s.story.stage = "resolved";
  s.adventure.step = "done";
  s.journey.main = main;
  s.growth.training[main] = 1;
  s.qiJourney.cultivation.middle = true;
  const state = shallowRef(s);
  const act = vi.fn((intent: Intent) => {
    state.value = dispatch(state.value, {...intent, id:"actual-use"});
  });
  const host = document.createElement("div");
  const panel = ref<InstanceType<typeof QiJourneyPanel>>();
  const mount = async () => {
    app = createApp({render: () => h(QiJourneyPanel, {ref: panel, game:state.value, busy:false, onAct:act})});
    app.mount(host);
    panel.value!.inspectSite("prepare");
    await nextTick();
  };
  const button = () => host.querySelector<HTMLButtonElement>(".preparation-field button")!;
  await mount();
  const before = structuredClone(s);
  expect(button().textContent).toContain(clue);
  button().click();
  await nextTick();
  expect(act).not.toHaveBeenCalled();
  expect(state.value).toEqual(before);
  const equipped = structuredClone(s);
  equipped.qiJourney.preparations[0]![route] = 1;
  state.value = equipped;
  await nextTick();
  expect(button()).toBeNull();
  const choices = [...host.querySelectorAll<HTMLButtonElement>(".preparation details[open] .choices button.orbit")]
    .filter(b => b.textContent?.includes("首合护甲"));
  expect(choices).toHaveLength(1);
  expect(choices[0]!.textContent).toContain("一月");
  choices[0]!.click();
  await nextTick();
  expect(act).toHaveBeenCalledTimes(1);
  expect(state.value[material]).toBe(s[material] - cost);
  expect(state.value.month).toBe(s.month + 1);
  expect(state.value.qiJourney.preparations[0]![route]).toBe(2);
  expect(host.querySelector(".preparation-field .pulse")).not.toBeNull();
  expect(button()).toBeNull();
  app.unmount();
  await mount();
  expect(host.querySelector(".preparation-field .pulse")).toBeNull();
  expect(act).toHaveBeenCalledTimes(1);
});
