// @vitest-environment happy-dom
import { readFileSync } from "node:fs";
import { createApp, nextTick } from "vue";
import { createPinia } from "pinia";
import { expect, it, vi } from "vitest";
import App from "../src/App.vue";
import { migrateSave, validState } from "../src/core";
import { load, save } from "../src/save";
import { goldenCompletionPlayer } from "../tools/golden-completion-checkpoint";

vi.mock("../src/save", () => ({ load: vi.fn(), save: vi.fn() }));

it.each(["win", "death"] as const)("完整 App 在离照 %s 的最后一招后才显示结算", async outcome => {
  const saved = "docs/lizhao-continuation-20261113/normal-save-month2302.json";
  const player = goldenCompletionPlayer(migrateSave(JSON.parse(readFileSync(saved, "utf8"))));
  player.lizhao({ kind: "enter" });
  player.lizhao({ kind: "fight" });
  const state = player.state;
  expect(state.lizhao.duel?.kind).toBe("inner");
  if (outcome === "win") state.lizhao.duel!.enemy = 1;
  else state.lizhao.duel!.hp = 1;
  expect(validState(state)).toBe(true);

  vi.useFakeTimers();
  vi.mocked(load).mockResolvedValue({ state, recovered: false });
  vi.mocked(save).mockClear().mockResolvedValue();
  const host = document.body.appendChild(document.createElement("div"));
  const app = createApp(App).use(createPinia());
  const flush = async () => { for (let i = 0; i < 12; i++) await nextTick();
  await vi.dynamicImportSettled(); };
  app.mount(host);
  try {
    await flush();
    [...host.querySelectorAll("button")].find(button => button.textContent?.includes("继续游戏"))!.click();
    await flush();
    expect(host.querySelector(".lizhao-stage")).not.toBeNull();
    const strike = [...host.querySelectorAll<HTMLButtonElement>(".combat-commands button")]
      .find(button => button.textContent?.includes("破枢反击"))!;
    strike.click();
    await flush();
    expect(vi.mocked(save)).toHaveBeenCalledTimes(1);
    const settled = vi.mocked(save).mock.calls[0]![0];
    expect(settled.status).toBe(outcome === "win" ? "alive" : "dead");
    expect(settled.lizhao.duel).toBeNull();
    expect(settled.lizhao.cleared).toBe(outcome === "win");
    expect(host.querySelector(".battle-settlement, .feedback-layer, .death-scene")).toBeNull();
    await vi.advanceTimersByTimeAsync(180);
    expect(host.querySelector(".lizhao-exchange.strike")).not.toBeNull();
    expect(host.querySelector(".battle-settlement, .feedback-layer, .death-scene")).toBeNull();
    await vi.advanceTimersByTimeAsync(780);
    const report = host.querySelector(outcome === 'win' ? '.battle-settlement' : '.feedback-layer, .death-scene');
    expect(report).not.toBeNull();
    expect(report?.textContent).toContain(outcome === "win" ? "定性辅药" : "耗尽");
    expect(vi.mocked(save)).toHaveBeenCalledTimes(1);
  } finally {
    app.unmount(); host.remove(); vi.clearAllTimers(); vi.useRealTimers();
  }
});
