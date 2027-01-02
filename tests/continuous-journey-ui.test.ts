import { play } from "../docs/verification/first-volume-1228/play";
import { createCultivator as createGame } from "../tools/cultivator-fixture";
// @vitest-environment happy-dom
import { afterEach, expect, it, vi } from "vitest";
import { createApp, nextTick, type App as VueApp } from "vue";
import { createPinia } from "pinia";
import App from "../src/App.vue";

import { load, save } from "../src/save";
import { writeSlot } from "../src/save-slots";
vi.mock("../src/save", () => ({ load: vi.fn(), save: vi.fn() }));
vi.mock("../src/save-slots", () => ({
  writeSlot: vi.fn(),
  listSlots: vi.fn(async () => []),
  readSlot: vi.fn(),
  deleteSlot: vi.fn(),
}));
let app: VueApp;
const flush = async () => {
  for (let i = 0; i < 12; i++) await nextTick();
};
async function click(label: string) {
  const btn = [...document.querySelectorAll("button")].find(
    (b) =>
      b.textContent?.includes(label) ||
      b.getAttribute("aria-label")?.includes(label),
  );
  expect(btn).toBeDefined();
  btn!.click();
  await flush();
}
afterEach(() => {
  app?.unmount();
  document.body.innerHTML = "";
  vi.unstubAllGlobals();
  vi.clearAllMocks();
});
it("桌面菜单可直接返回开始界面并继续，退出到桌面必须另行确认", async () => {
  const quit = vi.fn();
  vi.stubGlobal("xxrsGame", { quit });
  const s = createGame("归舟", "wood", 42);
  vi.mocked(load).mockResolvedValue({ state: s, recovered: false });
  app = createApp(App).use(createPinia());
  app.mount(document.body.appendChild(document.createElement("div")));
  await flush();
  await click("继续游戏");
  await click("案头 Esc");
  const options = () => [...document.querySelectorAll(".system-options button")]
    .map(b => b.textContent?.trim());
  expect(options()).toContain("返回开始界面");
  expect(options().at(-1)).toBe("退出到桌面");
  await click("返回开始界面");
  expect(document.querySelector(".title-screen")?.textContent).toContain(s.name);
  await click("继续游戏");
  expect(document.querySelector(".title-screen")).toBeNull();
  await click("案头 Esc");
  await click("退出到桌面");
  expect(options()).toContain("确认退出到桌面");
  await click("取消");
  await click("退出到桌面");
  document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
  await flush();
  expect(options()).toContain("返回开始界面");
  await click("退出到桌面");
  await click("返回开始界面");
  await click("案头诸事");
  expect(options()).not.toContain("返回开始界面");
  await click("退出到桌面");
  expect(quit).not.toHaveBeenCalled();
  expect(save).not.toHaveBeenCalled();
  await click("确认退出到桌面");
  expect(quit).toHaveBeenCalledTimes(1);
});
it.each([true, false])(
  "a concluded life can open a fresh character only after archival succeeds: %s",
  async (archiveSucceeds) => {
    const s = createGame("旧旅人", "wood", 42, "insightful", "female");
    s.age = s.limit;
    s.month = s.age - 192;
    s.status = "dead";
    vi.mocked(load).mockResolvedValue({ state: s, recovered: false });
    vi.mocked(save).mockResolvedValue();
    if (archiveSucceeds) vi.mocked(writeSlot).mockResolvedValue(true);
    else vi.mocked(writeSlot).mockRejectedValue(new Error("写入失败"));
    app = createApp(App).use(createPinia());
    app.mount(document.body.appendChild(document.createElement("div")));
    await flush();
    await click("继续游戏");
    expect(document.body.textContent).toContain("修行履历");
    expect(document.body.textContent).not.toMatch(
      /再入轮回|下一世|第 1 世|累计阅历/,
    );
    expect(document.body.textContent).toContain("读取存档");
    await click("另启新程");
    expect(writeSlot).not.toHaveBeenCalled();
    expect(document.body.textContent).toContain("不备份");
    await click("保留旧旅程");
    expect(writeSlot).toHaveBeenCalledWith(
      expect.stringMatching(/^archive-/),
      s,
    );
    expect(save).not.toHaveBeenCalled();
    expect(!!document.querySelector(".creation")).toBe(archiveSucceeds);
    if (archiveSucceeds) {
      expect(document.querySelector('option[value="female"]')).toBeNull();
      expect(document.body.textContent).toContain("男修 · 十四岁启程");
      expect(document.body.textContent).not.toMatch(/种子|女修一途/);
      expect(document.querySelector("#birth-seed")).toBeNull();
      await click("踏入仙途");
      expect(save).toHaveBeenCalledTimes(1);
      const created = vi.mocked(save).mock.calls[0]![0];
      expect(created.social.gender).toBe("male");
      expect(created.month).toBe(0);
      expect(created.age).toBe(168);
      expect(created.inherited).toBe("none");
      expect(created.unlocked).toEqual([]);
      expect(created.social.met).toBe(false);
      expect(document.querySelector(".volume-view header")?.textContent).toContain("第 0 月");
      expect(document.querySelector(".game-hud")).toBeNull();
    }
    if (!archiveSucceeds)
      expect(document.body.textContent).toContain("未能备份原旅程");
  },
);

it.each(["标题", "结局"])("%s可不备份重开，返回标题或新档保存失败都能继续旧旅程", async screen => {
  const s = createGame("旧旅人", "wood", 42);
  if (screen === "结局") {
    s.age = s.limit;
    s.month = s.age - 192;
    s.status = "dead";
  }
  vi.mocked(load).mockResolvedValue({ state: s, recovered: false });
  vi.mocked(save).mockRejectedValueOnce(new Error("无法写入")).mockResolvedValue();
  app = createApp(App).use(createPinia());
  app.mount(document.body.appendChild(document.createElement("div")));
  await flush();
  if (screen === "结局") {
    await click("继续游戏");
    await click("另启新程");
  } else await click("新的旅程");
  await click("不备份");
  expect(document.querySelector(".creation")?.textContent).toContain("覆盖");
  expect(document.body.textContent).not.toContain("原旅程可在存档中读取");
  await click("返回标题");
  expect(document.querySelector(".title-screen")?.textContent).toContain("旧旅人");
  expect(save).not.toHaveBeenCalled();
  await click("新的旅程");
  await click("不备份");
  await click("踏入仙途");
  expect(document.querySelector(".creation")).toBeTruthy();
  await click("返回标题");
  expect(document.querySelector(".title-screen")?.textContent).toContain("旧旅人");
  await click("新的旅程");
  await click("不备份");
  await click("踏入仙途");
  expect(document.querySelector(".creation")).toBeNull();
  expect(vi.mocked(save).mock.lastCall![0].month).toBe(0);
  expect(writeSlot).not.toHaveBeenCalled();
});

it.each(["人生卷宗"])(
  "new characters start at the ferry after leaving %s",
  async (screen) => {
    const s = createGame("前一角色", "wood", 42);
    vi.mocked(load).mockResolvedValue({ state: s, recovered: false });
    vi.mocked(save).mockResolvedValue();
    vi.mocked(writeSlot).mockResolvedValue(true);
    app = createApp(App).use(createPinia());
    app.mount(document.body.appendChild(document.createElement("div")));
    await flush();
    await click("继续游戏");
    await click(screen);
    await click("案头");
    await click("返回开始界面");
    await click("新的旅程");
    await click("保留旧旅程");
    await click("踏入仙途");
    document.dispatchEvent(new KeyboardEvent("keydown", { key:"Escape", bubbles:true }));
    await flush();
    if (document.querySelector(".arrival-verse")) await click("十四岁");
    await click("抓牢船舷");
    await click("抓住船工");
    if (document.querySelector('[data-cinema="stillRiver"]')) {
      document.dispatchEvent(new KeyboardEvent("keydown", { key:"Escape", bubbles:true }));
      await flush();
    }
    await click("扶稳药包");
    expect(vi.mocked(save).mock.calls.at(-1)![0].adventure.step).toBe("ferry");
    expect(document.querySelector('[aria-label="洞府场景与修行"]')).toBeNull();
    expect(
      document.querySelector('[aria-label="寻人主线"]')?.textContent,
    ).toContain("初到听松");
    expect(document.querySelector('[aria-label="药乡启程"]')).toBeNull();
    await click("药包");
    expect(
      document.querySelector('[aria-label="药乡启程"]')?.textContent,
    ).toContain("把药包挪到干处");
    expect(document.querySelector('[aria-label="修行暂停原因"]')).toBeNull();
  },
);

it("小周天实际存好才演示晋升，收功和继续都不再扣月", async () => {
  let start!: ReturnType<typeof createGame>;
  play("spring", 7553, "cold", s => {
    if (s.qiJourney.volume?.scene === "orbit" && s.qiJourney.volume.flags.warm) start = s;
  });
  expect(start.qi).toBe(119);
  vi.mocked(load).mockResolvedValue({state: start, recovered: false});
  vi.mocked(save).mockResolvedValue();
  app = createApp(App).use(createPinia());
  app.mount(document.body.appendChild(document.createElement("div")));
  await flush();
  await click("继续游戏");
  expect(document.querySelector(".advancement-stage")).toBeNull();
  await click("趁掌热接引");
  if (start.age < 18 * 12 && start.age + 6 >= 18 * 12) {
    expect(document.body.innerText).toContain("十八岁 · 溪边照影");
    await click("跳过演出");
  } else expect(document.body.innerText).not.toContain("十八岁 · 溪边照影");
  const panel = document.querySelector<HTMLDialogElement>("dialog.volume-rise");
  expect(panel).toBeTruthy();
  const times = vi.mocked(save).mock.calls.length;
  expect(times).toBeGreaterThan(0);
  if (panel!.textContent!.includes("看提升")) await click("看提升");
  expect(panel!.textContent).toContain("6 月");
  expect(panel!.textContent).toContain("炼气中期");
  expect(panel!.textContent).toContain("小周天贯通");
  expect(panel!.textContent).toContain("反击后守势");
  await click("收功");
  expect(document.querySelector(".advancement-stage")).toBeNull();
  expect(document.body.textContent).toContain("120 / 239");
  expect(vi.mocked(save)).toHaveBeenCalledTimes(times);
});
