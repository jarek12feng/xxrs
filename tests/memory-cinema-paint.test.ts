import { existsSync } from "node:fs";
import { afterEach, expect, it, vi } from "vitest";
import { prepareMemory } from "../src/memory-cinema/paint";

afterEach(() => vi.unstubAllGlobals());

it.each([
  ["return", "male", undefined, "pear-orchard", "rings", "spray"],
  ["farewell", "male", undefined, "shentinglan-travel", "cord", "su"],
  ["farewell", "male", "map", "ridge-ford", "cord", "su"],
  ["farewell", "female", undefined, "yinzhaochuan-travel", "register", "yin"],
  ["farewell", "female", "dike", "tide-dike-council", "cord", "su-tide"],
] as const)("%s %s %s selects matching layers and supports seeking", async (kind, gender, variant, start, detail, back) => {
  const assets: string[] = [], calls: unknown[][] = [];
  let depth = 0;
  vi.stubGlobal("Image", class {
    src = "";
    async decode() {
      expect(existsSync("public" + this.src)).toBe(true);
      assets.push(this.src);
    }
  });
  function canvas() {
    const context = new Proxy({
      canvas: { src: "surface" },
      save: () => depth++, restore: () => depth--,
      createRadialGradient: () => ({ addColorStop() {} }),
      drawImage(image: HTMLImageElement, ...coords: number[]) {
        calls.push([image.src, ...coords]);
      },
    }, { get: (target, name) => Reflect.get(target, name) ?? (() => {}) });
    return { getContext: () => context } as unknown as HTMLCanvasElement;
  }
  vi.stubGlobal("document", { createElement: canvas });
  const paint = await prepareMemory(canvas(), kind, gender, variant);
  expect(assets.some(url => url.endsWith("/" + start + ".webp"))).toBe(true);
  expect(assets).not.toContain("/art/memory-cinema/" + (detail === "cord" ? "register" : "cord") + ".webp");
  function frame(time: number) {
    calls.length = 0;
    paint(time);
    expect(depth).toBe(0);
    expect(calls.every(([, ...coords]) => coords.every(Number.isFinite))).toBe(true);
    return calls.slice();
  }
  expect(frame(0).length).toBeGreaterThan(1);
  expect(frame(4).map(call => call[0])).toContain("/art/memory-cinema/" + detail + ".webp");
  const late = frame(6.7);
  const image = "/art/memory-cinema/" + back + ".webp";
  expect(late.map(call => call[0])).toContain(image);
  expect(frame(9).some(call => call[0] === image)).toBe(kind === "return" || variant === "map");
  if (variant === "map") expect(assets).not.toContain("/art/foundation-journey/reunion-courtyard.webp");
  for (const t of [2.55, 5.1, 6.2, 7.4, 0]) frame(t);
  expect(frame(6.7)).toEqual(late);
});
