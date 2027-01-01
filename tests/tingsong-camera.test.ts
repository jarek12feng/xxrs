// @vitest-environment happy-dom
import { createApp, h, nextTick } from "vue";
import { expect, it, vi } from "vitest";
import TingsongGate from "../src/initiation/TingsongGate.vue";
import { ascentDuration, gateCamera } from "../src/initiation/gate-camera";
import { provideTravelAudio } from "../src/wayfaring/travel-audio";

it("先见石阶，匾下停留，山门让出远景时乐声渐满", () => {
  const start = gateCamera(0), sign = gateCamera(4900), end = gateCamera(ascentDuration);
  const halfHeight = (z: number) => (1 - z / 1000) * 9 / 32;
  expect(start.y - halfHeight(start.z)).toBeGreaterThan(.50);
  expect(sign.y - halfHeight(sign.z)).toBeLessThan(.08);
  expect(sign.y + halfHeight(sign.z)).toBeGreaterThan(.16);
  expect(gateCamera(5300).y).toBeCloseTo(sign.y);
  expect(sign.light).toBe(0);
  expect(end.y - halfHeight(end.z)).toBeGreaterThan(.21);
  expect(end.y + halfHeight(end.z)).toBeLessThan(.5);
  expect(end.light).toBe(1);
  expect(start.music).toBeLessThan(sign.music);
  expect(sign.music).toBeLessThan(gateCamera(9600).music);
  expect(gateCamera(9600).music).toBe(1);
  expect(end.music).toBeCloseTo(0);
});

it("等两层画就绪才抬头，见桥听陆迟说话，看过云桥再循药香入庐", async () => {
  const host = document.createElement("div");
  let track!: ReturnType<typeof provideTravelAudio>;
  let frame: FrameRequestCallback | undefined;
  const enter = vi.fn();
  vi.stubGlobal("requestAnimationFrame", (cb: FrameRequestCallback) => { frame = cb; return 1; });
  vi.stubGlobal("cancelAnimationFrame", () => { frame = undefined; });
  const app = createApp({ setup() {
    track = provideTravelAudio(vi.fn(), vi.fn(), () => ({ music: "mystery", ambient: null }), vi.fn());
    return () => h(TingsongGate, { onEnter: enter });
  } });
  app.mount(host);
  try {
    const load = (selector: string) => {
      const img = host.querySelector(selector)!;
      Object.defineProperty(img, "naturalWidth", { value: 1200 });
      img.dispatchEvent(new Event("load"));
    };
    load(".gate-peaks");
    expect(frame).toBeUndefined();
    load(".gate-front");
    expect(frame).toBeDefined();
    const now = performance.now();
    frame!(now + 4800);
    expect(track.value?.scoreLevel?.()).toBeCloseTo(.55);
    expect(host.textContent).toContain("跳过演出");
    expect(host.textContent).toContain("在家晒药");
    frame!(now + 7100);
    await nextTick();
    expect(host.textContent).toContain("云里那座桥");
    expect(enter).not.toHaveBeenCalled();
    frame!(now + 10800);
    await nextTick();
    expect(host.textContent).toContain("药庐");
    expect(enter).not.toHaveBeenCalled();
    frame!(now + ascentDuration - 550);
    await nextTick();
    const opacity = Number(host.querySelector<HTMLElement>(".tingsong-gate")!.style.opacity);
    expect(opacity).toBeGreaterThan(0);
    expect(opacity).toBeLessThan(1);
    expect(track.value?.scoreLevel?.()).toBeLessThan(.2);
    expect(enter).not.toHaveBeenCalled();
    frame!(now + ascentDuration + 100);
    await nextTick();
    expect(host.querySelector(".distant")).toBeTruthy();
    expect(track.value?.scoreLevel?.()).toBeCloseTo(0);
    expect(enter).toHaveBeenCalledOnce();
  } finally {
    app.unmount();
    vi.unstubAllGlobals();
  }
  expect(track.value).toBeUndefined();
});
