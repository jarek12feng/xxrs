// @vitest-environment happy-dom
import { createPinia } from "pinia";
import { createApp, nextTick } from "vue";
import { expect, it, vi } from "vitest";
import App from "../src/App.vue";
import { createGame, dispatch, validState } from "../src/core";
import { duelIntent, stances } from "../src/social";
import { load, save } from "../src/save";
import { foundationStep } from "../tools/foundation-playthrough";

vi.mock("../src/save", () => ({ load: vi.fn(), save: vi.fn() }));
vi.mock("../src/scene2d/renderer", () => ({
  mountStage: () => ({ destroy() {}, stop() {}, sync() {} }),
}));

it.each([
  { source: "山道头旗", pause: false },
  { source: "山道头旗", pause: true },
  { source: "洞府杂务", pause: false },
])(
  "从$source登台，连战巩砚、裴逐风后按 Esc 回到入口（战中暂离 $pause）",
  async ({ source, pause }) => {
    vi.useFakeTimers();
    let state = createGame("山道回擂", "wood", 42, "insightful", "female");
    for (let i = 0; i < 200 && state.qi < 120; i++)
      state = dispatch(state, {
        ...foundationStep(state),
        id: "before-board-" + i,
      });
    expect(validState(state)).toBe(true);
    vi.mocked(load).mockResolvedValue({ state, recovered: false });
    vi.mocked(save).mockClear().mockResolvedValue();
    const app = createApp(App).use(createPinia());
    const host = document.body.appendChild(document.createElement("div"));
    const flush = async () => {
      for (let i = 0; i < 12; i++) await nextTick();
    };
    const click = async (label: string) => {
      const button = [...document.querySelectorAll("button")].find(
        (b) =>
          b.textContent?.trim().startsWith(label) ||
          b.getAttribute("aria-label") === label,
      );
      expect(button?.disabled, label).toBe(false);
      button!.click();
      await flush();
    };
    const escape = async () => {
      document.dispatchEvent(
        new KeyboardEvent("keydown", {
          key: "Escape",
          bubbles: true,
          cancelable: true,
        }),
      );
      await flush();
    };
    const last = () => vi.mocked(save).mock.calls.at(-1)![0];
    try {
      app.mount(host);
      await flush();
      await click("继续游戏");
      if (source === "山道头旗") {
        await click("炼气历练");
        document
          .querySelector<HTMLButtonElement>('[data-hotspot="headFlag"]')!
          .click();
        await flush();
      } else {
        await click("洞府修行");
        await click("案几");
        await click("听松擂台");
      }
      await click("接下争旗之约");
      for (const wins of [1, 2]) {
        if (wins === 2) await click("观摩招式");
        await click("登台挑战");
        if (wins === 1 && pause) {
          await escape();
          expect(document.querySelector('[data-panel="arena"]')).toBeNull();
          await click("返回听松擂台");
          expect(document.querySelector(".duel-board")).not.toBeNull();
        }
        for (let i = 0; i < 6 && last().social.arena.duel; i++) {
          await click(stances[duelIntent(last())!]);
          await vi.advanceTimersByTimeAsync(1200);
        }
        expect(last().social.arena.wins).toBe(wins);
        await click("回到试剑榜");
      }
      const saves = vi.mocked(save).mock.calls.length;
      await escape();
      expect(document.querySelector('[data-panel="arena"]')).toBeNull();
      if (source === "山道头旗")
        expect(
          document.querySelector(".story-scenes")?.getAttribute("data-chapter"),
        ).toBe("qi");
      else expect(document.querySelector(".cultivation-room")).not.toBeNull();
      expect(save).toHaveBeenCalledTimes(saves);
    } finally {
      app.unmount();
      host.remove();
      vi.useRealTimers();
    }
  },
);
