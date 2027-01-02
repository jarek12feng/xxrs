// @vitest-environment happy-dom
import { createApp, h, nextTick, shallowRef } from "vue";
import { expect, it, vi } from "vitest";
import { createGame, dispatch } from "../src/core";
import { ferryArrivalFoot, ferryPouchPoint, pouchLiftFrame } from "../src/initiation/arrival-presentation";
import OpeningScene from "../src/scene2d/OpeningScene.vue";

const stage = vi.hoisted(() => ({
  walkTo: vi.fn(), liftPouch: vi.fn(), settle: vi.fn(), destroy: vi.fn(),
}));
vi.mock("../src/scene2d/renderer", () => ({ mountStage: () => stage }));

it("双手接住后走出积水，落稳才松手，跳过也停在干处", () => {
  const from = ferryArrivalFoot(true), to = ferryArrivalFoot(false);
  expect(ferryPouchPoint(false).x - ferryPouchPoint(true).x).toBeGreaterThan(15);
  expect(pouchLiftFrame(0)).toMatchObject({ ...from, pose: 0, holding: false });
  expect(pouchLiftFrame(220)).toMatchObject({ ...from, pose: 1, holding: true });
  const steps = [580, 780, 980, 1180].map(pouchLiftFrame);
  expect(steps.map(frame => frame.pose)).toEqual([4, 3, 4, 5]);
  steps.forEach((step, i) => {
    expect(step.holding).toBe(true);
    expect(step.x).toBeGreaterThan(i ? steps[i-1]!.x : from.x);
    expect(step.x).toBeLessThan(to.x);
  });
  expect(pouchLiftFrame(1600)).toMatchObject({ ...to, pose: 1, holding: true });
  expect(pouchLiftFrame(1800)).toMatchObject({ ...to, pose: 0, holding: false });
  expect(pouchLiftFrame(Infinity)).toMatchObject({ ...to, done: true });
});

it("挪药包不触发走路，放稳后才出剑光，重读已搬好的进度不重演", async () => {
  const state = shallowRef(createGame("听雨", "wood", 42));
  const host = document.createElement("div");
  const mount = () => {
    const app = createApp({ render: () => h(OpeningScene, { game: state.value, busy: false }) });
    app.mount(host);
    return app;
  };
  stage.liftPouch.mockImplementationOnce(show => show(pouchLiftFrame(510)));
  let app = mount();
  try {
    const inspect = () => host.querySelector<HTMLButtonElement>(".arrival-pouch")!.click();
    expect(host.querySelector<HTMLElement>(".stage-canvas")?.style.visibility).toBe("hidden");
    const foot = ferryArrivalFoot();
    await vi.waitFor(() => {
      inspect();
      expect(stage.walkTo).toHaveBeenCalledWith(foot.x, foot.y, ferryPouchPoint(true).x);
    });
    stage.walkTo.mockClear();
    state.value = dispatch(state.value, { type:"qiJourney", action:"entry:unload", id:"lift" });
    await nextTick();
    expect(stage.walkTo).not.toHaveBeenCalled();
    expect(host.querySelector(".passing")).toBeNull();
    expect(host.querySelector(".pouch-label")).toBeNull();
    expect(host.querySelector(".arrival-pouch img")).toBeNull();
    stage.liftPouch.mock.calls[0]![0]();
    await nextTick();
    expect(host.querySelector(".passing")).toBeTruthy();
    expect(host.querySelector(".arrival-pouch")?.getAttribute("aria-label")).toBe("展开引荐纸");
    expect(host.querySelector(".arrival-pouch img")).toBeTruthy();
    app.unmount();
    app = mount();
    await nextTick();
    expect(stage.liftPouch).toHaveBeenCalledTimes(1);
    expect(host.querySelector(".passing")).toBeNull();
  } finally { app.unmount(); }
});
