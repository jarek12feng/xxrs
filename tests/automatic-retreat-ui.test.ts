// @vitest-environment happy-dom
import { createApp, nextTick, type App as VueApp } from "vue";
import { createPinia } from "pinia";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import App from "../src/App.vue";
import { createCultivator } from "../tools/cultivator-fixture";
import { load, save } from "../src/save";

vi.mock("../src/save", () => ({ load: vi.fn(), save: vi.fn() }));
let app: VueApp;
let startMonth: number;
const flush = async () => { for (let i = 0; i < 10; i++) await nextTick(); };
async function click(label: string) {
  const button = [...document.querySelectorAll("button")].find(b => b.textContent?.includes(label));
  expect(button, label).toBeTruthy(); button!.click(); await flush();
}
beforeEach(async () => {
  vi.useFakeTimers(); localStorage.clear(); vi.mocked(save).mockReset().mockResolvedValue();
  const state = createCultivator("闭关复现", "wood", 42);
  state.adventure.step = "done"; state.journey.learning.book = true;
  state.story.stage = "resolved"; state.story.choice = "self";
  state.realm = 1; state.limit = 2400; startMonth = state.month;
  vi.mocked(load).mockResolvedValue({ state, recovered: false });
  app = createApp(App).use(createPinia()); app.mount(document.body.appendChild(document.createElement("div")));
  await flush(); await click("继续游戏"); await click("洞府修行"); await click("蒲团 · 打坐修行");
});
afterEach(() => { app?.unmount(); document.body.innerHTML = ""; vi.useRealTimers(); });

it("自动闭关两年在同一现场持续演出，累计月份，到24月停止", async () => {
  expect(document.querySelector(".retreat-start")?.textContent).toContain("闭关 2 年");
  await click("自动行动");
  const stage = document.querySelector(".cultivation-room > .retreat-stage");
  expect(stage).not.toBeNull();
  expect(stage?.classList.contains("cultivation-retreat")).toBe(true);
  expect(document.querySelector<HTMLElement>(".cultivation-panel")?.style.display).toBe("none");
  await vi.advanceTimersByTimeAsync(850); await flush();
  expect(vi.mocked(save).mock.calls.at(-1)![0].month).toBe(startMonth + 1);
  expect(stage?.querySelector(".retreat-clock strong")?.textContent).toBe("1个月");
  expect(stage?.querySelector(".character-sprite")?.getAttribute("data-pose")).toBe("meditate");
  await vi.advanceTimersByTimeAsync(19_000); await flush();
  expect(document.querySelector(".cultivation-room > .retreat-stage")).toBe(stage);
  expect(stage?.querySelector(".retreat-clock strong")?.textContent).toBe("2年");
  expect(vi.mocked(save).mock.calls.at(-1)![0].month).toBe(startMonth + 24);
  expect(document.querySelector(".cultivation-pause")).toBeNull();
  expect(stage?.querySelector(".character-sprite")?.getAttribute("data-pose")).toBe("awaken");
  await vi.advanceTimersByTimeAsync(3000);
  expect(save).toHaveBeenCalledTimes(24);
});

it("选择短修后自动只走六个月，暂停不会额外结算", async () => {
  const select = document.querySelector<HTMLSelectElement>('[aria-label="闭关时长"]')!;
  select.value = "short"; select.dispatchEvent(new Event("change")); await flush();
  await click("自动行动"); await vi.advanceTimersByTimeAsync(5000); await flush();
  expect(save).toHaveBeenCalledTimes(6);
  expect(document.querySelector(".retreat-clock strong")?.textContent).toBe("6个月");
  await click("蒲团 · 打坐修行"); await click("自动行动");
  await vi.advanceTimersByTimeAsync(850); await flush();
  await click("暂停当前修行"); const calls = vi.mocked(save).mock.calls.length;
  await vi.advanceTimersByTimeAsync(3000);
  expect(save).toHaveBeenCalledTimes(calls);
});

it("保存未完成或失败时，现场年月不提前增加", async () => {
  let reject!: (error: Error) => void;
  vi.mocked(save).mockImplementation(() => new Promise((_, no) => { reject = no; }));
  await click("自动行动"); await vi.advanceTimersByTimeAsync(850); await flush();
  expect(document.querySelector(".retreat-clock strong")?.textContent).toBe("0个月");
  reject(new Error("写入失败")); await flush();
  expect(document.querySelector(".retreat-clock strong")?.textContent).toBe("0个月");
  expect(document.querySelector(".cultivation-pause")).toBeNull();
});

it("实际养伤在保存后展示调息动作和真实伤势变化", async () => {
  app.unmount(); document.body.innerHTML = "";
  const loaded = await vi.mocked(load)();
  const state = structuredClone(loaded!.state!); state.injury = 2;
  vi.mocked(load).mockResolvedValue({ state, recovered: false });
  app = createApp(App).use(createPinia()); app.mount(document.body.appendChild(document.createElement("div")));
  await flush(); await click("继续游戏"); await click("洞府修行"); await click("案几 · 修行与杂务");
  const rest = [...document.querySelectorAll<HTMLButtonElement>(".activity-grid button")].find(b => b.textContent?.includes("养伤"))!;
  rest.click(); await flush(); await click("行动一月");
  expect(vi.mocked(save).mock.calls.at(-1)![0].injury).toBe(1);
  expect(document.querySelector(".practice-stage")?.getAttribute("data-playing")).toBe("true");
  expect(document.querySelector(".practice-result")?.textContent).toContain("伤势 2 → 1");
  await vi.advanceTimersByTimeAsync(1300);
  expect(document.querySelector(".practice-beat")?.textContent).toContain("平复气血");
  expect(save).toHaveBeenCalledTimes(1);
});

it("自动闭关跨小境界后暂停并展示晋升，演出不额外结算", async () => {
  app.unmount(); document.body.innerHTML = "";
  const loaded = await vi.mocked(load)();
  const state = structuredClone(loaded!.state!);
  state.foundationJourney.cultivation = 199;
  state.foundationJourney.won.push('application');
  state.cultivationRemainder = 239;
  vi.mocked(load).mockResolvedValue({ state, recovered: false });
  app = createApp(App).use(createPinia()); app.mount(document.body.appendChild(document.createElement('div')));
  await flush(); await click('继续游戏'); await click('洞府修行'); await click('蒲团 · 打坐修行');
  await click('自动行动'); await vi.advanceTimersByTimeAsync(850); await flush();
  expect(document.querySelector('.advancement-heading')?.textContent).toContain('筑基前期');
  expect(save).toHaveBeenCalledTimes(1);
  await vi.advanceTimersByTimeAsync(5000); await flush();
  expect(save).toHaveBeenCalledTimes(1);
  expect(document.querySelector('.advancement-heading')?.textContent).toContain('筑基中期');
  expect(document.querySelector('.action-feedback.playing')).toBeNull();
});
