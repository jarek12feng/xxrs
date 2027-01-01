// @vitest-environment happy-dom
import { createApp, nextTick, type App } from "vue";
import { afterEach, expect, it, vi } from "vitest";
import type { State } from "../src/world";
import FerryPractice from "../src/second-volume/FerryPractice.vue";

let app: App;
function mount(...actions: string[]) {
  const taken: string[] = [];
  app = createApp(FerryPractice, {
    game: { seed: 3, qiJourney: { volume: { step: 7 } }, high: {homeward:{path:[
      actions[0] === "staffTurn-strike" ? "staffTurn-guard:spar" :
        actions.length === 1 && actions[0] === "staffParry" ? "staffSweep:miss" : "staffWave:catch",
    ]}} } as State,
    actions: actions.map(id => ({id: "road-" + id, text: id, hint: "", blocked: ""})),
    locked: false,
    onTake: (id: string) => taken.push(id),
  });
  const host = document.createElement("div");
  document.body.append(host);
  app.mount(host);
  const key = (key: string, type = "keydown") => host.querySelector("section")!.dispatchEvent(
    new KeyboardEvent(type, {key, code: key === "f" ? "KeyF" : "Digit" + key, bubbles: true}),
  );
  return { taken, key, host };
}
afterEach(() => {
  app?.unmount();
  document.body.innerHTML = "";
  vi.unstubAllGlobals();
});

it("循水珠接篙，数字不再代替辨招。再看一遍不推进。", async () => {
  const { taken, key, host } = mount("staffParry", "staffSweep");
  key("1");
  key("3");
  await nextTick();
  expect(host.querySelector(".oar.head .bead")).not.toBeNull();
  host.querySelectorAll<HTMLButtonElement>(".moves button")[1].click();
  expect(taken).toEqual([]);
  host.querySelector<HTMLButtonElement>(".reach.head")!.click();
  expect(taken).toEqual(["road-staffParry"]);
});

it("重试时点错仍可从篙头接回来，不重复写入失手", () => {
  const { taken, host } = mount("staffParry");
  host.querySelector<HTMLButtonElement>(".reach.tail")!.click();
  expect(taken).toEqual([]);
  host.querySelector<HTMLButtonElement>(".moves button")!.click();
  expect(taken).toEqual(["road-staffParry"]);
});

it("江面守势交锋，键盘可转到自动和让剑", async () => {
  const { taken, key, host } = mount("staffTurn-strike", "staffAuto", "staffYield");
  await nextTick();
  expect(host.querySelector(".spar.guard .boy")).not.toBeNull();
  key("ArrowRight");
  expect(document.activeElement?.textContent).toContain("staffAuto");
  key("ArrowRight");
  (document.activeElement as HTMLButtonElement).click();
  expect(taken).toEqual(["road-staffYield"]);
});

it("斟茶松手即停，续满只结算一次", async () => {
  let callback: FrameRequestCallback | undefined;
  vi.stubGlobal("requestAnimationFrame", (fn: FrameRequestCallback) => { callback = fn; return 1; });
  vi.stubGlobal("cancelAnimationFrame", () => { callback = undefined; });
  const { taken, key, host } = mount("staffTea", "staffHalfTea");
  await nextTick();
  key("f");
  for (let i = 1; i <= 16; i++) callback?.(i * 50);
  key("f", "keyup");
  await nextTick();
  expect(callback).toBeUndefined();
  expect(host.querySelector("progress")?.value).toBeCloseTo(.5);
  expect(host.querySelector(".half")).not.toBeNull();
  expect(taken).toEqual([]);
  key("f");
  for (let i = 100; i < 121; i++) callback?.(i * 50);
  expect(taken).toEqual(["road-staffTea"]);
  expect(callback).toBeUndefined();
});

it.each([".half", ".offer"])("松手后点按钮或杯子递出半盏 %s", async selector => {
  let callback: FrameRequestCallback | undefined;
  vi.stubGlobal("requestAnimationFrame", (fn: FrameRequestCallback) => { callback = fn; return 1; });
  vi.stubGlobal("cancelAnimationFrame", () => { callback = undefined; });
  const { taken, key, host } = mount("staffTea", "staffHalfTea");
  await nextTick();
  key("f");
  for (let i = 1; i <= 16; i++) callback?.(i * 50);
  key("f", "keyup");
  await nextTick();
  host.querySelector<HTMLButtonElement>(selector)!.click();
  expect(taken).toEqual(["road-staffHalfTea"]);
  expect(callback).toBeUndefined();
});
