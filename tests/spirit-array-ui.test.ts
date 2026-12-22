// @vitest-environment happy-dom
import { createApp, nextTick } from "vue";
import { expect, it } from "vitest";
import CultivationOutlook from "../src/CultivationOutlook.vue";
import ArrayRetreat from "../src/progression/ArrayRetreat.vue";
import { migrateSave, type Intent } from "../src/core";
import { arrayRetreat } from "../src/retreat";
import saved from "../docs/nascent-after-20261116/normal-save-month3533.json";

it("劳作筹资也要给约期和余寿留出至少一个行功月", async () => {
  const game = migrateSave(saved);
  game.stones = 0;
  for (const [maximum, life, allowed] of [[2, 50, 1], [30, 3, 1], [1, 30, 0], [30, 2, 0]] as const) {
    const intents: Intent[] = [];
    const host = document.createElement("div");
    const app = createApp(ArrayRetreat, {
      game: { ...game, limit: game.age + life }, pace: "long", maximum,
      onAct: (intent: Intent) => intents.push(intent),
    });
    app.mount(host);
    try {
      const panel = host.querySelector("details")!;
      panel.open = true;
      panel.dispatchEvent(new Event("toggle"));
      await nextTick();
      panel.querySelector<HTMLButtonElement>(".array-work")?.click();
      expect(intents).toEqual(allowed ? [{type: "advance", activity: "work", months: allowed}] : []);
    } finally { app.unmount(); }
  }
});

it("布阵只提交本次月数，免费闭关和筹资不会沿用阵费", async () => {
  const game = migrateSave(saved);
  const cost = arrayRetreat(game, "long").cost;
  game.stones = cost * 13;
  const intents: Intent[] = [];
  const app = createApp(CultivationOutlook, {
    game, automatic: true, onAct: (c: Intent) => intents.push(c),
  });
  const host = document.createElement("div");
  app.mount(host);
  try {
    const panel = host.querySelector<HTMLDetailsElement>(".array-plan")!;
    expect(panel.textContent).toContain("聚灵阵");
    expect(panel.querySelector(".array-start")).toBeNull();
    panel.open = true;
    panel.dispatchEvent(new Event("toggle"));
    await nextTick();
    expect(panel.textContent).toContain("布阵 1 年 1 月");
    expect(panel.textContent).toContain("出关即撤阵");
    panel.querySelector<HTMLButtonElement>(".array-start")!.click();
    panel.querySelector<HTMLButtonElement>(".array-work")!.click();
    await nextTick();
    expect(intents).toHaveLength(1);
    expect(panel.textContent).toContain("确认镇守界隙");
    panel.querySelector<HTMLButtonElement>(".array-work")!.click();
    host.querySelector<HTMLButtonElement>(".retreat-start")!.click();
    expect(intents).toEqual([
      { type: "advance", activity: "cultivate", spiritArray: true, months: 13 },
      { type: "advance", activity: "work", months: arrayRetreat(game, "long").work },
      { type: "advance", activity: "cultivate", months: 600 },
    ]);
    expect(game.stones).toBe(cost * 13);
  } finally { app.unmount(); }
});
