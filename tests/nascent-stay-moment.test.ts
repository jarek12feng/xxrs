// @vitest-environment happy-dom
import { existsSync } from "node:fs";
import { createApp, h } from "vue";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { WorksPlan } from "../src/nascent-journey/works-state";
import StayEndingMoment from "../src/nascent-journey/StayEndingMoment.vue";

const { cue, quiet } = vi.hoisted(() => ({ cue: vi.fn(), quiet: vi.fn() }));
vi.mock("../src/nascent-journey/ending-audio", () => ({
  useEndingMomentAudio: () => ({ cue, quiet }),
}));

afterEach(() => { cue.mockClear(); quiet.mockClear(); });

describe.each([
  ["lamp", "furrow-water", ".waiting", "最浅的刀痕"],
  ["locks", "sluice-knock", ".waiting", "再等一格"],
  ["beacon", "map-brush", ".closing", "第一笔"],
] as const)("%s 留界现场", (plan: WorksPlan, sound, beat, finalLine) => {
  it("在动作发生时发声，重载只呈现已写下的结尾", () => {
    for (const play of [false, true]) {
      const root = document.createElement("div");
      const app = createApp({ render: () => h(StayEndingMoment, { plan, play }) });
      app.mount(root);
      try {
        expect(root.querySelector('[role="img"]')?.getAttribute("aria-label")).toContain(finalLine);
        expect(root.querySelector(".closing")?.textContent).toContain(finalLine);
        if (plan === "beacon") {
          expect(root.querySelector(".opening")?.textContent).toContain("前辈，天黑了怎么走");
          expect(root.querySelector(".waiting")?.textContent).toContain("守图人熄了主灯");
        }
        for (const image of root.querySelectorAll("img"))
          expect(existsSync("public" + image.getAttribute("src"))).toBe(true);
        const beats = [...root.querySelectorAll(".beat")];
        for (const item of beats.filter(item => !item.matches(beat)))
          item.dispatchEvent(new Event("animationstart"));
        expect(cue).not.toHaveBeenCalled();
        root.querySelector(beat)!.dispatchEvent(new Event("animationstart"));
        if (play) {
          expect(cue.mock.calls).toEqual([[sound]]);
          expect(quiet).toHaveBeenCalledWith(true);
          root.querySelector(".closing")!.dispatchEvent(new Event("animationend"));
          expect(quiet).toHaveBeenLastCalledWith(false);
        } else {
          expect(cue).not.toHaveBeenCalled();
          expect(quiet).not.toHaveBeenCalled();
        }
      } finally { app.unmount(); }
    }
  });
});
