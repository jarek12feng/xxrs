// @vitest-environment happy-dom
import { createApp, nextTick } from "vue";
import { expect, it } from "vitest";
import { createGame, type Intent } from "../src/core";
import RoadLetter from "../src/origin-road/RoadLetter.vue";

it.each(["wood", "sword"] as const)("%s · 查信物、翻报价不消耗路引，须亲自确认", async path => {
  const game = createGame("顾远", path, 42, "insightful", "male");
  game.qi = 320;
  game.qiJourney.gates = 2;
  game.qiJourney.originRoad = { at: game.month };
  game.study = 4;
  game.mastery = 8;
  const actions: Intent[] = [];
  const app = createApp(RoadLetter, { game, busy: false, onAct: (i: Intent) => actions.push(i) });
  const host = document.body.appendChild(document.createElement("div"));
  app.mount(host);
  const find = (s: string) => [...host.querySelectorAll("button")].find(b => b.textContent?.includes(s))!;
  try {
    find("案上路引").click();
    await nextTick();
    expect(host.querySelector("dialog")?.open).toBe(true);
    find("翻开行商报价").click();
    await nextTick();
    expect(find("放弃赴约")).toBeTruthy();
    find("收起").click();
    find("案上路引").click();
    await nextTick();
    expect(find("放弃赴约")).toBeUndefined();
    find(path === "wood" ? "察看青布药篓" : "察看刻痕断缆").click();
    await nextTick();
    expect(actions).toEqual([]);
    find("无需灵石").click();
    expect(actions).toEqual([{ type: "qiJourney", action: path === "wood" ? "road:root" : "road:chase" }]);
    expect(game.qiJourney.originRoad.outcome).toBeUndefined();
  } finally {
    app.unmount();
    host.remove();
  }
});
