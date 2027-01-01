// @vitest-environment happy-dom
import { afterEach, expect, it, vi } from "vitest";
import { createApp, h } from "vue";
import ArrivalInscription from "../src/initiation/ArrivalInscription.vue";
import { enteredVolume, prologues } from "../src/initiation/volume-prologue";
import type { State } from "../src/world";

afterEach(() => { vi.useRealTimers(); vi.restoreAllMocks(); });

function at(first: string, second?: string, high?: string) {
  return {
    life: 1, status: "alive", social: { gender: "male" },
    qiJourney: { volume: { scene: first } },
    second: second && { scene: second }, high: high && { scene: high },
  } as unknown as State;
}

it.each([
  ["foundation", "第二卷", at("land"), at("done", "peak")],
  ["golden", "第三卷", at("done", "river"), at("done", "end", "return")],
  ["emergence", "第四卷", at("done", "end", "afterbolt"), at("done", "end", "emerge")],
  ["heaven", "第五卷", at("done", "end", "summit"), at("done", "end", "late")],
] as const)("%s 只在过卷时落款，入场音只奏一次，收卷不发命令", async (volume, number, before, after) => {
  expect(enteredVolume(before, after)).toBe(volume);
  expect(enteredVolume(after, after)).toBeUndefined();
  vi.useFakeTimers();
  const onAccent = vi.fn(), onFinish = vi.fn(), onCovered = vi.fn();
  const host = document.createElement("div");
  const app = createApp({ render: () => h(ArrivalInscription, {
    riverAhead: true, male: true, audible: true, volume, onAccent, onFinish,
    onCovered, fromFilm: volume === "emergence",
  }) });
  try {
    app.mount(host);
    expect(host.querySelector(".place")!.textContent).toContain(number);
    expect(host.querySelector(".turn")!.textContent).toContain(prologues[volume].enter);
    expect(host.querySelectorAll(".lines > span")).toHaveLength(3);
    await vi.advanceTimersByTimeAsync(500);
    expect(onCovered).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(150);
    expect(onCovered).toHaveBeenCalledTimes(volume === "emergence" ? 0 : 1);
    expect(host.querySelector(".arrival-verse")!.classList.contains("linked")).toBe(volume === "emergence");
    await vi.advanceTimersByTimeAsync(6050);
    expect(onAccent).toHaveBeenCalledExactlyOnceWith(prologues[volume]);
    expect(onFinish).toHaveBeenCalledOnce();
  } finally { app.unmount(); }
});

it("不在回访、改道、换人或未结算的闸前战重播", () => {
  expect(enteredVolume(at("land", "peak"), at("done", "peak"))).toBeUndefined();
  expect(enteredVolume(at("done", "end", "half"), at("done", "end", "late"))).toBeUndefined();
  expect(enteredVolume(at("done", "end", "summit"), at("done", "end", "summit"))).toBeUndefined();
  expect(enteredVolume(at("land"), { ...at("done", "peak"), life: 2 })).toBeUndefined();
});
