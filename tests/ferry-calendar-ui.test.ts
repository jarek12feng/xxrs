// @vitest-environment happy-dom
import { beforeRites } from "./realm-fixtures";
import { expect, it } from "vitest";

import { ferryPeople, ferryReturn } from "../src/outer-sea/dialogue";
import { teachingGreeting, teachingHandover, teachingSpeaker } from "../src/golden-story/teaching";
import { lives } from "../src/timeline/cultivators";

const saved = beforeRites();

it("古渡旧识的口吻随凝婴、交席、分图之约而变，寿尽者不再登场", () => {
  const game = structuredClone(saved);
  game.month = 200 * 12;
  game.outerSea.pact = "private";
  expect(ferryReturn(game, "gu").speech.join("")).toContain("老朋友");
  expect(ferryReturn(game, "ye").speech.join("")).toContain("支路");
  game.month = 350 * 12;
  game.outerSea.pact = "share";
  expect(ferryReturn(game, "gu").speech.join("")).toContain("都凝了婴");
  expect(ferryReturn(game, "ye").speech.join("")).toContain("阵盘交给弟子");
  expect(ferryPeople(lives.ye.end)).toEqual(["gu"]);
  expect(ferryPeople(lives.gu.end)).toEqual([]);
});

it.each(["seat","public"] as const)("%s 问法席交班前后，传讲人按卷宗续问", source => {
  const game = structuredClone(saved);
  game.conclave.introduced = true;
  game.conclave.location = source === "seat" ? "court" : "away";
  for (const month of [teachingHandover-1,teachingHandover,teachingHandover+1]) {
    game.month = month;
    const teacher = source === "seat" && month < teachingHandover;
    expect(teachingSpeaker(game,source).name).toBe(teacher ? "沈观微" : "当值传讲人");
    game.goldenStory.teachingSources = [];
    expect(teachingGreeting(game,source).join("")).toContain(teacher ? "避风" : "沈前辈");
    game.goldenStory.teachingSources = [source];
    expect(teachingGreeting(game,source).join("")).toContain(teacher ? "你又来了" : "簿里还夹着");
  }
});
