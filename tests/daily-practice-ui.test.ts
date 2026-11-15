// @vitest-environment happy-dom
import { createApp, h, nextTick, ref } from "vue";
import { afterEach, expect, it, vi } from "vitest";
import PracticeStage from "../src/PracticeStage.vue";
import type { Activity } from "../src/core";

afterEach(() => { vi.useRealTimers(); vi.restoreAllMocks(); });
it.each(["cultivate", "meditate", "study", "work", "gather", "train", "rest"] as Activity[])("%s 有实际推进的三段动作并保留结算反馈", async activity => {
  vi.useFakeTimers();
  const host = document.body.appendChild(document.createElement("div"));
  const app = createApp(PracticeStage, { activity, playing: true, result: "伤势 2 → 1" });
  app.mount(host); await nextTick();
  try {
    const first = host.querySelector(".practice-beat")?.textContent;
    expect(first).toBeTruthy();
    await vi.advanceTimersByTimeAsync(1300);
    const middle = host.querySelector(".practice-beat")?.textContent;
    expect(middle).toBeTruthy(); expect(middle).not.toBe(first);
    await vi.advanceTimersByTimeAsync(1300);
    expect(host.querySelector(".practice-beat")?.textContent).not.toBe(middle);
    expect(host.querySelector(".practice-result")?.textContent).toContain("伤势 2 → 1");
    await vi.advanceTimersByTimeAsync(1300);
    expect(host.querySelector(".practice-stage")?.getAttribute("data-beat")).toBe("2");
  } finally { app.unmount(); host.remove(); }
});

it("自动养伤持续演出，暂停时停止循环", async () => {
  vi.useFakeTimers();
  const playing = ref(true), continuous = ref(true);
  const host = document.body.appendChild(document.createElement("div"));
  const app = createApp({ render: () => h(PracticeStage, { activity: "rest", playing: playing.value, continuous: continuous.value }) });
  app.mount(host); await nextTick();
  try {
    await vi.advanceTimersByTimeAsync(3900);
    expect(host.querySelector(".practice-stage")?.getAttribute("data-beat")).toBe("0");
    playing.value = false; continuous.value = false; await nextTick();
    await vi.advanceTimersByTimeAsync(4000);
    expect(host.querySelector(".practice-stage")?.getAttribute("data-playing")).toBe("false");
    expect(host.querySelector(".practice-stage")?.getAttribute("data-beat")).toBe("2");
  } finally { app.unmount(); host.remove(); }
});

it("减少动态效果直接显示养伤收势，不创建循环动作", async () => {
  vi.useFakeTimers();
  vi.spyOn(window, "matchMedia").mockReturnValue({ matches: true, addEventListener() {}, removeEventListener() {} } as unknown as MediaQueryList);
  const host = document.body.appendChild(document.createElement("div"));
  const app = createApp(PracticeStage, { activity: "rest", playing: true, continuous: true });
  app.mount(host); await nextTick();
  try {
    expect(host.querySelector(".practice-stage")?.getAttribute("data-beat")).toBe("2");
    await vi.advanceTimersByTimeAsync(5000);
    expect(host.querySelector(".practice-stage")?.getAttribute("data-beat")).toBe("2");
  } finally { app.unmount(); host.remove(); }
});
