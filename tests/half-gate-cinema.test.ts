import { existsSync } from "node:fs";
import { afterEach, expect, it, vi } from "vitest";
import { dispatch, migrateSave, validState } from "../src/core";
import { commandFilm } from "../src/presentation/cinema-events";
import { prepareFilm } from "../src/presentation/prepare-film";
import orchard from "../docs/old-sites-20261120/ordinary-before-gate.json";
import ridge from "../docs/nascent-voyage-20261120/normal-late.json";

afterEach(() => vi.unstubAllGlobals());

it.each([true, false])("旧界闸只在首次举闸后播放，保留待救现场与试航岸别 nearDark=%s", nearDark => {
  let before = migrateSave(nearDark ? ridge : orchard);
  if (nearDark) {
    for (const kind of ["visitFerry", "visitGate"] as const)
      before = dispatch(before, { id: "approach-" + kind, type: "nascentJourney", action: { kind } });
  }
  const intent = { type: "nascentJourney", action: { kind: "halfOpen" } } as const;
  const after = dispatch(before, { ...intent, id: "lift-gate" });
  expect(commandFilm(before, after, intent)).toEqual({ kind: "halfGate", nearDark });
  expect(after.nascentJourney.gate).toMatchObject({ opened: true, response: "none" });
  expect(validState(after)).toBe(true);
  expect(commandFilm(before, before, intent)).toBeUndefined();
  expect(commandFilm(after, migrateSave(after), intent)).toBeUndefined();
  expect(commandFilm(before, after, { type: "nascentJourney", action: { kind: "visitGate" } })).toBeUndefined();
  expect(commandFilm(before, { ...after, social: { ...after.social, gender: "female" } }, intent)).toBeUndefined();
});

it.each([true, false])("两岸同框，灯色随试航变化，逆潮里仍看得见探舟 nearDark=%s", async nearDark => {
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
  expect(raised).not.toContain("/art/nascent-journey/ridge-bank.webp");
  expect(raised.filter(x => x === "#fff4b6")).toHaveLength(6);
  const wide = at(5.6);
  expect(wide).toContain("/art/nascent-journey/ridge-bank.webp");
  expect(wide.filter(x => x === "#fff4b6")).toHaveLength(3);
  expect(wide.filter(x => x === (nearDark ? "#243343" : "#91fff7"))).toHaveLength(3);
  const rescue = at(8.4);
  expect(rescue).toContain("/art/nascent-journey/sluice-tide.webp");
  expect(rescue).not.toContain("/art/nascent-journey/sluice-master.webp");
  expect(at(5.6)).toEqual(wide);
});
