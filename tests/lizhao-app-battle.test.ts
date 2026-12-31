// @vitest-environment happy-dom
import { createApp, nextTick } from "vue";
import { createPinia } from "pinia";
import { expect, it, vi } from "vitest";
import App from "../src/App.vue";
import { dispatch, validState, type State } from "../src/core";
import { load, save } from "../src/save";
import { play } from "../docs/verification/first-volume-1228/play";

vi.mock("../src/save", () => ({ load: vi.fn(), save: vi.fn() }));
vi.mock("../src/scene2d/renderer", () => ({
  mountStage: () => ({ destroy() {}, stop() {}, sync() {} }),
}));

function shrine(outcome: "win" | "loss") {
  let state!: State;
  play("blade", 7553, "fair", undefined, before => {
    if (before.adventure.rescue?.turn === (outcome === "win" ? 2 : 0))
      state = structuredClone(before);
  });
  // The opening encounter is forgiving. Isolate the loss boundary at one HP.
  if (outcome === "loss") state.adventure.rescue!.hp = 1;
  expect(validState(state)).toBe(true);
  return state;
}

it.each(["win", "loss"] as const)("第一卷山祠 %s 只存一次，最后一招演完才结算", async outcome => {
  const state = shrine(outcome);
  const expected = dispatch(state, { type: "adventure", action: "strike", id: "last" });
  vi.useFakeTimers();
  vi.mocked(load).mockResolvedValue({ state, recovered: false });
  vi.mocked(save).mockClear().mockResolvedValue();
  const host = document.body.appendChild(document.createElement("div"));
  const app = createApp(App).use(createPinia());
  const flush = async () => {
    for (let i = 0; i < 12; i++) await nextTick();
    await vi.dynamicImportSettled();
  };
  app.mount(host);
  try {
    await flush();
    [...host.querySelectorAll("button")].find(button => button.textContent?.includes("继续游戏"))!.click();
    await flush();
    const stage = ".rescue-combat";
    expect(host.querySelector(stage)).not.toBeNull();
    const strike = host.querySelector<HTMLButtonElement>(stage + ' [data-combat-command="strike"]')!;
    expect(strike.disabled).toBe(false);
    strike.click();
    await flush();
    expect(save).toHaveBeenCalledTimes(1);
    const settled = vi.mocked(save).mock.calls[0]![0];
    expect(validState(settled)).toBe(true);
    expect(settled.adventure).toEqual(expected.adventure);
    expect(settled.adventure.rescue).toBeNull();
    expect(settled.adventure.step).toBe(outcome === "win" ? "home" : "shrine");
    const report = () => host.querySelector(".battle-settlement, .feedback-layer, .death-scene");
    expect(report()).toBeNull();
    await vi.advanceTimersByTimeAsync(180);
    expect(host.querySelector(stage + ' .combat-field:not([data-phase="ready"])')).not.toBeNull();
    expect(report()).toBeNull();
    await vi.advanceTimersByTimeAsync(1800);
    expect(host.querySelector(stage + " .battle-settlement")?.textContent)
      .toContain(outcome === "win" ? "照看药工" : "回到祠门");
    expect(save).toHaveBeenCalledTimes(1);
  } finally {
    app.unmount();
    host.remove();
    vi.clearAllTimers();
    vi.useRealTimers();
  }
});
