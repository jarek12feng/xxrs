import { existsSync } from "node:fs";
import { afterEach, expect, it, vi } from "vitest";
import { prepareOath } from "../src/oath-cinema/paint";
import { suVowLine } from "../src/oath-cinema/su-vow";

afterEach(() => vi.unstubAllGlobals());

it.each([
  ["well", "male", undefined, 6.2],
  ["well", "male", undefined, 10.1],
  ["vow", "female", "map", 8.8],
  ["vow", "male", "letter", 9.35],
  ["vow", "male", "map", 9.35],
  ["vow", "male", "cord", 9.35],
  ["vow", "female", "cord", 8.4],
] as const)("renders %s, %s, %s at arbitrary playback positions", async (kind, gender, variant, time) => {
  const loaded: string[] = [];
  vi.stubGlobal("Image", class {
    src = "";
    async decode() {
      expect(existsSync("public" + this.src)).toBe(true);
      loaded.push(this.src);
    }
  });
  function recorder() {
    let depth = 0;
    const calls: unknown[][] = [];
    const context = new Proxy({
      canvas: {},
      save() { depth++; },
      restore() { depth--; },
      createLinearGradient: () => ({ addColorStop() {} }),
      createRadialGradient: () => ({ addColorStop() {} }),
    }, {
      get(target, name) {
        return Reflect.get(target, name) ?? ((...args: unknown[]) => calls.push([name, ...args]));
      },
    });
    return {
      canvas: { getContext: () => context } as unknown as HTMLCanvasElement,
      depth: () => depth, calls,
    };
  }
  vi.stubGlobal("document", { createElement: () => recorder().canvas });
  const { canvas, depth, calls } = recorder();
  const attire = variant === "cord" ? "nascent" : variant === "map" ? "golden" : undefined;
  const wardrobe = attire ? `/art/oath-cinema/${attire}/` : "/art/oath-cinema/";
  const draw = await prepareOath(canvas, kind, gender, variant, undefined, attire);
  expect(loaded.filter(path => /\/(golden|nascent)\//.test(path)))
    .toHaveLength(gender === "male" && attire ? 5 : 0);
  for (const token of ["cord", "map"]) {
    expect(loaded.includes("/art/oath-cinema/" + token + ".webp")).toBe(variant === token);
  }
  expect(loaded.includes("/art/oath-cinema/gate.webp")).toBe(kind === "well");
  const hands = gender === "male" ? wardrobe + "su-hands.webp" : "/art/oath-cinema/hands.webp";
  expect(loaded.includes(hands)).toBe(kind === "vow");
  function at(t: number) {
    draw(t);
    expect(depth()).toBe(0);
    expect(calls.flat().filter(v => typeof v === "number").every(Number.isFinite)).toBe(true);
    return calls.splice(0);
  }
  const sample = at(time);
  for (const t of [0, 2.7, 3, 5.2, 6.5, 8.6, 11, 12]) at(t);
  if (kind === "vow") {
    const close = wardrobe + "embrace.webp";
    expect(loaded.includes(close)).toBe(gender === "male");
    expect(at(19.5).some(([op, image]) =>
      op === "drawImage" && (image as HTMLImageElement).src === close,
    )).toBe(gender === "male");
    for (const [t, name] of [[3.6,"steps"], [14,"touch"], [14.9,"touch"], [15.9,"touch"], [17,"gaze"], [23,"together"]] as const) {
      const src = (name === "steps" ? "/art/oath-cinema/" : wardrobe) + name + ".webp";
      expect(loaded.includes(src)).toBe(gender === "male");
      if (gender === "male") expect(at(t).some(([op, image]) =>
        op === "drawImage" && (image as HTMLImageElement).src === src,
      )).toBe(true);
    }
    if (gender === "male") {
      const ending = at(22);
      expect(ending).toContainEqual(["fillText", suVowLine(variant), 800, 819]);
      for (const t of [2.9, 5.76, 7.45, 10.83, 13.31, 16.31, 18.64, 21.17, 25]) at(t);
      expect(at(22)).toEqual(ending);
    }
    expect(sample.filter(([op, image]) =>
      op === "drawImage" && (image as HTMLImageElement).src === hands,
    )).toHaveLength(2);
  } else {
    expect(sample).toContainEqual(["drawImage", expect.objectContaining({
      src: "/art/foundation-journey/well-echo-chamber.webp",
    }), 0, 0, 1600, 900]);
  }
  expect(at(time)).toEqual(sample);
});

it("信笺不预写金丹誓词，留信与归家各有回应", () => {
  expect(suVowLine("letter", "return")).toContain("纸上");
  expect(suVowLine("map", "letters")).toContain("落脚处");
  expect(suVowLine("cord", "return")).toContain("出关");
  expect(suVowLine("map")).not.toContain("出关");
});
