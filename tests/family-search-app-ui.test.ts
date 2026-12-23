// @vitest-environment happy-dom
import { afterEach, expect, it, vi } from "vitest";
import { createApp, nextTick, type App as VueApp } from "vue";
import { createPinia } from "pinia";
import App from "../src/App.vue";
import { load, save } from "../src/save";
import { explorationReviewCheckpoint } from "../docs/feedback-exploration-review-20261118/checkpoint";

vi.mock("../src/save", () => ({ load: vi.fn(), save: vi.fn() }));

let app: VueApp;
const flush = async () => {
  for (let i = 0; i < 12; i++) await nextTick();
  await vi.dynamicImportSettled();
};
async function click(label: string) {
  const button = [...document.querySelectorAll("button")].find((element) =>
    (element.getAttribute("aria-label") ?? element.textContent)?.trim().startsWith(label),
  );
  expect(button?.disabled, label).toBe(false);
  button!.click();
  await flush();
}
async function enterGame() {
  app = createApp(App).use(createPinia());
  app.mount(document.body.appendChild(document.createElement("div")));
  await flush();
  await click("继续游戏");
}
async function reload() {
  app.unmount();
  document.body.innerHTML = "";
  await enterGame();
}
const familyScene = () => document.querySelector("[data-family-site]");
afterEach(() => {
  app?.unmount();
  document.body.innerHTML = "";
  localStorage.clear();
  vi.clearAllMocks();
});

it("读档回到家书现场，陆迟档案返回同一页，明确离开后恢复原本的筑基行旅", async () => {
  let state = explorationReviewCheckpoint("sea");
  vi.mocked(load).mockImplementation(async () => ({ state, recovered: false }));
  vi.mocked(save).mockImplementation(async (saved) => { state = saved; });

  await enterGame();
  await click("地图");
  await click("道友寻亲");
  expect(familyScene()?.getAttribute("data-family-site")).toBe("sea");
  expect(familyScene()?.getAttribute("data-step")).toBe("2");

  await reload();
  expect(familyScene()?.getAttribute("data-step")).toBe("2");
  const { month, stones } = state;
  await click(state.journey.encounters.sea?.aid === "luchi" ? "陪陆迟送信回家" : "把亲笔信送回陆家");
  expect(state.journey.maps.sea).toBe(3);
  expect(state.month).toBe(month + 1);
  expect(state.stones).toBe(stones + 20);

  // Cold load while the receipt is still open. The committed delivery can be reread.
  await reload();
  expect(familyScene()?.getAttribute("data-step")).toBe("3");
  expect(familyScene()?.textContent).toContain("送信谢礼 20 灵石已领");
  await click("翻看陆迟近况");
  expect(document.body.textContent).toContain("陆迟 · 人物档案");
  await click("返回陆家灯下");
  expect(familyScene()?.getAttribute("data-step")).toBe("3");
  await click("回听松行前居");
  expect(familyScene()).toBeNull();
  await reload();
  expect(familyScene()).toBeNull();
  expect(document.querySelector('[aria-label="听松行前居"]')).not.toBeNull();
  expect(save).toHaveBeenCalledTimes(1);
});
