// @vitest-environment happy-dom
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { createApp, nextTick, type App as VueApp } from "vue";
import { createPinia } from "pinia";
import App from "../src/App.vue";
import { dispatch, validState, type State } from "../src/core";
import { load, save } from "../src/save";
import { journeyCheckpoint } from "../tools/foundation-journey-checkpoint";
import { demoJourney } from "../tools/demo-journey";

vi.mock("../src/save", () => ({ load: vi.fn(), save: vi.fn() }));
vi.mock("../src/feedback/build", () => ({
  build: { edition: "demo", version: "test", id: "demo-flight" },
  playableScope: "免费试玩 · 完成第一次驾剑远行",
}));
vi.mock("../src/scene2d/renderer", () => ({
  mountStage: () => ({ destroy() {}, stop() {}, sync() {} }),
}));

let app: VueApp | undefined;
async function flush() {
  for (let i = 0; i < 15; i++) await nextTick();
  await vi.dynamicImportSettled();
}
async function click(label: string) {
  const button = [...document.querySelectorAll("button")].find(
    b => b.textContent?.trim().includes(label),
  );
  expect(button, label).toBeDefined();
  button!.click();
  await flush();
}
async function mount(state: State) {
  vi.mocked(load).mockResolvedValue({ state, recovered: false });
  app = createApp(App).use(createPinia());
  app.mount(document.body.appendChild(document.createElement("div")));
  await flush();
  await click("继续游戏");
}
function study() {
  return dispatch(journeyCheckpoint(), {
    type: "wayfaring",
    action: { kind: "study" },
    id: "demo-train",
  });
}

beforeEach(() => {
  vi.useFakeTimers();
  vi.mocked(save).mockReset().mockResolvedValue();
  vi.spyOn(window, "matchMedia").mockReturnValue({
    matches: true,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  } as unknown as MediaQueryList);
});
afterEach(() => {
  app?.unmount();
  app = undefined;
  document.body.innerHTML = "";
  vi.useRealTimers();
  vi.restoreAllMocks();
});

it("行前居的季衡提示可直接进入试剑坡，仍能改走陆路", async () => {
  await mount(journeyCheckpoint());
  const goal = document.querySelector(".foundation-panel .narrative-goal");
  expect(goal?.textContent).toContain("季衡");
  expect(goal?.textContent).toContain("看无名渡的陆路");
  expect(goal?.textContent).toContain("去试剑坡学御剑");
  await click("去试剑坡学御剑");
  expect(document.querySelector(".sword-flight-lesson")).not.toBeNull();
  await click("返回");
  expect(document.querySelector(".sword-flight-lesson")).toBeNull();
  await click("看无名渡的陆路");
  expect(document.querySelector(".travel-map")).not.toBeNull();
  expect(save).not.toHaveBeenCalled();
});

it("勘完石梁立刻看御剑路程，刚才的好感回执不挡动身按钮", async () => {
  const { steps } = demoJourney("blade");
  await mount(steps.find(({ input }) => input.type === "road" && input.action === "survey")!.game);
  await click("找勘路人看石梁");
  await click("辨清石梁承力处");
  document.querySelector<HTMLButtonElement>('.foundation-panel [aria-label="收起现场操作"]')?.click();
  await flush();
  expect(document.querySelector(".receipt-dock")?.textContent).toContain("好感");
  await click("看无名渡的御剑路程");
  expect(document.querySelector(".travel-map")?.textContent).toContain("动身前往");
  expect(document.querySelector(".receipt-dock")).toBeNull();
  await click("收起地图");
  expect(document.querySelector(".receipt-dock")?.textContent).toContain("好感");
  expect(save).toHaveBeenCalledTimes(1);
});

it("试玩在第一次驾剑的保存与落地演出之后收束", async () => {
  const practiced = study();
  expect(practiced.wayfaring.swordFlight).toBe("practiced");
  await mount(practiced);
  expect(document.querySelector(".demo-ending")).toBeNull();
  expect(document.querySelector(".foundation-panel .narrative-goal")?.textContent).not.toContain("去试剑坡学御剑");
  document.querySelector<HTMLButtonElement>('[data-hotspot="road"]')!.click();
  await flush();
  await click("无名渡");
  expect(document.querySelector(".travel-map")?.textContent).toContain("御剑");

  vi.mocked(save).mockRejectedValueOnce(Error("测试保存失败"));
  await click("动身前往");
  expect(document.querySelector(".demo-ending")).toBeNull();
  expect(document.querySelector(".river-flight")).toBeNull();

  await click("动身前往");
  const arrived = vi.mocked(save).mock.calls.at(-1)![0];
  expect(validState(arrived)).toBe(true);
  expect(arrived.foundationJourney.location).toBe("ferry");
  expect(arrived.wayfaring.swordFlight).toBe("learned");
  expect(arrived.month - practiced.month).toBe(1);
  expect(arrived.stones).toBe(practiced.stones);
  expect(document.querySelector('.river-flight[data-mode="flight"]')).not.toBeNull();
  expect(document.querySelector(".demo-ending")).toBeNull();

  await click("步入无名渡");
  const ending = document.querySelector(".demo-ending");
  expect(ending?.querySelector(".demo-save")?.textContent).toContain("试玩完成");
  expect(ending?.querySelector(".demo-save")?.textContent).toContain("进度已保存");
  expect(ending?.textContent).toMatch(/完整版.*云壁.*外海.*天门/);
  expect(ending?.textContent).toMatch(/导出.*备份与迁移.*导入/);
  expect(ending?.textContent).not.toMatch(/留界|叩门留法|失门传法|飞升传名/);
  expect(vi.mocked(save)).toHaveBeenCalledTimes(2);
  await click("返回标题");
  expect(document.querySelector(".demo-ending")).toBeNull();
  await click("继续游戏");
  expect(document.querySelector(".demo-ending")).not.toBeNull();
  expect(vi.mocked(save)).toHaveBeenCalledTimes(2);
});

it("完成档重启可回看试玩结尾，陆路只抵达而不会完成试玩", async () => {
  const practiced = study();
  const land = dispatch(practiced, {
    type: "foundationJourney",
    action: { kind: "travel", destination: "ferry", mode: "land" },
    id: "demo-walk",
  });
  await mount(land);
  expect(land.wayfaring.swordFlight).toBe("practiced");
  expect(document.querySelector(".demo-ending")).toBeNull();
  const road = document.querySelector<HTMLButtonElement>('[data-hotspot="road"]')!;
  expect(road.getAttribute("aria-label")).toBe("渡口路图");
  expect(parseFloat(road.style.left)).toBeGreaterThan(87);
  await click("渡口路图");
  expect(document.querySelector(".travel-map, [aria-label='现场操作']")).not.toBeNull();
  app?.unmount();
  const flight = dispatch(practiced, {
    type: "foundationJourney",
    action: { kind: "travel", destination: "ferry", mode: "flight" },
    id: "demo-fly",
  });
  await mount(flight);
  expect(document.querySelector(".demo-ending")?.textContent).toContain("无名渡");
  expect(vi.mocked(save)).not.toHaveBeenCalled();
});
