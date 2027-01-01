import { freshSecond } from "../src/second-volume/state";
import { existsSync } from "node:fs";
import { afterEach, expect, it, vi } from "vitest";
import { createPlayerGame } from "../src/core";
import { freshHigh } from "../src/high-realms/state";
import { prepareFilm } from "../src/presentation/prepare-film";
import { peerArt } from "../src/second-volume/attire";
import { dressedSheet } from "../src/scene2d/combat/rival-poses";

afterEach(() => vi.unstubAllGlobals());

function cinema() {
  const assets: string[] = [];
  vi.stubGlobal(
    "Image",
    class {
      width = 1254;
      height = 625;
      src = "";
      async decode() {
        expect(existsSync("public" + this.src), this.src).toBe(true);
        assets.push(this.src);
      }
    },
  );
  const canvas = () =>
    ({
      getContext: () =>
        new Proxy(
          {
            canvas: {},
            createRadialGradient: () => ({ addColorStop() {} }),
          },
          { get: (obj, key) => Reflect.get(obj, key) ?? (() => {}) },
        ),
    }) as unknown as HTMLCanvasElement;
  vi.stubGlobal("document", { createElement: canvas });
  return { canvas: canvas(), assets };
}

it("离别的正面和背影都随苏婉宁本人突破，早年离别与其他人的影片不换装", async () => {
  const s = createPlayerGame("江畔", "sword", 428, "insightful", "male");
  const { canvas, assets } = cinema();
  const film = { kind: "farewell" } as const;
  s.realm = 3;
  await prepareFilm(canvas, film, "male", s);
  expect(assets).toContain("/art/memory-cinema/su.webp");
  s.second = freshSecond(s);
  s.high = freshHigh(s);
  for (const rank of ["golden", "nascent"]) {
    assets.length = 0;
    if (rank === "nascent") s.high.marks.push("suLearn");
    const draw = await prepareFilm(canvas, film, "male", s);
    draw(1.4);
    draw(6.25);
    expect(assets).toContain("/art/foundation-journey/reunion-courtyard.webp");
    expect(assets).toContain(peerArt(s, "苏婉宁"));
    expect(assets).toContain("/art/returning-attire/su-" + rank + "-back.webp");
    expect(assets).not.toContain("/art/memory-cinema/su.webp");
  }
  assets.length = 0;
  await prepareFilm(canvas, film, "female", s);
  expect(assets).toContain("/art/memory-cinema/yin.webp");
  expect(assets.some((url) => url.includes("peer-realms"))).toBe(false);
});

it("北台两次见面不套用玩家境界，会谷按各人年表分别选片", async () => {
  const s = createPlayerGame("江畔", "sword", 428, "insightful", "male");
  const { canvas, assets } = cinema();
  s.realm = 3;
  s.month = 240 * 12;
  await prepareFilm(canvas, { kind: "conclave" }, "male", s);
  expect(assets).toContain("/art/peer-realms/gu-nascent.webp");
  expect(assets).toContain("/art/duel-poses/ji-wenshuang-v1.webp");
  expect(dressedSheet("顾沧遥", peerArt(s, "顾沧遥"))).toBe("/art/realm-duels/gu-nascent.webp");
  s.second = freshSecond(s);
  s.high = freshHigh(s);
  await prepareFilm(canvas, { kind: "north" }, "male", s);
  expect(assets).toContain("/art/north-duel/dais.webp");
  expect(assets).not.toContain("/art/returning-attire/gaze.webp");
  const golden = peerArt(s, "贺崇", "ready");
  expect(golden).toContain("he-golden-ready");
  expect(dressedSheet("贺崇", golden)).toBe("/art/realm-duels/he-golden.webp");
  delete s.high;
  s.nascentJourney.war = {
    origin: "thunder",
    at: s.month,
    claims: {},
    losses: {},
    fight: { field: "he" },
  } as typeof s.nascentJourney.war;
  assets.length = 0;
  const draw = await prepareFilm(
    canvas,
    { kind: "north", tideArray: true },
    "male",
    s,
  );
  for (const t of [1.38, 3, 5, 9.6]) draw(t);
  expect(assets).toContain("/art/returning-attire/dais.webp");
  expect(assets).toContain("/art/returning-attire/gaze.webp");
  expect(assets).toContain("/art/north-duel/gaze.webp");
});

it("断碑驿来信前贺崇仍在闭关，玩家先结丹也不提前换装", () => {
  const s = createPlayerGame("江畔", "sword", 428, "insightful", "male");
  s.realm = 2;
  s.outerSea.notice = 620;
  s.month = 859;
  expect(peerArt(s, "贺崇")).toBeUndefined();
  s.month++;
  expect(peerArt(s, "贺崇")).toBe("/art/peer-realms/he-golden.webp");
});
