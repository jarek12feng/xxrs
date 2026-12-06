// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { createSSRApp, createApp, nextTick } from "vue";
import { renderToString } from "vue/server-renderer";
import { roadLedgerEntry } from "../src/road-ledger";
import RoadEpilogue from "../src/RoadEpilogue.vue";
import RoadPanel from "../src/RoadPanel.vue";
import { mistCheckpoint } from "../tools/mist-checkpoint";
import { dispatch, passSolutions, type State } from "../src/core";
const render = async (game: State) => {
  const host = document.createElement("div");
  const app = createApp(RoadPanel, { game, busy: false }); app.mount(host);
  const target = game.adventure.road.surveyed ? "road" : game.adventure.road.stage === "camp" ? "objects" : "prepare";
  const hotspot = host.querySelector<HTMLButtonElement>(`[data-hotspot="${target}"]`);
  hotspot?.click(); await nextTick();
  const html = host.innerHTML; app.unmount(); return html;
};
it("shows the epilogue only after recording the return route", async () => {
  let s = mistCheckpoint(42, "wood", "male", true);
  expect(await render(s)).not.toContain('id="road-ending-title"');
  let supply = 0;
  while (s.herbs < 6)
    s = dispatch(s, { type: "supplies", id: `ep-supply-${supply++}` });
  s = dispatch(s, { type: "road", action: "diagnoseRoots", id: "ep1" });
  s = dispatch(s, { type: "road", action: "healPass", id: "ep2" });
  expect(s.adventure.road.passed).toBe(true);
  expect(await render(s)).not.toContain('id="road-ending-title"');
  s = dispatch(s, { type: "road", action: "lookout", id: "ep3" });
  s = dispatch(s, { type: "road", action: "survey", id: "ep4" });
  const before = JSON.stringify(s);
  const html = await render(s);
  expect(html).toContain("草木之间，有人歇脚");
  expect(html.indexOf("继续探索 · 雾海来信")).toBeGreaterThan(-1);
  expect(html.indexOf("继续探索 · 雾海来信")).toBeLessThan(html.indexOf("云栈旅亭路簿"));
  expect(JSON.stringify(s)).toBe(before);
});
it.each(["medicine", "sword", "array", "legacy"] as const)(
  "summarizes %s without attributing another route's benefits",
  async (solution) => {
    const s = mistCheckpoint(42, "wood", "male", true);
    s.adventure.road.solution = solution;
    const html = await renderToString(
      createSSRApp(RoadEpilogue, { game: s, locked: true }),
    );
    expect(html).toContain(
      solution === "legacy" ? "沿旧路过关" : passSolutions[solution].name,
    );
    expect(html).toContain(roadLedgerEntry(s.adventure.road));
    expect(html).toContain({
      medicine: "水渠", sword: "归桥", array: "辨读", legacy: "陈渡的信",
    }[solution]);
    expect(html.match(/disabled/g)).toHaveLength(2);
  },
);

it("explains why breakthrough is locked and points a prepared player back to the pass", async () => {
  const s = mistCheckpoint(42, "wood", "male", true);
  s.adventure.road.stage = "camp";
  let html = await render(s);
  expect(html).toContain("筑基已成 · 可返回山口");
  expect(html).toContain("不必练满神识");
  s.realm = 0;
  s.qi = 120;
  html = await render(s);
  expect(html).toContain("修为 120/360；先修炼至 360");
  s.qi = 360;
  expect(await render(s)).toContain("修为已足，可以查看突破风险");
  s.adventure.road.passed = true;
  expect(await render(s)).not.toContain("camp-guidance");
});

it("records the actual old-road approach, even after learning the other route", () => {
  const road = mistCheckpoint(42, "wood", "male", true).adventure.road;
  Object.assign(road, {solution:"legacy", obstacle:"gale", discoveries:["ledger","marks"]});
  expect(roadLedgerEntry(road)).toContain("正面石阶");
  road.obstacle = "mist";
  expect(roadLedgerEntry(road)).toContain("雾里");
  road.lastApproach = "sheltered";
  expect(roadLedgerEntry(road)).toContain("三道短线");
});
