import { afterEach, expect, it, vi } from "vitest";
import { existsSync } from "node:fs";
import { prepareHorizon } from "../src/horizon-cinema/paint";

afterEach(() => vi.unstubAllGlobals());

function studio() {
  const loaded: string[] = [];
  vi.stubGlobal(
    "Image",
    class {
      src = "";
      width = 1600;
      height = 900;
      async decode() {
        expect(existsSync("public" + this.src)).toBe(true);
        loaded.push(this.src);
      }
    },
  );
  vi.stubGlobal(
    "Path2D",
    class {
      lineTo() {}
      closePath() {}
    },
  );
  const draws: unknown[][] = [];
  const gradient = () => ({ addColorStop() {} });
  const c = new Proxy(
    {
      drawImage(image: HTMLImageElement, ...args: number[]) {
        draws.push([image.src, ...args]);
      },
      createRadialGradient: gradient,
      createLinearGradient: gradient,
    },
    { get: (target, key) => Reflect.get(target, key) ?? (() => {}) },
  );
  const canvas = { getContext: () => c } as unknown as HTMLCanvasElement;
  return { loaded, canvas, draws };
}

it.each([
  ["male", false, "heroes"],
  ["female", false, "heroine"],
  ["female", true, "steps"],
] as const)(
  "穿云按路线和角色加载，初帧与海上巨舟可以直接定位 %s %s",
  async (gender, steps, key) => {
    const { loaded, canvas, draws } = studio();
    const paint = await prepareHorizon(canvas, "cloudWall", gender, steps);
    expect(loaded.filter((x) => /\/(heroes|heroine|steps)\./.test(x))).toEqual([
      "/art/horizon-cinema/" + key + ".webp",
    ]);
    paint(0);
    const first = draws.splice(0);
    expect(first[0]).toEqual([
      "/art/horizon-cinema/wall.webp",
      0,
      0,
      1600,
      900,
    ]);
    paint(15);
    expect(draws.some((x) => x[0] === "/art/horizon-cinema/ship.webp")).toBe(
      true,
    );
    draws.length = 0;
    paint(0);
    expect(draws).toEqual(first);
  },
);

it.each(["male", "female"] as const)(
  "劫后分镜在雷光、裂丹、元婴与山河之间切换 %s",
  async (gender) => {
    const { canvas, draws } = studio();
    const paint = await prepareHorizon(canvas, "nascent", gender);
    for (const [t, key] of [
      [0, "lightning-strike-v1"],
      [7, "orb"],
      [10, "soul"],
      [15, "soul"],
      [25, "valley"],
    ] as const) {
      paint(t);
      expect(
        draws.splice(0).some((x) => String(x[0]).endsWith("/" + key + ".webp")),
      ).toBe(true);
    }
  },
);
