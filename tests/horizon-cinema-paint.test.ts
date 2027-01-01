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
  ["male", true, "steps"],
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
    expect(draws.some(([src]) => src === "/art/hero-life/golden-flight.webp")).toBe(
      gender === "male" && !steps,
    );
    if (steps || gender !== "male")
      expect(loaded).not.toContain("/art/hero-life/golden-flight.webp");
    expect(draws.some((x) => x[0] === "/art/horizon-cinema/ship.webp")).toBe(
      true,
    );
    draws.length = 0;
    paint(0);
    expect(draws).toEqual(first);
  },
);

it.each([true, false])("穿云后先留出整片海天，末段才入帆，石阶=%s", async steps => {
  const { canvas, draws } = studio();
  const paint = await prepareHorizon(canvas, "cloudWall", "male", steps);
  const take = (at: number) => {
    paint(at);
    return draws.splice(0);
  };
  const sea = "/art/horizon-cinema/archipelago.webp";
  const ship = "/art/horizon-cinema/ship.webp";
  expect(take(8.4).some(([src]) => src === sea)).toBe(false);
  const reveal = take(9.3), wide = take(11.5);
  expect(reveal.find(([src]) => src === sea)![3]).toBeGreaterThan(
    Number(wide.find(([src]) => src === sea)![3]) * 1.5,
  );
  for (const [src] of [...reveal, ...wide])
    expect(src).not.toMatch(/ship|heroes|steps|golden-flight/);
  const sail = take(13.6);
  expect(sail.some(([src]) => src === ship)).toBe(true);
  expect(sail.some(([src]) => src === "/art/hero-life/golden-flight.webp")).toBe(!steps);
  expect(take(9.3)).toEqual(reveal);
});

it.each(["male", "female"] as const)(
  "劫后分镜在雷光、裂丹、元婴与山河之间切换 %s",
  async (gender) => {
    const { canvas, draws } = studio();
    const paint = await prepareHorizon(canvas, "nascent", gender);
    const after = "/art/hero-life/nascent-flight.webp";
    paint(25);
    expect(draws.splice(0).some(([src]) => src === after)).toBe(gender === "male");
    paint(0);
    expect(draws.some(([src]) => src === after)).toBe(false);
    expect(draws.splice(0).some(([src]) => src === "/art/hero-life/golden-meditate.webp")).toBe(
      gender === "male",
    );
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
