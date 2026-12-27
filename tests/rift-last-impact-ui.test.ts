// @vitest-environment happy-dom
import { expect, it, vi } from "vitest";
import { createApp, h, nextTick, shallowRef } from "vue";
import { dispatch, type Intent } from "../src/core";
import RiftScene from "../src/retreat-rift/RiftScene.vue";
import { outerSeaCheckpoint } from "../tools/outer-sea-checkpoint";
import { conclaveCheckpoint } from "../tools/conclave-checkpoint";
import AscendantHall from "../src/ascendant-trial/AscendantHall.vue";

it("墨螈按上合出招追锋，跳过后展示新敌招与双方余力", async () => {
  const game = conclaveCheckpoint();
  const host = document.body.appendChild(document.createElement("div"));
  const app = createApp(AscendantHall, { game, busy: false, act: async () => false, notice: "" });
  vi.useFakeTimers();
  try {
    const hall = app.mount(host) as unknown as { show: () => void };
    hall.show();
    await nextTick();
    const panel = document.querySelector<HTMLDialogElement>("dialog.ascendant-hall")!;
    panel.querySelector<HTMLButtonElement>("button.prime")!.click();
    await nextTick();
    expect(panel.querySelector(".beast-intent")?.textContent).toContain("衔玉泼墨");
    expect(panel.textContent).toContain("耗灵");
    const strike = [...panel.querySelectorAll("button")].find(b => b.textContent.includes("破绽反击"))!;
    strike.click();
    await nextTick();
    expect(panel.querySelector('.rival-cast[data-school="wild"]')?.textContent).toContain("衔玉泼墨");
    expect(panel.querySelector(".beast-intent")?.textContent).toContain("体力 5/5");
    panel.querySelector<HTMLButtonElement>("[data-combat-skip]")!.click();
    await nextTick();
    expect(panel.querySelector(".rival-cast")).toBeNull();
    expect(panel.querySelector(".beast-intent")?.textContent).toContain("墨影追锋");
    expect(panel.querySelector(".beast-intent")?.textContent).toContain("体力 4/5");
    expect(panel.querySelector(".beast-intent")?.textContent).toContain("灵力 6/6");
  } finally {
    app.unmount();
    host.remove();
    vi.clearAllTimers();
    vi.useRealTimers();
  }
});

it("沉海阵枢击溃主角时保留第三重，伤害和潮痕播完再显示败退", async () => {
  const start = outerSeaCheckpoint("blade");
  const game = shallowRef({ ...start, seed: 1, herbs: 8 });
  let serial = 0;
  const act = async (intent: Intent) => {
    const before = game.value;
    game.value = dispatch(before, { ...intent, id: "last-impact-" + serial++ });
    await nextTick();
    return game.value !== before;
  };
  const path = ["discern", "guard", "strike", "undertow", "discern", "guard", "discern", "deeper"] as const;
  for (const [index, step] of path.entries())
    expect(await act({ type: "rift", action: { step, index } }), step).toBe(true);
  const host = document.body.appendChild(document.createElement("div"));
  const app = createApp({ render: () => h(RiftScene, { game: game.value, act, busy: false, notice: "" }) });
  vi.useFakeTimers();
  try {
    app.mount(host);
    await nextTick();
    const panel = document.querySelector<HTMLDialogElement>("dialog.rift-scene")!;
    expect(panel.textContent).toContain("沉海阵枢");
    expect(panel.querySelector(".beast-intent")).toBeNull();
    const strike = [...panel.querySelectorAll("button")].find(b => b.textContent.includes("破绽反击"))!;
    strike.click();
    await vi.advanceTimersByTimeAsync(0);
    expect(game.value.rift?.phase).toBe("lost");
    expect(panel.querySelector('.combat-field[data-phase="ready"]')).toBeNull();
    await vi.advanceTimersByTimeAsync(540);
    expect(panel.querySelector('.terrain-response[data-surface="tide"]')).not.toBeNull();
    expect(panel.querySelector(".combat-player .combat-loss")).not.toBeNull();
    await vi.advanceTimersByTimeAsync(1500);
    expect(panel.querySelector(".terrain-response")).toBeNull();
    expect(panel.textContent).toContain("灵息溃散");
  } finally {
    app.unmount();
    host.remove();
    vi.clearAllTimers();
    vi.useRealTimers();
  }
});
