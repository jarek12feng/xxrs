import { createCultivator as createGame } from "../tools/cultivator-fixture";
// @vitest-environment happy-dom
import { afterEach, expect, it, vi } from "vitest";
import { createApp, h, nextTick, shallowRef, type App } from "vue";
import { dispatch, mistDetails, validState, type Intent } from "../src/core";
import RoadPanel from "../src/RoadPanel.vue";
import MistPanel from "../src/MistPanel.vue";
import QiJourneyPanel from "../src/qi-journey/QiJourneyPanel.vue";

import { mistCheckpoint } from "../tools/mist-checkpoint";
let app: App;
afterEach(() => { app?.unmount(); document.body.innerHTML = ""; });
const select = async (id: string) => {
  document.querySelector<HTMLButtonElement>(`[data-hotspot="${id}"]`)!.click();
  await nextTick();
};
const button = (scope: ParentNode, label: string) => {
  const found = [...scope.querySelectorAll("button")].find(item => item.textContent?.trim().startsWith(label));
  expect(found?.disabled, label).toBe(false);
  return found!;
};
it("opening road objects is read-only and a commitment keeps its cost and irreversible consequence", async () => {
  const initial = mistCheckpoint(42, "wood", "male", true);
  const before = structuredClone(initial);
  const game = shallowRef(initial);
  const act = vi.fn((intent: Intent) => {
    game.value = dispatch(game.value, { ...intent, id: `road-scene-${game.value.seen.length}` });
  });
  app = createApp({ render: () => h(RoadPanel, { game: game.value, busy: false, onAct: act }) });
  app.mount(document.body.appendChild(document.createElement("div")));
  expect(document.querySelector('[aria-label="行路与准备操作区"]')).toBeNull();
  await select("objects");
  expect(act).not.toHaveBeenCalled();
  expect(game.value).toEqual(before);
  const plans = document.querySelector('[aria-label="选择留给后来人的归路"]')!;
  expect(plans.textContent).toContain("建成后不能改选");
  button(plans, "观察：标出断崖").click();
  await nextTick();
  expect(game.value.adventure.road.prepared).toBe("sword");
  button(plans, "观察：辨认枯萎的镇风草").click();
  await nextTick();
  expect(act).toHaveBeenLastCalledWith({ type: "road", action: "diagnoseRoots" });
  expect(game.value.adventure.road).toMatchObject({ prepared: "medicine", solution: "none", passed: false });
  expect(game.value).toMatchObject({ stones: initial.stones, herbs: initial.herbs, month: initial.month, seed: initial.seed });
  expect(plans.textContent).toContain("灵草 6、灵石 4");
  button(plans, "救活镇风草，留下药站").click();
  await nextTick();

  const finished = game.value;
  expect(act).toHaveBeenLastCalledWith({ type: "road", action: "healPass" });
  expect(finished.adventure.road).toMatchObject({ solution: "medicine", passed: true, stage: "beyond" });
  expect(finished).toMatchObject({ stones: initial.stones - 4, herbs: initial.herbs - 6, month: initial.month, seed: initial.seed });
  expect(validState(finished)).toBe(true);
  expect(dispatch(finished, { type: "road", action: "markCut", id: "road-scene-after-commit" })).toBe(finished);
});
it.each([
  ["steady", "护归路", 6, "失败不新增伤势", 0],
  ["pursue", "追信", 3, "失败伤势 +1", 1],
] as const)("mist gate quotes and applies the %s cost and failure consequence", async (mode, name, cost, risk, injury) => {
  let initial = mistCheckpoint();
  Object.assign(initial, { sense: 3, study: 2, foundation: 0, seed: 12345 });
  for (const action of ["receive", "accept", "solo", "garden", "attune", "gate", "steady"] as const) {
    initial = dispatch(initial, { type: "mist", action, id: `mist-scene-prepare-${action}` });
  }
  initial.seed = 12345;
  expect(validState(initial)).toBe(true);
  const before = structuredClone(initial);
  const game = shallowRef(initial);
  const act = vi.fn((intent: Intent) => {
    game.value = dispatch(game.value, { ...intent, id: `mist-scene-${game.value.seen.length}` });
  });
  app = createApp({ render: () => h(MistPanel, { game: game.value, busy: false, onAct: act }) });
  app.mount(document.body.appendChild(document.createElement("div")));
  await select("object");
  expect(act).not.toHaveBeenCalled();
  expect(game.value).toEqual(before);
  if (mode === "pursue") {
    document.querySelector<HTMLElement>(".mist-gate-options summary")!.click();
    button(document.querySelector(".mist-gate-options")!, name).click();
    await nextTick();
    expect(act).toHaveBeenLastCalledWith({ type: "mist", action: mode });
  }
  const quoted = game.value;
  expect(quoted).toMatchObject({ stones: initial.stones, month: initial.month, injury: initial.injury, seed: initial.seed });
  expect(quoted.adventure.mist).toMatchObject({ vow: mode, attempts: 0 });
  const entry = document.querySelector('[aria-label="当前入阵方案"]')!;
  expect(entry.textContent).toContain(`${name} · 把握 ${mistDetails(quoted).chance}%`);
  expect(entry.textContent).toContain(risk);
  const enter = button(entry, "按约定入阵");
  expect(enter.textContent).toContain(`灵石 −${cost} · 不耗月份`);
  enter.click();
  await nextTick();

  expect(act).toHaveBeenLastCalledWith({ type: "mist", action: "challenge" });
  expect(game.value.adventure.mist).toMatchObject({ passed: false, roll: 78, attempts: 1, insight: true, stage: "gate" });
  expect(game.value).toMatchObject({ stones: quoted.stones - cost, month: quoted.month, injury: quoted.injury + injury });
  expect(validState(game.value)).toBe(true);
});
it("a loaded qi battle exposes responses and withdrawal without opening a hotspot", () => {
  const game = createGame("试炼", "wood");
  game.qi = 120; game.qiJourney.node = 1;
  game.qiJourney.duel = { hp: 30, enemy: 30, turn: 0, effect: "none" };
  app = createApp(QiJourneyPanel, { game, busy: true });
  app.mount(document.body.appendChild(document.createElement("div")));
  expect(document.querySelector('.combat-enemy img')?.getAttribute('src')).toBe('/art/scene2d/redback-badger-v1.png');
  const buttons = [...document.querySelectorAll("button")];
  for (const label of ["守势化劲", "破绽反击", "凝神辨影", "撤回山下"]) {
    const button = buttons.find(b => b.textContent?.includes(label));
    expect(button).toBeDefined(); expect(button!.disabled).toBe(true);
  }
});
it("药谷护药实战保留药谷地点，不误入下一阶段凝元内府", async () => {
  const game = createGame("护药地点", "wood");
  game.qiJourney.valleyTrial = {observed: 1, lured: true};
  game.qi = 256; game.qiJourney.gates = 1;
  game.qiJourney.trial = "medicine"; game.qiJourney.route = "medicine";
  game.qiJourney.node = 1;
  game.qiJourney.duel = { hp: 51, enemy: 90, turn: 0, effect: "none" };
  const onAct = vi.fn();
  app = createApp(QiJourneyPanel, { game, busy: false, onAct });
  app.mount(document.body.appendChild(document.createElement("div")));
  expect(document.querySelector('.combat-enemy img')?.getAttribute('src')).toBe('/art/scene2d/spring-python-v1.png');
  expect(document.querySelector('.spring-roots .slate')?.getAttribute('src')).toBe('/art/scene2d/spring-crack-herb.webp');
  expect(document.querySelector('.spring-roots')?.textContent).toContain('可沿缝取草');
  document.querySelector<HTMLButtonElement>('.pick-herb')!.click();
  expect(onAct).toHaveBeenCalledWith({ type: 'qiJourney', action: 'valley:harvest' });
  expect(document.querySelector('.combat-bar')).toBeNull();
  document.querySelector<HTMLButtonElement>('.harvest-bar button:last-child')!.click();
  await nextTick();
  expect(document.querySelector('.combat-retreat')).toBeTruthy();
  expect(document.querySelector('.narrative-stage h2')?.textContent).toBe("药谷采药径");
});
