import { existsSync } from "node:fs";
import { afterEach, expect, it, vi } from "vitest";
import { prepareGate } from "../src/gate-cinema/paint";

afterEach(() => vi.unstubAllGlobals());

function studio() {
  const loaded: string[] = [];
  vi.stubGlobal(
    "Image",
    class {
      src = "";
      async decode() {
        expect(existsSync("public" + this.src)).toBe(true);
        loaded.push(this.src);
      }
    },
  );
  const draws: { name: string; coords: number[] }[] = [];
  const gradients = () => ({ addColorStop() {} });
  const c = new Proxy(
    {
      globalAlpha: 1,
      drawImage(image: HTMLImageElement, ...coords: number[]) {
        draws.push({ name: image.src.split("/").pop()!, coords });
      },
      createRadialGradient: gradients,
      createLinearGradient: gradients,
    },
    { get: (obj, key) => Reflect.get(obj, key) ?? (() => {}) },
  );
  const canvas = { getContext: () => c } as unknown as HTMLCanvasElement;
  return {
    canvas,
    loaded,
    frame: (paint: (seconds: number) => void, t: number) => {
      paint(t);
      const images = draws.splice(0);
      expect(images.every((d) => d.coords.every(Number.isFinite))).toBe(true);
      return images;
    },
  };
}

it.each(["male", "female"] as const)(
  "天门定格与三个结局首帧连贯 %s",
  async (gender) => {
    const { canvas, frame, loaded } = studio();
    const gate = await prepareGate(canvas, "gate", gender);
    expect(frame(gate, 0).some((d) => d.name === "boat.webp")).toBe(true);
    const last = frame(gate, 20);
    expect(last.some((d) => d.name === gender + ".webp")).toBe(true);
    for (const kind of ["stay", "teach", "ascend"] as const) {
      const ending = await prepareGate(canvas, kind, gender);
      expect(frame(ending, 0)).toEqual(last);
    }
    expect(
      loaded.some((s) =>
        s.endsWith(gender === "male" ? "/female.webp" : "/male.webp"),
      ),
    ).toBe(false);
  },
);

it("留界沿山路交替迈步，远处人物缩小，不载入传法与飞升素材", async () => {
  const { canvas, frame, loaded } = studio();
  const stay = await prepareGate(canvas, "stay", "male");
  const poses = Array.from(
    { length: 36 },
    (_, i) =>
      frame(stay, 16 + i / 4).find((d) => d.name === "male.webp")!.coords,
  );
  expect(new Set(poses.map((p) => p[0])).size).toBeGreaterThanOrEqual(2);
  expect(poses.at(-1)![7]).toBeLessThan(poses[0][7]);
  expect(frame(stay, 25).some((d) => d.name === "path.webp")).toBe(true);
  expect(loaded.some((s) => /handoff|prints/.test(s))).toBe(false);
});

it("传法在灯下绘图，交接书卷的两手各自进出，回看不依赖前帧", async () => {
  const { canvas, frame, loaded } = studio();
  const teach = await prepareGate(canvas, "teach", "female");
  const hands = (t: number) =>
    frame(teach, t).filter((d) => d.name === "handoff.webp");
  const shared = hands(21.7);
  expect(shared).toHaveLength(3);
  expect(frame(teach, 14).map((d) => d.name)).toEqual(
    expect.arrayContaining(["ink.webp", "chart.webp"]),
  );
  expect(hands(27)).toHaveLength(2);
  expect(hands(21.7)).toEqual(shared);
  expect(loaded.some((s) => /path|prints/.test(s))).toBe(false);
});

it("飞升回望药舟，过门后石阶只余泥印", async () => {
  const { canvas, frame, loaded } = studio();
  const ascend = await prepareGate(canvas, "ascend", "female");
  expect(frame(ascend, 11).some((d) => d.name === "boat.webp")).toBe(true);
  expect(frame(ascend, 17).some((d) => d.name === "female.webp")).toBe(true);
  const end = frame(ascend, 30).map((d) => d.name);
  expect(end).toContain("prints.webp");
  expect(end).not.toContain("female.webp");
  expect(loaded.some((s) => /path|handoff/.test(s))).toBe(false);
});
