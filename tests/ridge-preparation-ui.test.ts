// @vitest-environment happy-dom
import { createApp, h, nextTick, shallowRef } from "vue";
import { expect, it } from "vitest";
import { dispatch } from "../src/core";
import ExpeditionPanel from "../src/expedition/ExpeditionPanel.vue";
import { demoJourney } from "../tools/demo-journey";

it("试剑后在阵口看见缺额，劳作只筹款，另行确认才扣费开阵", async () => {
  const start = demoJourney("spring").steps.find(({ input }) =>
    input.type === "road" && input.action === "holdWindTrace")!.game;
  const game = shallowRef(start);
  const busy = shallowRef(true);
  const host = document.createElement("div");
  const app = createApp({ render: () => h(ExpeditionPanel, {
    game: game.value, busy: busy.value, arrayInspection: true,
    onAct: intent => { game.value = dispatch(game.value, { ...intent, id: "ridge-" + game.value.month }); },
  }) });
  app.mount(host);
  try {
    const opening = host.querySelector(".array-opening")!;
    const enter = () => opening.querySelector<HTMLButtonElement>(".primary")!;
    const work = () => [...opening.querySelectorAll("button")].find(b => b.textContent?.includes("劳作一月"));
    expect(enter().disabled).toBe(true);
    expect(work()?.disabled).toBe(true);
    busy.value = false;
    await nextTick();
    expect(enter().textContent).toContain("还差 " + (40 - start.stones) + " 枚");
    expect(opening.textContent?.match(/还差/g)).toHaveLength(1);
    expect(opening.querySelector(".array-terms")?.textContent).toContain("失利伤势 +1");
    expect(host.querySelector<HTMLDetailsElement>(".array-notes")?.open).toBe(false);
    expect(host.textContent?.match(/劳作一月/g)).toHaveLength(1);
    work()!.click();
    await nextTick();
    expect(game.value.month).toBe(start.month + 1);
    expect(game.value.stones).toBe(start.stones + 80);
    expect(game.value.expedition.duel).toBeFalsy();
    expect(work()).toBeUndefined();
    expect(enter().disabled).toBe(false);
    enter().click();
    await nextTick();
    expect(game.value.month).toBe(start.month + 2);
    expect(game.value.stones).toBe(start.stones + 40);
    expect(game.value.expedition.duel).toBeTruthy();
  } finally { app.unmount(); }
});
