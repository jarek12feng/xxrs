import { createCultivator as createGame } from "../tools/cultivator-fixture";
// @vitest-environment happy-dom
import { afterEach, expect, it, vi } from "vitest";
import { createApp, h, nextTick, shallowRef, type App as VueApp } from "vue";
import { createPinia } from "pinia";
import App from "../src/App.vue";
import RoadPanel from "../src/RoadPanel.vue";
import FoundationPanel from "../src/foundation-journey/FoundationPanel.vue";
import { dispatch, type Intent } from "../src/core";
import { build } from "../src/feedback/build";
import { journeyPreparation } from "../src/foundation-journey/preparation";
import { load, save } from "../src/save";
import { mistCheckpoint } from "../tools/mist-checkpoint";
vi.mock("../src/save", () => ({ load: vi.fn(), save: vi.fn() }));
let app: VueApp;
const host = () => document.body.appendChild(document.createElement("div"));
const flush = async () => {
  for (let i = 0; i < 10; i++) await nextTick();
};
async function click(label: string) {
  const b = [...document.querySelectorAll("button")].find((b) =>
    b.textContent?.includes(label),
  );
  if (!b) throw new Error(`Missing ${label}`);
  b.click();
  await flush();
}
afterEach(() => {
  app?.unmount();
  document.body.innerHTML = "";
  vi.restoreAllMocks();
});
it("shows version and help during a pending story without a feedback entry or save writes", async () => {
  const s = dispatch(createGame("检查", "wood", 42), {
    id: "start",
    type: "advance",
    activity: "work",
    months: 3,
  });
  expect(s.pending).not.toBeNull();
  vi.mocked(load).mockResolvedValue({ state: s, recovered: false });
  vi.mocked(save).mockReset();
  app = createApp(App).use(createPinia());
  app.mount(host());
  await flush();
  expect(document.querySelector(".title-screen")?.textContent).not.toContain(build.id);
  await click("案头诸事");
  const menu = document.querySelector(".system-options");
  expect(menu?.textContent).toContain(`版本 ${build.version} · ${build.id}`);
  expect(menu?.textContent).not.toContain("反馈");
  expect(menu?.textContent).toContain("备份与迁移");
  await click("修行要略");
  expect(document.body.textContent).toContain("且持有一枚筑基丹");
  expect(document.body.textContent).toContain("失约后仍可独自重返");
  expect(vi.mocked(save)).not.toHaveBeenCalled();
});
it("homecoming does not explain future pass rules; the actual pass does", async () => {
  const s = createGame("检查", "wood", 42);
  s.adventure.step = "done";
  const game = shallowRef(s);
  const plans = () => document.querySelector('[aria-label="选择留给后来人的归路"]');
  app = createApp({ render: () => h(RoadPanel, { game: game.value, busy: false }) });
  app.mount(host());
  await flush();
  expect(plans()).toBeNull();
  expect(document.body.textContent).not.toContain("第二卷");
  game.value = mistCheckpoint(42, "wood", "male", true);
  await flush();
  document.querySelector<HTMLButtonElement>('button[data-hotspot="objects"]')!.click();
  await flush();
  expect(plans()?.querySelectorAll(".road-plan")).toHaveLength(3);
  expect(plans()?.textContent).toContain("落定后不能改选");
});
it("recovery button remains usable with more than twelve injuries and respects command limits", async () => {
  const s = createGame("检查", "wood", 42);
  s.realm = 1;
  s.injury = 14;
  const intents: Intent[] = [];
  app = createApp({
    render: () =>
      h(FoundationPanel, {
        game: s,
        busy: false,
        onAct: (i: Intent) => intents.push(i),
      }),
  });
  app.mount(host());
  await flush();
  await click("随身行囊");
  await click("免费静养");
  expect(intents).toEqual([{ type: "advance", activity: "rest", months: 12 }]);
  const n = dispatch(s, { ...intents[0]!, id: "recover" });
  expect(n).not.toBe(s);
  expect(n.injury).toBeLessThan(s.injury);
  s.pending = { id: "blocked", kind: "meeting" } as typeof s.pending;
  expect(journeyPreparation(s)).toBeNull();
});
