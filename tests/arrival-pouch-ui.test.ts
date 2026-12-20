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

it("药包等少年俯身后才离地，放稳才收手", () => {
  const from = ferryPouchPoint(true), to = ferryPouchPoint(false);
  expect(pouchLiftFrame(0)).toMatchObject({ ...from, reach: 0 });
  expect(pouchLiftFrame(220)).toMatchObject({ ...from, reach: 1 });
  const raised = pouchLiftFrame(510);
  expect(raised.y).toBeLessThan(Math.min(from.y, to.y));
  expect(raised.x).toBeGreaterThan(from.x);
  expect(raised.x).toBeLessThan(to.x);
  expect(pouchLiftFrame(840)).toMatchObject({ ...to, reach: 1, lift: 0 });
  expect(pouchLiftFrame(Infinity)).toMatchObject({ ...to, reach: 0, done: true });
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
    stage.liftPouch.mock.calls[0]![0]();
    await nextTick();
    expect(host.querySelector(".passing")).toBeTruthy();
    expect(host.querySelector(".arrival-pouch")?.getAttribute("aria-label")).toBe("展开引荐纸");
    app.unmount();
    app = mount();
    await nextTick();
    expect(stage.liftPouch).toHaveBeenCalledTimes(1);
    expect(host.querySelector(".passing")).toBeNull();
  } finally { app.unmount(); }
});
