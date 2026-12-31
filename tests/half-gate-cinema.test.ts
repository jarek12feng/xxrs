import { existsSync } from "node:fs";
import { afterEach, expect, it, vi } from "vitest";
import { films } from "../src/presentation/cinema";
import { prepareFilm } from "../src/presentation/prepare-film";
import { prepareSluiceBank } from "../src/gate-cinema/half-gate";

afterEach(() => vi.unstubAllGlobals());

it("掌印击闸，逆潮后钟声接住神石显影", () => {
  expect(films.halfGate.description).toContain("定界神石");
  expect(films.halfGate.cues.map(([, cue]) => cue)).toEqual([
    "old-thunder", "gate-shut", "furrow-water", "ward-bell",
  ]);
});

it.each([true, false])("两岸灯色变后看清神石和五道投影，返回岸上保留闸缝 nearDark=%s", async nearDark => {
  vi.stubGlobal("Image", class {
    src = "";
    width = 1728;
    height = 973;
    async decode() { expect(existsSync("public" + this.src)).toBe(true); }
  });
  const frames: string[] = [];
  const context = new Proxy({
    fillStyle: "",
    fillRect() { if (typeof this.fillStyle === "string") frames.push(this.fillStyle); },
    drawImage(img: HTMLImageElement, ...args: number[]) {
      expect(args.every(Number.isFinite)).toBe(true);
      if (img.src.endsWith("/sluice-tide.webp")) expect(args[1]).toBeGreaterThan(0);
      frames.push(img.src);
    },
    createRadialGradient: () => ({ addColorStop() {} }),
  }, { get: (target, key) => Reflect.get(target, key) ?? (() => {}) });
  const canvas = { getContext: () => context } as unknown as HTMLCanvasElement;
  const paint = await prepareFilm(canvas, { kind: "halfGate", nearDark }, "male");
  function at(t: number) {
    paint(t);
    return frames.splice(0);
  }
  const raised = at(1.5);
  expect(raised).toContain("/art/nascent-journey/sluice-master.webp");
  expect(raised).not.toContain("/art/nascent-journey/sluice-tide.webp");
  expect(raised).not.toContain("/art/nascent-journey/ridge-bank.webp");
  expect(raised.filter(x => x === "#fff4b6")).toHaveLength(6);
  const wide = at(5.6);
  expect(wide).toContain("/art/nascent-journey/ridge-bank.webp");
  expect(wide.filter(x => x === "#fff4b6")).toHaveLength(3);
  expect(wide.filter(x => x === (nearDark ? "#243343" : "#91fff7"))).toHaveLength(3);
  const crystal = "/art/golden-artifact/realm-crystal.webp";
  expect(wide).not.toContain(crystal);
  const focused = at(8.5);
  expect(focused).toContain("/art/nascent-journey/sluice-tide.webp");
  expect(focused).not.toContain("/art/nascent-journey/sluice-master.webp");
  expect(focused.filter(x => x === crystal)).toHaveLength(6);
  expect(at(5.6)).toEqual(wide);
  const bank = await prepareSluiceBank(canvas);
  bank!(true, nearDark, true);
  expect(frames.splice(0).filter(x => x === crystal)).toHaveLength(6);
  bank!(true, nearDark, false);
  expect(frames.splice(0)).not.toContain(crystal);
});
