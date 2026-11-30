import { createCultivator as createGame } from "../tools/cultivator-fixture";
// @vitest-environment happy-dom
import { afterEach, expect, it } from "vitest";
import { createApp, h, shallowRef, nextTick, type App } from "vue";
import { existsSync } from "node:fs";
import { dispatch, type Intent } from "../src/core";
import Panel from "../src/qi-journey/QiJourneyPanel.vue";
import { qiSites } from "../src/qi-journey/content";
import { qiPeople } from "../src/qi-journey/people";
let app: App;
afterEach(() => {
  app?.unmount();
  document.body.innerHTML = "";
});
it("offers a way back to practice before the first preparation threshold", async () => {
  const game = createGame("初访山道", "wood");
  let returned = false;
  app = createApp({ render: () => h(Panel, { game, busy: false, onFacilities: () => { returned = true; } }) });
  app.mount(document.body.appendChild(document.createElement("div")));
  document.querySelector<HTMLButtonElement>('[data-hotspot="prepare"]')!.click();
  await nextTick();
  const options = document.querySelector('[aria-label="现场操作"]')!;
  expect(options.textContent).toContain("修为 0 / 120");
  [...options.querySelectorAll("button")].find(button => button.textContent?.includes("回洞府修行"))!.click();
  expect(returned).toBe(true);
});
it("shows three routes, keeps entry blocked and makes the first choices clickable", async () => {
  const s = createGame("界面", "wood");
  s.qi = 120;
  s.herbs = 10;
  s.stones = 40;
  s.study = 2;
  s.sense = 8;
  s.adventure.step = "done";
  s.story.stage = "resolved";
  const game = shallowRef(s);
  let id = 0;
  app = createApp({
    render: () =>
      h(Panel, {
        game: game.value,
        busy: false,
        onAct: (c: Intent) =>
          (game.value = dispatch(game.value, { ...c, id: `ui${++id}` })),
      }),
  });
  app.mount(document.body.appendChild(document.createElement("div")));
  const hotspot = (text: string) => Array.from(document.querySelectorAll("button")).find(b => b.textContent?.includes(text))!;
  hotspot("药谷淬脉泉").click();
  await nextTick();
  const buttons = () => Array.from(document.querySelectorAll("button"));
  expect(
    buttons().find((b) => b.textContent?.startsWith("药理护身"))?.disabled,
  ).toBe(true);
  hotspot("山道与历练").click();
  await nextTick();
  expect(document.body.textContent).toContain("三条路线择一");
  expect(document.body.textContent).toContain("已走的路与所学");
  expect(document.querySelector(".route-history")?.hasAttribute("open")).toBe(false);
  expect(document.body.textContent).toContain("尚未选择路线");
  const section = document.querySelector('[aria-label="晋升成长路线"]')!;
  const medicine = Array.from(section.querySelectorAll("details")).find((d) =>
    d.querySelector("summary")?.textContent?.includes("药谷修行"),
  )!;
  (
    Array.from(medicine.querySelectorAll("button")).find((b) =>
      b.textContent?.includes("认识许照岚"),
    ) as HTMLButtonElement
  ).click();
  await nextTick();
  expect(game.value.qiJourney.people.scout).toBe(true);
  (
    Array.from(medicine.querySelectorAll("button")).find((b) =>
      b.textContent?.includes("开始整备"),
    ) as HTMLButtonElement
  ).click();
  await nextTick();
  expect(game.value.qiJourney.preparations[0]!.medicine).toBe(1);
  expect(medicine.textContent).toContain("1 / 3");
  expect(document.body.textContent).toContain("药谷修行 1 / 3");
  (
    Array.from(medicine.querySelectorAll("button")).find((b) =>
      b.textContent?.includes("辨兽踪"),
    ) as HTMLButtonElement
  ).click();
  await nextTick();
  expect(game.value.qiJourney.preparations[0]!.medicine).toBe(2);
  expect(medicine.textContent).toContain("护药实战");
  hotspot("药谷淬脉泉").click();
  await nextTick();
  expect(
    buttons().find((b) => b.textContent?.startsWith("药理护身"))?.disabled,
  ).toBe(true);
});
it("all NPC portraits and distinct enemies reference shipped assets", () => {
  const paths = [
    ...Object.values(qiPeople).map((n) => n.image),
    ...qiSites.flatMap((s) => s.enemies.map((e) => e.image)),
  ];
  expect(new Set(paths).size).toBe(6);
  for (const path of paths)
    expect(existsSync(`public${path}`), path).toBe(true);
});
