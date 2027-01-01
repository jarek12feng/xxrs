import { expect, it, vi } from "vitest";
import { createPlayerGame, dispatch, migrateSave, validState, type State } from "../src/core";
import { score, setting } from "../src/first-volume/presentation";
import { offers } from "../src/first-volume/rules";
import { prepareFilm } from "../src/presentation/prepare-film";
import { prepareStillRiver } from "../src/cloud-prologue/still-river";

vi.mock("../src/cloud-prologue/still-river", () => ({ prepareStillRiver: vi.fn() }));

function act(game: State, action: string) {
  const step = game.qiJourney.volume!.step;
  const next = dispatch(game, { type: "volume", action, step, id: "river-" + step });
  expect(next).not.toBe(game);
  expect(validState(next)).toBe(true);
  return next;
}

it.each([
  ["boat", "船工", "严策", "ferry-herb-pouch"],
  ["basket", "青线铜扣", "手", "ferry-drift-basket"],
] as const)("断缆后选 %s，演出、略过及重读同一份渡口经历", async (action, caught, answer, item) => {
  const start = createPlayerGame("江畔", "wood", 1937, "insightful", "male");
  expect(setting(start).speech).toContain("趴下");
  expect(setting(start).speech).not.toMatch(/瞧|一株草/);
  expect(offers(start)[0]).toMatchObject({ id: "look", text: expect.stringContaining("抓牢船舷"), hint: expect.stringContaining("灵草") });
  const wave = act(start, "look");
  expect(score(start)?.music).toBe("mystery");
  expect(score(wave)).toEqual(score(start));
  expect(wave.qiJourney.volume!.last).toContain("缆绳应声而断");
  expect(offers(wave).find(c => c.id === "boat")?.hint).toContain("长篙");
  const after = act(wave, action);
  const shore = migrateSave(JSON.parse(JSON.stringify(after)));
  const canvas = {} as HTMLCanvasElement;
  await prepareFilm(canvas, { kind: "stillRiver" }, "male", shore);
  expect(prepareStillRiver).toHaveBeenLastCalledWith(canvas, action);
  expect(shore).toEqual(after);
  expect(shore.month).toBe(start.month);
  expect(shore.qiJourney.volume!.last).toContain(caught);
  expect(setting(shore).item).toContain(item);
  expect(score(shore)?.music).toBe("herb-ferry");
  expect(setting(shore).speech).toContain(answer);
  expect(shore.qiJourney.volume!.last).toContain("一拂袖");
  if (action === "basket") expect(setting(shore).speech).not.toContain("严策");
  // Later screens may still have the flags. A standalone film keeps its own lead-in.
  await prepareFilm(canvas, { kind: "stillRiver" }, "male", act(shore, "ashore"));
  expect(prepareStillRiver).toHaveBeenLastCalledWith(canvas, undefined);
});
