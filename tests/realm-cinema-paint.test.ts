import { existsSync } from "node:fs";
import { afterEach, describe, expect, it, vi } from "vitest";
import { prepareRealm } from "../src/realm-cinema/paint";

// A recording context checks arbitrary seeks independently of RAF or a Vue mount.
function recorder() {
  const calls: unknown[][] = [];
  let depth = 0;
  const context = {
    canvas: {},
    save() { depth++; },
    restore() { depth--; },
    createRadialGradient: () => ({ addColorStop() {} }),
    createLinearGradient: () => ({ addColorStop() {} }),
  };
  const c = new Proxy(context, {
    get(target, name) {
      return Reflect.get(target, name) ?? ((...args: unknown[]) => {
        calls.push([name, ...args]);
      });
    },
  });
  const canvas = { getContext: () => c } as unknown as HTMLCanvasElement;
  return { canvas, calls, depth: () => depth };
}

afterEach(() => vi.unstubAllGlobals());

describe("realm cutscene rendering", () => {
  it.each([
    ["foundation", "male", "hero-life/qi-meditate", "chamber", "ridge", 10.7, 18],
    ["golden", "female", "characters/hero-female-meditate", "wick", "wall", 11.2, 20],
    ["golden", "male", "hero-life/foundation-meditate", "wick", "wall", 8.2, 20],
    ["foundation", "female", "characters/hero-female-meditate", "chamber", "ridge", 2.3, 18],
  ] as const)("renders %s for %s", async (kind, gender, role, start, end, focus, duration) => {
    const loaded: string[] = [];
    vi.stubGlobal("Image", class {
      src = "";
      width = 1024;
      height = 1536;
      async decode() {
        expect(existsSync("public" + this.src)).toBe(true);
        loaded.push(this.src);
      }
    });
    vi.stubGlobal("document", { createElement: () => recorder().canvas });
    const { calls, canvas, depth } = recorder();
    const draw = await prepareRealm(canvas, kind, gender);
    expect(loaded).toContain("/art/" + role + ".webp");
    expect(loaded).not.toContain("/art/realm-cinema/" + (kind === "golden" ? "jade" : "sun") + ".webp");
    function at(t: number) {
      draw(t);
      expect(depth()).toBe(0);
      return calls.splice(0);
    }
    const head = at(0);
    expect(head).toContainEqual(["drawImage", expect.objectContaining({ src: "/art/realm-cinema/" + start + ".webp" }), 0, 0, 1600, 900]);
    const sample = at(focus);
    if (gender === "female") {
      expect(loaded.some(src => src.startsWith("/art/hero-life/"))).toBe(false);
    } else if (kind === "golden") {
      expect(at(18)).toContainEqual([
        "drawImage", expect.objectContaining({ src: "/art/hero-life/golden-flight.webp" }),
        expect.any(Number), expect.any(Number), expect.any(Number), expect.any(Number),
      ]);
    }
    if (kind === "foundation") {
      for (const t of [3.75, 7.45, 12.4]) {
        const transition = at(t);
        for (const layer of ["ridge", "chamber"]) {
          expect(transition).toContainEqual(["drawImage", expect.objectContaining({
            src: "/art/realm-cinema/" + layer + ".webp",
          }), 0, 0, 1600, 900]);
        }
        at(17);
        expect(at(t)).toEqual(transition);
      }
    }
    for (let t = 0; t <= duration; t += .4) {
      const values = at(t).flat().filter(v => typeof v === "number");
      expect(values.every(Number.isFinite)).toBe(true);
    }
    expect(at(duration)).toContainEqual(["drawImage", expect.objectContaining({ src: "/art/realm-cinema/" + end + ".webp" }), 0, 0, 1600, 900]);
    expect(at(focus)).toEqual(sample);
  });

  it.each(["youth", "qi"])("筑基前沿用%s，莲台凝实时才换上筑基衣冠，倒放仍落在同一座面", async (outfit) => {
    const before = "/art/hero-life/" + outfit + "-meditate.webp";
    vi.stubGlobal("Image", class { src = ""; async decode() {} });
    vi.stubGlobal("document", { createElement: () => recorder().canvas });
    const { calls, canvas } = recorder();
    const draw = await prepareRealm(canvas, "foundation", "male", before);
    function costume(t: number) {
      draw(t);
      const [, image, , y, w, h] = calls.splice(0).find(([, img]) =>
        (img as HTMLImageElement)?.src?.endsWith("-meditate.webp"))! as
        [string, HTMLImageElement, number, number, number, number];
      expect(h / w).toBeCloseTo(512 / 384);
      return { src: image.src, seat: y + h * 506 / 512 };
    }
    const early = costume(0);
    expect(early.src).toBe(before);
    const peak = costume(10.7);
    expect(peak.src).toBe("/art/hero-life/foundation-meditate.webp");
    const charging = costume(10.699);
    expect(charging.src).toBe(before);
    expect(charging.seat).toBeCloseTo(peak.seat, 3);
    expect(costume(0)).toEqual(early);
  });
});
