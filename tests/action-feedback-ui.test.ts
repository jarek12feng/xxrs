import { createCultivator as createGame } from "../tools/cultivator-fixture";

// @vitest-environment happy-dom
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { createApp, nextTick, type App as VueApp } from "vue";
import { createPinia } from "pinia";
import App from "../src/App.vue";

import { dispatch } from "../src/core";
import { load, save } from "../src/save";

vi.mock("../src/save", () => ({ load: vi.fn(), save: vi.fn() }));
let app: VueApp;
const text = () => document.body.textContent || "";
const flush = async () => {
  for (let i = 0; i < 8; i++) await nextTick();
};
function button(label: string) {
  const b = [...document.querySelectorAll("button")].find((b) =>
    b.textContent?.includes(label) || b.getAttribute("aria-label")?.includes(label),
  );
  if (!b) throw new Error(`Missing button ${label}`);
  return b;
}
async function click(label: string) {
  button(label).click();
  await flush();
  if (label === "继续游戏" || label === "踏剑出山")
    await vi.dynamicImportSettled();
}
function state(male = false) {
  const initial = createGame("验丹", "wood", 42, undefined, male ? "male" : null);
  initial.journey.known = ["herb"]; // Alchemy fixture has learned gathering.
  let s = dispatch(initial, {
    type: "advance",
    activity: "gather",
    months: 3,
    id: "a",
  });
  s.crafted = 1;s.qiJourney.cultivation.roots=1;s.study=4;s.sense=8;s.foundation=12; // Existing recipe retained from an earlier save.
  return dispatch(s, {
    type: "choose",
    instanceId: s.pending!.id,
    option: "promise",
    id: "b",
  });
}
async function mount(s = state()) {
  vi.mocked(load).mockResolvedValue({ state: s, recovered: false });
  app = createApp(App).use(createPinia());
  app.mount(document.body.appendChild(document.createElement("div")));
  await flush();
  await click("继续游戏");
}
beforeEach(() => {
  vi.useFakeTimers();
  localStorage.clear();
  vi.mocked(save).mockReset().mockResolvedValue();
});
afterEach(() => {
  app?.unmount();
  document.body.innerHTML = "";
  vi.useRealTimers();
});
it("keeps discoveries inside the scene and shows a named arrival without a blocking receipt", async () => {
  await mount(createGame("行者", "wood"));
  await click("当前冒险");
  await click("漂回的药篓");
  expect(vi.mocked(save).mock.lastCall?.[0].adventure.clue).toBe(true);
  expect(document.querySelector(".settled-response")?.textContent).toContain(
    "青瘴粉",
  );
  expect(document.querySelector(".receipt-dock")).toBeNull();
  await click("上山石阶");
  expect(vi.mocked(save).mock.lastCall?.[0].adventure.step).toBe("ferry");
  await click("我叫行者");
  await click("上山找温蘅");
  await click("劳烦你带路");
  expect(vi.mocked(save).mock.lastCall?.[0].adventure.step).toBe("apothecary");
  expect(document.querySelector(".scene-objective")?.textContent).toContain("温蘅接过湿布");
  expect(document.querySelector(".scene-arrival")?.textContent).toContain(
    "抵达 · 山门药庐",
  );
  await click("温蘅 · 药炉");
  expect(button("请温蘅").disabled).toBe(false);
  await vi.advanceTimersByTimeAsync(4200);
  expect(document.querySelector(".scene-arrival")).toBeNull();
  await click("请温蘅");
  await click("文火温养");
  await click("雾林入口");
  expect(vi.mocked(save).mock.lastCall?.[0].adventure.step).toBe("forest");
  await click("枝上的红绳");
  await click("循红绳寻找药工");
  await click("崩裂的阵门");
  await click("以药草安抚");
  expect(document.querySelector(".scene-arrival")).toBeNull();
  expect(text()).toContain("山祠药圃");
  expect(text()).toContain("药工已脱险");
});
it("从人物页和 E 都能直达装备，B 仍从全部物品打开", async () => {
  const game = state();
  game.journey.relics.sword = 1;
  game.journey.equipped = "sword";
  game.injury = 2;
  await mount(game);
  const key = async (key: string) => {
    document.dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true }));
    await flush();
  };
  const active = () => document.querySelector('.inventory-panel .panel-tabs [aria-pressed="true"]')?.textContent?.trim();
  await key("c");
  expect(document.querySelector(".profile .injury-impact button")?.textContent).toContain("静养一月");
  [...document.querySelectorAll<HTMLButtonElement>(".profile nav button")]
    .find(button => button.textContent?.includes("装备"))!.click();
  await flush();
  expect(active()).toBe("装备");
  await key("Escape");
  await key("b");
  expect(active()).toBe("全部");
  await key("Escape");
  await key("E");
  expect(active()).toBe("装备");
  expect(document.querySelector(".item-detail")?.textContent).toContain("听松灵剑");
  expect(save).not.toHaveBeenCalled();
});
it("opens character and inventory overlays without advancing the world", async () => {
  await mount();
  const before = vi.mocked(save).mock.calls.length;
  const profile = document.querySelector<HTMLButtonElement>('[aria-label="人物属性"]')!;
  expect(profile.querySelector(".profile-key")?.textContent).toBe("属性");
  expect(profile.getAttribute("aria-keyshortcuts")).toBe("C");
  profile.click();
  await flush();
  expect(document.querySelector('[role="dialog"]')?.textContent).toContain(
    "年岁 / 寿元",
  );
  await click("储物袋");
  expect(document.querySelector('[role="dialog"]')?.textContent).toContain(
    "当前灵器",
  );
  expect(vi.mocked(save).mock.calls.length).toBe(before);
});
