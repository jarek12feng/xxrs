// @vitest-environment happy-dom
import { createApp, h, nextTick, reactive, ref } from "vue";
import { afterEach, expect, it, vi } from "vitest";
import SceneVeil from "../src/presentation/SceneVeil.vue";
import VolumeLandscape from "../src/presentation/VolumeLandscape.vue";
import SessionNotice from "../src/SessionNotice.vue";
import { passageChoices, passagePlace } from "../src/presentation/cultivation-passage";
import { createCultivator } from "../tools/cultivator-fixture";
import { provideSceneBackdrop } from "../src/presentation/scene-backdrop";
import { useVolumePassage } from "../src/wayfaring/useVolumePassage";

it("五卷现场换景接上遮幕，同景换话不重播，专属行旅不叠播", async () => {
  const host = document.createElement("div");
  const scenery = ref("ferry.webp");
  const game = createCultivator("山居客", "wood", 42);
  let route!: ReturnType<typeof useVolumePassage>;
  const Stage = { setup() {
    route = useVolumePassage({ game, act: async () => true }, () => scenery.value, () => ({ title:"听松" }), ref());
    return () => h("div");
  }};
  const app = createApp({setup() {
    const backdrop = provideSceneBackdrop();
    return () => [h(Stage), h(SceneVeil, { scene:"volume", backdrop:backdrop.value, seed:42,
      covered:false, arrival:{ place:"hall" as const, realm:0, entering:true } })];
  }});
  app.mount(host);
  afterUnmount.push(() => app.unmount());
  const veil = () => host.querySelector<HTMLElement>(".scene-veil");
  await nextTick();
  expect(veil()).toBeNull();
  scenery.value = "hall.webp";
  await nextTick();
  expect(veil()?.dataset.phase).toBe("opening");
  expect(["doors","scroll","light"]).toContain(veil()?.dataset.effect);
  veil()!.dispatchEvent(new Event("animationend"));
  await nextTick();
  scenery.value = "hall.webp";
  await nextTick();
  expect(veil()).toBeNull();
  route.firstFlight.value = true;
  scenery.value = "river.webp";
  await nextTick();
  await route.landed();
  expect(veil()).toBeNull();
});

function setup() {
  const props = reactive({ scene: "title", backdrop: "", seed: 42, covered: false });
  const el = document.createElement("div");
  const controller = ref<InstanceType<typeof SceneVeil>>();
  const app = createApp({ render: () => h(SceneVeil, { ...props, ref: controller }) });
  app.mount(el);
  afterUnmount.push(() => app.unmount());
  const veil = () => el.querySelector<HTMLElement>(".scene-veil");
  async function move(scene: string) {
    props.scene = scene;
    await nextTick();
    await nextTick();
    return veil()?.dataset.effect;
  }
  return { props, veil, move, controller };
}
const afterUnmount: (() => void)[] = [];
it("分卷换景等新图就绪，连续选路不回闪旧图，同景出招不重播", async () => {
  const props = reactive({ image: "river.webp", seed: 13, realm: 1 });
  const el = document.createElement("div");
  const app = createApp({ render: () => h(VolumeLandscape, props) });
  const pending: (() => void)[] = [];
  const decode = vi.spyOn(HTMLImageElement.prototype, "decode")
    .mockImplementation(() => new Promise<void>(resolve => pending.push(resolve)));
  app.mount(el);
  afterUnmount.push(() => app.unmount());
  const land = () => el.querySelector<HTMLElement>(".view-land")!.style.backgroundImage;
  expect(el.querySelector(".view-land.arriving.changing")).not.toBeNull();
  pending.shift()!();
  await Promise.resolve(); await nextTick();
  expect(el.querySelector(".view-land.changing, .view-land i")).toBeNull();
  props.image = "hall.webp";
  await nextTick();
  props.image = "mountain.webp";
  await nextTick();
  expect(land()).toContain("river.webp");
  expect(el.querySelector(".view-land.changing")).not.toBeNull();
  pending[1]!();
  await Promise.resolve(); await nextTick();
  expect(el.querySelector(".view-land.changing")).toBeNull();
  expect(land()).toContain("mountain.webp");
  expect(el.querySelector("i")!.style.backgroundImage).toContain("river.webp");
  pending[0]!();
  props.seed++;
  await Promise.resolve(); await nextTick();
  expect(land()).toContain("mountain.webp");
  expect(decode).toHaveBeenCalledTimes(3);
  el.querySelector("i")!.dispatchEvent(new Event("animationend"));
  await nextTick();
  expect(el.querySelector("i")).toBeNull();
});
afterEach(() => {
  afterUnmount.splice(0).forEach(fn => fn());
  vi.restoreAllMocks();
});

it("洞府转场按环境筛选，进出不连用，同种子可重现，动画丢失也能落地", async () => {
  const a = setup(), b = setup();
  const run = async ({ controller, props, veil }: ReturnType<typeof setup>) => {
    const picks: string[] = [];
    for (let i = 0; i < 24; i++) {
      const entering = i % 2 === 0;
      const change = vi.fn(() => { props.scene = entering ? "cultivation/home" : "story/sea"; });
      const done = controller.value!.cross({ place: "water", realm: 2, entering }, change);
      await nextTick();
      picks.push(veil()!.dataset.effect!);
      await done;
      await nextTick();
      expect(change).toHaveBeenCalledOnce();
      expect(veil()).toBeNull();
    }
    expect(new Set(picks)).toEqual(new Set(["mist", "moon", "light", "aura"]));
    expect(picks.every((p,i) => p !== picks[i-1] && p !== picks[i-2])).toBe(true);
    expect(props.seed).toBe(42);
    return picks;
  };
  expect(await run(a)).toEqual(await run(b));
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

it("山门、坊市、山野与渡口按现场选景，金丹以后才出现灵气印", () => {
  const s = createCultivator("山居客", "wood", 42);
  expect(passagePlace(s, "admission")).toBe("hall");
  expect(passagePlace(s, "road", "/scenes/mountain-market.jpg")).toBe("hall");
  expect(passagePlace(s, "mist")).toBe("mountain");
  expect(passagePlace(s, "road", "/scenes/moon-terrace.png")).toBe("night");
  expect(passagePlace(s, "foundation", "/art/outer-sea/ferry.webp")).toBe("water");
  expect(passageChoices({place:"hall", realm:1, entering:true})).toEqual(["doors", "scroll", "light"]);
  expect(passageChoices({place:"mountain", realm:2, entering:false})).toContain("aura");
});

it("减弱动态时直接入府，不留遮幕，不在下一帧补播", async () => {
  vi.spyOn(window, "matchMedia").mockReturnValue({ matches: true } as MediaQueryList);
  const { props, controller, veil } = setup();
  await controller.value!.cross({place:"hall", realm:0, entering:true}, () => { props.scene = "cultivation/home"; });
  await nextTick();
  expect(props.scene).toBe("cultivation/home");
  expect(veil()).toBeNull();
});

it("异步章节挂载背景只揭景一次，章内换地点仍正常揭景", async () => {
  const { props, move, veil } = setup();
  await move("sea");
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

it("换景避开上一次效果，同一种子与操作可复现", async () => {
  const a = setup(), b = setup();
  expect(a.veil()).toBeNull();
  const sequence: (string | undefined)[] = [];
  for (let i = 0; i < 64; i++) {
    const pick = await a.move("place" + i);
    expect(pick).toEqual(await b.move("place" + i));
    sequence.push(pick);
  }
  expect([...new Set(sequence)].sort()).toEqual(["doors", "mist", "moon", "scroll"]);
  expect(sequence.some((pick,i) => i > 0 && pick === sequence[i-1])).toBe(false);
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
