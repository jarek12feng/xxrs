import { createCultivator as createGame } from "../tools/cultivator-fixture";
// @vitest-environment happy-dom
import { afterEach, expect, it, vi } from "vitest";
import { createApp, nextTick, type App as VueApp } from "vue";
import { createPinia } from "pinia";
import App from "../src/App.vue";

import { dispatch } from "../src/core";
import { build } from "../src/feedback/build";

import { load, save } from "../src/save";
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
