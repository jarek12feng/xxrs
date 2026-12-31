// @vitest-environment happy-dom
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { createApp, nextTick, type App as VueApp } from "vue";
import { createPinia } from "pinia";

import App from "../src/App.vue";
import { load, save } from "../src/save";

import { createPlayerGame } from "../src/core";
vi.mock("../src/save", () => ({ load: vi.fn(), save: vi.fn() }));
vi.mock("../src/scene2d/renderer", () => ({
  mountStage: () => ({ destroy() {}, stop() {}, sync() {} }),
}));
let app: VueApp;
const flush = async () => {
  for (let i = 0; i < 12; i++) await nextTick();
  await vi.dynamicImportSettled();
};
const button = (label: string) => {
  const found = [
    ...document.querySelectorAll<HTMLButtonElement>("button"),
  ].find(
    (b) =>
      b.textContent?.includes(label) || b.getAttribute("aria-label") === label,
  );
  if (!found) throw Error("Missing " + label);
  return found;
};
const click = async (label: string) => {
  button(label).click();
  await flush();
};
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
  document.body.innerHTML = "";
  vi.useRealTimers();
  vi.restoreAllMocks();
});

it("从标题导入另一份卷一存档，直接继续该档，不播放旅行", async () => {
  const chamber = createPlayerGame("初来", "wood", 61, "insightful", "male");
  const garden = createPlayerGame("上岸", "sword", 75, "sturdy", "male");
  vi.mocked(load).mockResolvedValue({ state: garden, recovered: false });
  app = createApp(App).use(createPinia());
  app.mount(document.body.appendChild(document.createElement("div")));
  await flush();
  const input = document.querySelector<HTMLInputElement>('input[type=file]')!;
  Object.defineProperty(input, "files", { value: [new File([JSON.stringify(chamber)], "角色.json")] });
  vi.stubGlobal("confirm", () => true);
  try {
    input.dispatchEvent(new Event("change"));
    await vi.waitFor(() => expect(save).toHaveBeenCalledTimes(1));
    await flush();
    expect(document.querySelector('[aria-label="剧情旅行"]')).toBeNull();
    expect(vi.mocked(save).mock.lastCall?.[0].name).toBe(chamber.name);
    await click("继续游戏");
    expect(document.querySelector('[aria-label="剧情旅行"]')).toBeNull();
  } finally {
    vi.unstubAllGlobals();
  }
});
