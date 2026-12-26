// @vitest-environment happy-dom
import { createApp, h, nextTick, reactive } from "vue";
import { afterEach, expect, it, vi } from "vitest";
import SceneVeil from "../src/presentation/SceneVeil.vue";
import SessionNotice from "../src/SessionNotice.vue";

function setup() {
  const props = reactive({ scene: "title", backdrop: "", seed: 42, covered: false });
  const el = document.createElement("div");
  const app = createApp({ render: () => h(SceneVeil, { ...props }) });
  app.mount(el);
  afterUnmount.push(() => app.unmount());
  const veil = () => el.querySelector<HTMLElement>(".scene-veil");
  async function move(scene: string) {
    props.scene = scene;
    await nextTick();
    await nextTick();
    return veil()?.dataset.effect;
  }
  return { props, veil, move };
}
const afterUnmount: (() => void)[] = [];
afterEach(() => {
  afterUnmount.splice(0).forEach(fn => fn());
  vi.restoreAllMocks();
});

it("连续通知只为新文案重播淡入，保留收起按钮和播报区域", async () => {
  const state = reactive({ message: "保存完成" });
  const el = document.createElement("div");
  const app = createApp({ render: () => h(SessionNotice, { message: state.message }) });
  app.mount(el);
  afterUnmount.push(() => app.unmount());
  const alert = el.querySelector('[role="alert"]')!;
  const text = alert.firstElementChild;
  const button = el.querySelector("button");
  state.message = "备份完成";
  await nextTick();
  expect(alert.textContent).toBe(state.message);
  expect(alert.firstElementChild).not.toBe(text);
  expect(el.querySelector("button")).toBe(button);
});

it("异步章节挂载背景只揭景一次，章内换地点仍正常揭景", async () => {
  const { props, move, veil } = setup();
  await move("nascentJourney");
  const first = veil();
  expect(first).toBeTruthy();
  props.backdrop = "gate";
  await nextTick();
  expect(veil()).toBe(first);
  props.backdrop = "shore";
  await nextTick();
  expect(veil()).toBeTruthy();
  expect(veil()).not.toBe(first);
});

it("每次换景独立抽取，允许连用，同一种子与操作可复现", async () => {
  const a = setup(), b = setup();
  expect(a.veil()).toBeNull();
  const sequence: (string | undefined)[] = [];
  for (let i = 0; i < 64; i++) {
    const pick = await a.move("place" + i);
    expect(pick).toEqual(await b.move("place" + i));
    sequence.push(pick);
  }
  expect([...new Set(sequence)].sort()).toEqual(["doors", "mist", "moon", "scroll"]);
  expect(sequence.some((pick,i) => i > 0 && pick === sequence[i-1])).toBe(true);
  a.veil()!.dispatchEvent(new Event("animationend"));
  await nextTick();
  expect(a.veil()).toBeNull();
});

it("同景行动、过场演出和减弱动态时不插转场，点击可直接操作下一景", async () => {
  const { props, move, veil } = setup();
  props.seed++;
  expect(await move("title")).toBeUndefined();
  props.covered = true;
  expect(await move("film")).toBeUndefined();
  props.covered = false;
  expect(await move("film")).toBeUndefined();
  expect(await move("home")).toBeTruthy();
  const event = new Event("pointerdown", { cancelable: true });
  window.dispatchEvent(event);
  await nextTick();
  expect(event.defaultPrevented).toBe(false);
  expect(veil()).toBeNull();
  vi.spyOn(window, "matchMedia").mockReturnValue({ matches: true } as MediaQueryList);
  expect(await setup().move("home")).toBeUndefined();
});
