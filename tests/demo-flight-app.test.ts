// @vitest-environment happy-dom
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { createApp, nextTick, type App as VueApp } from "vue";
import { createPinia } from "pinia";
import App from "../src/App.vue";
import { validState, type State } from "../src/core";
import { load, save } from "../src/save";

import { play } from "../docs/verification/first-volume-1228/play";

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

it("第一卷亲手托车，首飞落地后可从标题重看试玩结尾", async () => {
  let sky!: State;
  play("blade", 7553, "fair", s => {
    if (s.qiJourney.volume!.scene === "flight") sky = s;
  });
  await mount(sky);
  expect(document.querySelector(".demo-ending")).toBeNull();
  expect(document.querySelector(".view-field")?.textContent).toContain("道基初成");
  expect(document.querySelector(".view-field")?.textContent).toContain("寿元 +100 年");
  expect(document.querySelector(".bend")).toBeNull();
  expect(document.querySelector("[data-step=cart]")).toBeNull();
  await click("踏剑出山");
  expect(document.querySelector(".hero-body")?.getAttribute("data-pose")).toBe("idle");
  expect(document.querySelector(".bend")).toBeNull();
  expect(document.querySelector("[data-step=home]")).toBeTruthy();
  const held = new KeyboardEvent("keydown", { key: "Enter", repeat: true, bubbles: true, cancelable: true });
  document.querySelector("[data-step=home]")!.dispatchEvent(held);
  expect(held.defaultPrevented).toBe(true);
  await click("去青嶂关");
  expect(document.querySelector(".bend")).toBeTruthy();
  expect(document.querySelector(".bend .rider")).toBeNull();
  await click("回到山脊");
  expect(document.querySelector(".bend")).toBeNull();
  await click("去青嶂关");
  expect(save).not.toHaveBeenCalled();
  await click("出剑托住药车");
  expect(save).toHaveBeenCalledOnce();
  expect(vi.mocked(save).mock.lastCall![1]).toMatchObject({ before: sky, flight: "direct" });
  const saved = vi.mocked(save).mock.lastCall![0];
  expect(saved.qiJourney.volume?.scene).toBe("land");
  expect(saved.wayfaring.swordFlight).toBe("learned");
  expect(saved.month).toBe(sky.month);
  expect(validState(saved)).toBe(true);
  await vi.advanceTimersByTimeAsync(10000);
  await flush();
  const ending = document.querySelector(".demo-ending");
  expect(ending?.querySelector(".demo-save")?.textContent).toContain("试玩完成");
  expect(ending?.querySelector(".demo-save")?.textContent).toContain("进度已保存");
  await click("返回标题");
  expect(document.querySelector(".demo-ending")).toBeNull();
  await click("继续游戏");
  expect(document.querySelector(".demo-ending")).not.toBeNull();
  expect(save).toHaveBeenCalledOnce();
});
