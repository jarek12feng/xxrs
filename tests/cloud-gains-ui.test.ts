// @vitest-environment happy-dom
import { createApp, h, nextTick } from "vue";
import { it, expect } from "vitest";
import { createGame, type Intent } from "../src/core";
import Study from "../src/conclave/TideStudy.vue";
import { tideStudy } from "../src/conclave/tide-study";

it("临海静修处展示瓶颈、归潮所得和融汇用时，满丹仍可择纳潮", async () => {
  const s = createGame("沈行舟", "sword", 127, "perceptive", "male");
  s.realm = 2;
  s.conclave.stage = 1;
  s.journey.main = "blade";
  s.outerSea.notice = s.month;
  s.outerSea.cultivation = 599;
  s.limit = s.age + 700;
  const host = document.createElement("div");
  const acts: Intent[] = [];
  const app = createApp({
    render: () => h(Study, { game: s, onAct: (c: Intent) => acts.push(c) }),
  });
  app.mount(host);
  try {
    host.querySelector("button")!.click();
    await nextTick();
    const dialog = document.querySelector("dialog.tide-study")!;
    const q = tideStudy(s)!;
    dialog
      .querySelectorAll<HTMLButtonElement>(".trace")
      [q.chapter.answer]!.click();
    await nextTick();
    expect(dialog.textContent).toContain("已至瓶颈");
    expect(dialog.textContent).toContain("归潮");
    expect(dialog.textContent).toContain("逆潮剑");
    expect(dialog.textContent).toContain("24 → 18 个月");
    const button = dialog.querySelector<HTMLButtonElement>(
      ".choices button:last-child",
    )!;
    expect(button.disabled).toBe(false);
    button.click();
    expect(acts).toMatchObject([{ type: "tideStudy", take: "core" }]);
  } finally {
    app.unmount();
  }
});
