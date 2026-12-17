import { expect, it } from "vitest";
import { createSSRApp } from "vue";
import { renderToString } from "vue/server-renderer";
import ExpeditionPanel from "../src/expedition/ExpeditionPanel.vue";
import { expeditionSession } from "../tools/expedition-simulation";
import { dispatch, migrateSave, roadGoal } from "../src/core";
it("shows the real telegraph, costs and three response commands", async () => {
  const p = expeditionSession();
  p.prepare();
  p.send({ type: "expedition", action: "accept" });
  const context: { teleports?: Record<string, string> } = {};
  let html = await renderToString(
    createSSRApp(ExpeditionPanel, { game: p.state, busy: false }), context,
  );
  html += context.teleports?.body || "";
  expect(html).toContain("行前回山下休整、筹备一月（若遇旧约先赴约），灵石 2");
  p.send({ type: "expedition", action: "enter" });
  html = await renderToString(
    createSSRApp(ExpeditionPanel, { game: p.state, busy: false }), context,
  );
  html += context.teleports?.body || "";
  expect(html).toContain("靴底却贴着车辙");
  expect(html).toContain("守势化劲");
  expect(html).toContain("破绽反击");
  expect(html).toContain("凝神辨影");
  expect(html).not.toContain("回洞府准备 ·");
});

it("surfaces the committed one-month recovery after the first defeat and on reload", async () => {
  const p = expeditionSession();
  p.send({ type: "expedition", action: "accept" });
  p.send({ type: "expedition", action: "enter" });
  p.fight(false);
  const saved = migrateSave(JSON.parse(JSON.stringify(p.state)));
  expect(saved.expedition.effect).toBe("loss");
  expect(saved.expedition.cleared).toBe(0);
  expect(saved.injury).toBe(1);
  expect(roadGoal(saved)).toContain("先静养一月");
  const html = await renderToString(createSSRApp(ExpeditionPanel, { game: saved, busy: false }));
  expect(html).toMatch(/class="expedition-recovery"[^>]*>[\s\S]*静养一月 · 伤势 −1/);
  const rested = dispatch(saved, { type: "advance", activity: "rest", months: 1, id: "expedition-recovery-test" });
  expect(rested.injury).toBe(0);
  expect(rested.month).toBe(saved.month + 1);
  expect(rested.expedition.cleared).toBe(saved.expedition.cleared);
  expect(roadGoal(rested)).toContain("护送药车");
});

it("同行与独行在护送前分别接上郁青的行踪", async () => {
  const p = expeditionSession();
  p.prepare();
  for (const ally of [true, false]) {
    const game = structuredClone(p.state);
    game.adventure.road.ally = ally;
    for (const cartInspection of [true, false]) {
      const html = await renderToString(createSSRApp(ExpeditionPanel, { game, busy: false, cartInspection }));
      expect(html).toContain(ally ? "一路摊在膝上的航图" : "后头赶来一辆药车");
    }
  }
});
