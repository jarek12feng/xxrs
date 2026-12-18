import { existsSync } from "node:fs";
import { afterEach, expect, it, vi } from "vitest";
import { createGame } from "../src/core";
import { milestoneFeedback } from "../src/milestone-feedback";
import { commandFilm, milestoneFilm } from "../src/presentation/cinema-events";
import { prepareFilm } from "../src/presentation/prepare-film";
import { films } from "../src/presentation/cinema";

afterEach(() => vi.unstubAllGlobals());

const advance = { type: "advance", activity: "cultivate", months: 12 } as const;

it("炼气男修过十八岁只播一次，按实际结算月份判断", () => {
  const before = { ...createGame("归舟", "wood"), age: 215, month: 47 };
  before.social.gender = "male";
  const after = { ...before, age: 216, month: 48 };
  expect(commandFilm(before, after, advance)).toEqual({ kind: "comingOfAge" });
  expect(commandFilm(before, { ...after, month: 59, age: 227 }, advance)).toEqual({ kind: "comingOfAge" });
  expect(commandFilm(after, { ...after, month: 49, age: 217 }, advance)).toBeUndefined();
  expect(commandFilm(after, after, advance)).toBeUndefined();
  for (const other of [
    { ...after, month: before.month }, { ...after, age: 215 },
    { ...after, status: "dead" as const }, { ...after, life: before.life + 1 },
    { ...after, social: { ...after.social, gender: "female" as const } },
  ]) expect(commandFilm(before, other, advance)).toBeUndefined();
});

it("同月筑基由突破演出接手，保留入定时的少年衣冠", () => {
  const before = { ...createGame("归舟", "wood"), age: 215 };
  before.social.gender = "male";
  const after = { ...before, age: 216, month: 1, realm: 1 as const };
  expect(commandFilm(before, after, advance)).toBeUndefined();
  expect(milestoneFilm(milestoneFeedback(before, after))).toMatchObject({
    kind: "foundation", beforeSeated: "/art/hero-life/youth-meditate.webp",
  });
});

it("溪边照影可从任意时刻重绘，转场前后分别使用少年与成年画面", async () => {
  vi.stubGlobal("Image", class {
    src = "";
    async decode() { expect(existsSync("public" + this.src)).toBe(true); }
  });
  const drawImage = vi.fn();
  const save = vi.fn(), restore = vi.fn();
  const c = new Proxy({
    drawImage, save, restore, createRadialGradient: () => ({ addColorStop() {} }),
  }, { get: (target, name) => Reflect.get(target, name) ?? (() => {}) });
  const draw = await prepareFilm({ getContext: () => c } as unknown as HTMLCanvasElement,
    { kind: "comingOfAge" }, "male");
  for (const t of [1.9, films.comingOfAge.seconds, 0, 5.8]) draw(t);
  expect(drawImage.mock.calls.map(([image]) => image.src))
    .toEqual(["spring", "autumn", "spring", "autumn"].map(name => "/art/coming-of-age/" + name + ".webp"));
  expect(save.mock.calls.length).toBe(restore.mock.calls.length);
});
