// @vitest-environment happy-dom
import { createApp, h, nextTick, shallowRef } from "vue";
import { expect, it, vi } from "vitest";
import { dispatch, type Intent } from "../src/core";
import ExpeditionPanel from "../src/expedition/ExpeditionPanel.vue";
import { expeditionRound } from "../src/expedition/combat";
import { expeditionSession } from "../tools/expedition-simulation";

it("青嶂浅槽回流只在灵瓶一合落定后显形，收招后不重播", async () => {
  const route = expeditionSession(42, "wood");
  route.send({ type: "expedition", action: "accept" });
  route.send({ type: "expedition", action: "enter" });
  route.fight();
  route.send({ type: "equipRelic", relic: "vial" });
  route.send({ type: "expedition", action: "returnCurrent" });
  route.prepare();
  route.send({ type: "expedition", action: "enter" });
  route.send({ type: "expedition", action: "discern" });
  const before = route.state;
  const round = expeditionRound(before, "guard", "vialStream")!;
  expect(round.outcome).toBe("ongoing");
  expect(round.healing).toBeGreaterThan(0);
  const game = shallowRef(before);
  const act = vi.fn<(intent: Intent) => void>();
  const host = document.body.appendChild(document.createElement("div"));
  const app = createApp({ render: () => h(ExpeditionPanel, { game: game.value, busy: false, onAct: act }) });
  vi.useFakeTimers();
  try {
    app.mount(host);
    const tab = [...document.querySelectorAll("button")].find(b => b.textContent?.includes("功法与御器"));
    tab!.click();
    await nextTick();
    document.querySelector<HTMLButtonElement>('[data-combat-command="vialStream"]')!.click();
    await nextTick();
    expect(act).toHaveBeenCalledOnce();
    expect(document.querySelector(".vial-recovery")).toBeNull();
    const after = dispatch(before, { ...act.mock.calls[0]![0], id: "array-vial" });
    game.value = after;
    expect(after.herbs).toBe(before.herbs - 1);
    await nextTick();
    await vi.advanceTimersByTimeAsync(420);
    expect(document.querySelector(".vial-recovery")).not.toBeNull();
    expect(document.querySelector(".combat-healing")?.textContent).toContain(`+${round.healing}`);
    await vi.advanceTimersByTimeAsync(520);
    game.value = structuredClone(after);
    await nextTick();
    await vi.advanceTimersByTimeAsync(420);
    expect(document.querySelector(".vial-recovery")).toBeNull();
    expect(document.querySelector(".combat-healing")).toBeNull();
  } finally {
    app.unmount();
    host.remove();
    vi.useRealTimers();
  }
});
