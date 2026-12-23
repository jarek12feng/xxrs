import { expect, it } from "vitest";
import { dispatch, migrateSave, roadError, validState, type Intent, type State } from "../src/core";
import { recordBattleTurn } from "../src/scene2d/combat/battle-contribution";
import { exchangePreview } from "../src/expedition/combat";
import { encounters } from "../src/expedition/content";
import { demoJourney } from "../tools/demo-journey";

it("御剑带路只能在习剑取签后，沿用山风与过关代价，俯冲只占首合", () => {
  const game = demoJourney("spring").steps.find(({ input }) =>
    input.type === "wayfaring" && input.action.kind === "study")!.game;
  const step = (s: State, input: Intent) => {
    const next = dispatch(s, { ...input, id: "pass-" + s.month + "-" + JSON.stringify(input) });
    expect(validState(next)).toBe(true);
    return next;
  };
  const start = step(game, { type: "road", action: "camp" });
  expect(roadError({ ...start, wayfaring: { ...start.wayfaring, swordFlight: "none" } }, "scoutPass")).toBeTruthy();
  expect(roadError({ ...start, expedition: { ...start.expedition, cleared: 1 } }, "scoutPass")).toBeTruthy();
  const foot = step(start, { type: "road", action: "pass" });
  expect(foot.adventure.road.discoveries).toEqual(start.adventure.road.discoveries);
  const flown = step(start, { type: "road", action: "scoutPass" });
  expect(flown.adventure.road.stage).toBe("pass");
  expect(flown.adventure.road.discoveries).toContain("marks");
  expect(flown.wayfaring).toEqual(start.wayfaring);
  expect(flown.expedition).toEqual(start.expedition);
  expect(flown.month).toBe(start.month);
  expect(flown.seed).toBe(step(foot, { type: "road", action: "holdWindTrace" }).seed);
  expect(roadError(flown, "scoutPass")).toBeTruthy();
  const ready = step(flown, { type: "advance", activity: "work", months: 1 });
  const entered = step(ready, { type: "expedition", action: "enter" });
  expect(entered.stones).toBe(ready.stones - 40);
  expect(entered.month).toBe(ready.month + 1);
  const hit = exchangePreview(entered, "strike")!;
  expect(hit.note).toContain("俯冲");
  expect(hit.incoming).toBe(0);
  const report = recordBattleTurn(undefined, entered, { type: "expedition", action: "strike" }, false);
  expect(report?.entries[0]).toMatchObject({ name: "御剑俯冲", damage: hit.damage, incoming: 0 });
  const next = step(entered, { type: "expedition", action: "strike" });
  expect(next.expedition.duel?.hp).toBe(entered.expedition.duel?.hp);
  expect(next.expedition.duel?.enemy).toBe(entered.expedition.duel!.enemy - hit.damage);
  let fight = migrateSave(next);
  expect(exchangePreview(fight, "strike")?.note ?? "").not.toContain("俯冲");
  const pattern = encounters[2].pattern;
  while (fight.expedition.duel) {
    const turn = fight.expedition.duel.turn;
    fight = dispatch(fight, { type: "expedition", action: pattern[turn % pattern.length]!, id: "finish-" + turn });
    expect(fight.expedition.duel?.turn).not.toBe(turn);
  }
  expect(fight.expedition.cleared).toBe(3);
  expect(fight.adventure.road.result).toBe("");
  expect(fight.log.some(row => row.text.includes("最后一担也到了"))).toBe(true);
  expect(validState(fight)).toBe(true);
});
